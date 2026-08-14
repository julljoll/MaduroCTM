# Especificación Técnica de Arquitectura v2.0: PWA de Predicción Eléctrica — Municipio Jiménez (Quíbor)

**Objetivo del sistema:** anticipar, con al menos **3 horas de antelación**, la probabilidad de que un sector específico del mapa de Quíbor se quede sin electricidad, combinando reportes ciudadanos en tiempo real, patrones históricos por sector, y un modelo de lenguaje (Phi-4-mini) como capa de razonamiento contextual — no como único motor de cálculo.

---

**v2 introduce un motor híbrido de dos capas:**

1. **Capa determinística (estadística):** calcula, con datos duros, la probabilidad histórica de corte por sector/hora/día. Corre siempre, sin costo, sin latencia de red externa.
2. **Capa de razonamiento (IA):** Phi-4-mini recibe el resultado de la capa estadística ya calculado, y solo ajusta la predicción con contexto que la estadística no puede capturar (ej. "hay 8 reportes nuevos en los últimos 20 minutos", "hoy hubo evento especial", "el patrón de esta semana rompe la tendencia histórica").

Esto hace que el sistema **nunca dependa de que la IA esté disponible** para funcionar: si OpenRouter falla, la app sigue prediciendo con el modelo estadístico.

---

## 1. Stack Tecnológico

```
              [ CAPA DE CLIENTE: MÓVIL / PWA ]
                          │
        Tailwind CSS + Shadcn UI (UI nativa)
        React-Leaflet (mapa) + Recharts (gráficas de probabilidad)
        Workbox (Service Worker / Offline)
        Web Push API (notificaciones 3h antes)
                          │
                          ▼
              [ CAPA DE SERVICIO / BACKEND ]
                          │
        Next.js 15+ App Router (Vercel) — Route Handlers
        Supabase Edge Functions (crons y workers)
                          │
        ┌─────────────────┼─────────────────┐
        ▼                 ▼                 ▼
[ BASE DE DATOS ]  [ MOTOR ESTADÍSTICO ]  [ MOTOR IA ]
Supabase/Postgres   Cálculo local (TS)    OpenRouter
+ PostGIS            en Edge Function      Phi-4-mini-instruct
+ pg_cron
```

### Componentes

| Capa | Tecnología | Rol |
|---|---|---|
| Framework | Next.js 15+ (App Router, TS) | SSR, rutas API, cliente PWA |
| UI | Tailwind CSS + Shadcn UI | Interfaz táctil, mobile-first |
| Mapa | React-Leaflet + OpenStreetMap | Renderizado de sectores y estados |
| Gráficas | Recharts | Curva de probabilidad horaria por sector |
| PWA Core | `@ducanh2912/next-pwa` (Workbox) | Service worker, caché offline |
| Notificaciones | Web Push API + `web-push` (VAPID) | Alertas 3h antes del corte previsto |
| Base de datos | Supabase (PostgreSQL) + PostGIS | Datos relacionales + geoespaciales |
| Automatización | `pg_cron` + Supabase Edge Functions | Ejecución periódica del pipeline |
| Motor estadístico | TypeScript puro (sin dependencias de IA) | Cálculo de probabilidad base |
| Motor IA | Phi-4-mini-instruct vía OpenRouter | Ajuste contextual de la predicción |

---

## 2. Modelo de Datos (PostgreSQL + PostGIS)

```sql
-- Sectores geográficos de Quíbor
CREATE TABLE sectores_quibor (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  geometria GEOMETRY(POLYGON, 4326) NOT NULL,
  poblacion_estimada INT,
  creado_en TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_sectores_geom ON sectores_quibor USING GIST (geometria);

-- Reportes ciudadanos crudos
CREATE TABLE reportes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sector_id UUID REFERENCES sectores_quibor(id),
  ubicacion GEOMETRY(POINT, 4326) NOT NULL,
  tipo TEXT CHECK (tipo IN ('corte_inicio', 'corte_fin', 'parpadeo')) NOT NULL,
  descripcion TEXT,
  device_hash TEXT NOT NULL, -- huella anónima del dispositivo, antifraude
  creado_en TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_reportes_sector_tiempo ON reportes (sector_id, creado_en DESC);

-- Historial consolidado de cortes confirmados (usado para el modelo estadístico)
CREATE TABLE cortes_historicos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sector_id UUID REFERENCES sectores_quibor(id),
  fecha DATE NOT NULL,
  dia_semana SMALLINT NOT NULL, -- 0=domingo .. 6=sábado
  hora_inicio TIME NOT NULL,
  hora_fin TIME,
  duracion_minutos INT,
  fuente TEXT CHECK (fuente IN ('consenso_reportes', 'manual', 'ia_ajustada')) NOT NULL
);
CREATE INDEX idx_historicos_sector_dia ON cortes_historicos (sector_id, dia_semana);

-- Predicciones activas (lo que consume el mapa y las notificaciones)
CREATE TABLE predicciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sector_id UUID REFERENCES sectores_quibor(id),
  generado_en TIMESTAMPTZ DEFAULT now(),
  horizonte_horas SMALLINT DEFAULT 3,
  probabilidad_estadistica NUMERIC(4,3), -- 0.000 a 1.000, capa 1
  probabilidad_ajustada_ia NUMERIC(4,3), -- capa 2, si disponible
  probabilidad_final NUMERIC(4,3) NOT NULL,
  ventana_inicio_estimada TIMESTAMPTZ,
  ventana_fin_estimada TIMESTAMPTZ,
  metodo TEXT CHECK (metodo IN ('solo_estadistico', 'hibrido_ia')) NOT NULL,
  justificacion TEXT -- texto corto generado por la IA, si aplicó
);
CREATE INDEX idx_predicciones_sector_activo ON predicciones (sector_id, generado_en DESC);

-- Suscripciones a notificaciones push por sector
CREATE TABLE suscripciones_push (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sector_id UUID REFERENCES sectores_quibor(id),
  endpoint TEXT NOT NULL,
  auth_key TEXT NOT NULL,
  p256dh_key TEXT NOT NULL,
  creado_en TIMESTAMPTZ DEFAULT now()
);
```

**Cruce espacial automático** (igual que en v1, ahora reutilizado en más puntos del pipeline):

```sql
SELECT id, nombre
FROM sectores_quibor
WHERE ST_Contains(geometria, ST_SetSRID(ST_Point($lng, $lat), 4326));
```

---

## 3. Motor Estadístico (Capa 1) — el núcleo del sistema

Corre en una Edge Function cada **15 minutos**, para cada sector con datos suficientes. No depende de ninguna API externa.

### 3.1 Señales que combina

1. **Patrón histórico por franja horaria y día de la semana** (¿qué tan seguido se corta la luz en este sector, un jueves a las 18:00, en las últimas 8 semanas?).
2. **Tendencia reciente ponderada (EWMA)** — los últimos 7-14 días pesan más que datos de hace 2 meses, para adaptarse si el patrón de racionamiento cambió.
3. **Densidad de reportes en tiempo real** — reportes de "parpadeo" o cortes en sectores vecinos en la última hora, como señal de alerta temprana (un corte que empieza a expandirse por zonas colindantes).
4. **Duración típica** — para estimar no solo el inicio sino la ventana probable (hora_inicio → hora_fin).

### 3.2 Fórmula base

```typescript
// motor-estadistico.ts
// Corre sin llamadas a IA. Determinístico y auditable.

interface SectorStats {
  probabilidadHistorica: number;   // frecuencia histórica en esa franja horaria/día
  tendenciaReciente: number;       // EWMA de los últimos 14 días
  senalVecinos: number;            // 0-1, actividad de reportes en sectores adyacentes
  senalPropia: number;             // 0-1, reportes recientes en el sector mismo
}

function calcularProbabilidadBase(s: SectorStats): number {
  // Pesos ajustables por calibración con datos reales de Quíbor
  const W_HISTORICO = 0.35;
  const W_TENDENCIA  = 0.30;
  const W_VECINOS    = 0.15;
  const W_PROPIA     = 0.20;

  const score =
    s.probabilidadHistorica * W_HISTORICO +
    s.tendenciaReciente     * W_TENDENCIA +
    s.senalVecinos          * W_VECINOS +
    s.senalPropia           * W_PROPIA;

  return Math.min(1, Math.max(0, score));
}

// EWMA: da más peso a los días recientes que a los antiguos
function calcularEWMA(diasOrdenados: { ocurrio: boolean }[], alpha = 0.25): number {
  let ewma = diasOrdenados[0].ocurrio ? 1 : 0;
  for (let i = 1; i < diasOrdenados.length; i++) {
    const valor = diasOrdenados[i].ocurrio ? 1 : 0;
    ewma = alpha * valor + (1 - alpha) * ewma;
  }
  return ewma;
}
```

### 3.3 Ventana de anticipación de 3 horas

El cron evalúa, para cada sector, la probabilidad correspondiente a **cada una de las próximas 3 horas** (no solo "ahora"), y selecciona el bloque con mayor probabilidad como la predicción a mostrar:

```typescript
const HORIZONTE_HORAS = 3;

async function generarPrediccionSector(sectorId: string) {
  const ahora = new Date();
  const bloques = [];

  for (let h = 0; h < HORIZONTE_HORAS; h++) {
    const horaObjetivo = new Date(ahora.getTime() + h * 60 * 60 * 1000);
    const stats = await obtenerStatsParaHora(sectorId, horaObjetivo);
    bloques.push({
      hora: horaObjetivo,
      probabilidad: calcularProbabilidadBase(stats),
    });
  }

  // Se reporta el bloque de mayor riesgo dentro de la ventana de 3h
  return bloques.reduce((max, b) => (b.probabilidad > max.probabilidad ? b : max));
}
```

Este diseño es clave: **la app no dice "va a haber corte a las X"**, dice *"en las próximas 3 horas, el riesgo más alto de corte en tu sector es a las 19:00, con 82% de probabilidad"* — que es lo que realmente se puede sostener con datos limitados.

---

## 4. Motor de Razonamiento IA (Capa 2) — Phi-4-mini como ajustador, no como calculador

La IA **recibe el número ya calculado** y solo lo ajusta con contexto textual que el modelo estadístico no ve (eventos atípicos, ráfagas de reportes, patrones rotos). Esto reduce drásticamente el riesgo de alucinación numérica.

### 4.1 Prompt estructurado

```text
Eres un asistente de análisis de riesgo eléctrico para el sector "{nombre_sector}" en Quíbor, Venezuela.

Predicción estadística base (ya calculada, NO la recalcules):
- Probabilidad base: {probabilidad_estadistica}
- Ventana de mayor riesgo: {hora_inicio} - {hora_fin}
- Tendencia últimos 14 días: {tendencia_texto}

Contexto adicional en tiempo real:
- Reportes nuevos en los últimos 30 min en este sector: {n_reportes_propios}
- Reportes nuevos en sectores vecinos: {n_reportes_vecinos}
- Nota: hoy es {dia_semana}, {fecha}

Tarea: decide si el contexto en tiempo real justifica AJUSTAR la probabilidad
base hacia arriba, hacia abajo, o mantenerla igual. Ajusta como máximo ±0.15.
No inventes datos que no se te dieron.

Responde ÚNICAMENTE en este formato JSON, sin texto adicional:
{
  "ajuste": -0.15 a 0.15,
  "probabilidad_final": 0.0 a 1.0,
  "justificacion_breve": "máximo 20 palabras"
}
```

### 4.2 Salvaguardas obligatorias

- **Timeout de 4 segundos:** si Phi-4-mini no responde, se usa `probabilidad_estadistica` directamente (`metodo: 'solo_estadistico'`).
- **Clamp de ajuste:** el backend valida que `probabilidad_final` no se desvíe más de ±0.15 del valor estadístico, sin importar lo que devuelva el modelo — evita que un error de la IA distorsione la predicción.
- **Sin llamadas por reporte individual:** la IA se invoca una vez por sector cada 15-30 min, nunca por cada reporte de usuario (control de costos y de latencia).

---

## 5. Pipeline Completo

```
[1. Ingesta]        Usuario reporta corte/parpadeo/fin de corte (geolocalización + hora)
        │
[2. Geo-cruce]      PostGIS asigna el reporte a su sector automáticamente
        │
[3. Antifraude]     Se descartan reportes duplicados del mismo device_hash en <10 min
        │
[4. Motor Cap.1]    Cada 15 min: cálculo estadístico de probabilidad por sector (3h horizonte)
        │
[5. Motor Cap.2]    Cada 30 min (o si hay ráfaga de reportes): ajuste contextual vía Phi-4-mini
        │
[6. Persistencia]   Se guarda en `predicciones`, con método usado y justificación
        │
[7. Notificación]   Si probabilidad_final > 0.75 y faltan ≤3h: push a suscriptores del sector
        │
[8. Renderizado]    Mapa PWA consume /api/predicciones y colorea los polígonos GeoJSON
```

---

## 6. Renderizado en el Mapa

| Estado | Condición | Color |
|---|---|---|
| Corte confirmado | ≥5 reportes activos simultáneos en el sector | `rgba(239,68,68,0.6)` rojo sólido |
| Riesgo alto (≤3h) | `probabilidad_final ≥ 0.75` | `rgba(249,115,22,0.5)` naranja |
| Riesgo moderado | `0.4 ≤ probabilidad_final < 0.75` | `rgba(234,179,8,0.4)` amarillo |
| Estable | `probabilidad_final < 0.4` y sin reportes | `rgba(34,197,94,0.3)` verde |

Al tocar un sector, se muestra un panel con la curva de probabilidad de las próximas 3 horas (Recharts) y la justificación breve generada por la IA, cuando esté disponible.

---

## 7. Notificaciones Push (nuevo en v2)

```typescript
// Se ejecuta tras cada actualización de `predicciones`
async function evaluarNotificaciones(prediccion: Prediccion) {
  if (prediccion.probabilidad_final < 0.75) return;

  const horasRestantes =
    (prediccion.ventana_inicio_estimada.getTime() - Date.now()) / 3_600_000;

  if (horasRestantes > 0 && horasRestantes <= 3) {
    const suscriptores = await obtenerSuscriptores(prediccion.sector_id);
    for (const sub of suscriptores) {
      await webpush.sendNotification(sub, JSON.stringify({
        title: `⚠️ Riesgo alto de corte en ${prediccion.sector_nombre}`,
        body: `Probabilidad ${Math.round(prediccion.probabilidad_final * 100)}% entre ${formatoHora(prediccion.ventana_inicio_estimada)} y ${formatoHora(prediccion.ventana_fin_estimada)}.`,
      }));
    }
  }
}
```

Requiere claves VAPID generadas una sola vez y almacenadas como variables de entorno en Vercel.

---

## 8. PWA y Estrategia Offline

Se mantiene `@ducanh2912/next-pwa`, con ajustes:

```typescript
import withPWA from '@ducanh2912/next-pwa';

const nextConfig = { reactStrictMode: true };

export default withPWA({
  dest: 'public',
  register: true,
  skipWaiting: true,
  cacheOnFrontEndNav: true,
  aggressiveFrontEndNavCaching: true,
  reloadOnOnline: true,
  workboxOptions: {
    runtimeCaching: [
      {
        urlPattern: /^https:\/\/[abc]\.tile\.openstreetmap\.org\/.*/i,
        handler: 'CacheFirst',
        options: {
          cacheName: 'osm-tiles',
          expiration: { maxEntries: 500, maxAgeSeconds: 60 * 60 * 24 * 30 },
        },
      },
      {
        urlPattern: /^\/api\/predicciones/i,
        handler: 'NetworkFirst',
        options: {
          cacheName: 'predicciones-cache',
          networkTimeoutSeconds: 5,
          expiration: { maxAgeSeconds: 60 * 15 }, // no mostrar predicciones muy viejas offline
        },
      },
      {
        urlPattern: /^\/api\/reportes/i,
        handler: 'NetworkOnly',
        options: {
          backgroundSync: {
            name: 'cola-reportes-offline',
            options: { maxRetentionTime: 24 * 60 }, // reintenta hasta 24h si no hay señal
          },
        },
      },
    ],
  },
})(nextConfig);
```

La cola de `backgroundSync` es importante para Quíbor: si el usuario reporta un corte justo cuando se queda sin señal móvil, el reporte se envía automáticamente en cuanto recupera conexión.

### `public/manifest.json`

```json
{
  "name": "Monitoreo Eléctrico Quíbor",
  "short_name": "Luz Quíbor",
  "description": "Predicción y reporte comunitario de cortes eléctricos en el Municipio Jiménez.",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0f172a",
  "theme_color": "#1e293b",
  "orientation": "portrait-primary",
  "icons": [
    { "src": "/icons/icon-192x192.png", "sizes": "192x192", "type": "image/png", "purpose": "maskable" },
    { "src": "/icons/icon-512x512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

---

## 9. Seguridad y Antifraude

- **`device_hash` anónimo:** generado en cliente (fingerprint no invasivo), sin recolectar datos personales identificables. No se pide registro con nombre real para reportar.
- **Rate limiting:** máximo 1 reporte por `device_hash` cada 10 minutos, aplicado a nivel de API (middleware en Next.js) antes de tocar la base de datos.
- **Row Level Security (Supabase):** los usuarios solo pueden insertar reportes, nunca leer ni modificar reportes de otros dispositivos.
- **Validación geográfica:** reportes con coordenadas fuera del polígono general del Municipio Jiménez se descartan automáticamente.

---

## 10. Infraestructura Costo-Cero

| Servicio | Plan | Cubre |
|---|---|---|
| Vercel | Hobby (Free) | Frontend, SSR, API routes, SSL |
| Supabase | Free Tier | Postgres + PostGIS (500MB), Edge Functions, `pg_cron` |
| OpenRouter | `microsoft/phi-4-mini-instruct` | Capa 2 de ajuste IA (uso acotado a 1 llamada/sector/15-30min) |
| Web Push | Gratuito (VAPID, sin servicio de terceros) | Notificaciones nativas del navegador |

**Estimación de costo IA:** con ~15 sectores en Quíbor y una llamada cada 30 minutos, son ~720 llamadas/día. Con prompts cortos (<300 tokens) el consumo mensual se mantiene muy por debajo de los niveles gratuitos u órdenes de centavos de dólar al mes, incluso sin usar el tier gratuito de OpenRouter.

---

## 11. Roadmap de Implementación

1. **Fase 1 — Fundacional:** modelo de datos, mapa con sectores estáticos, formulario de reporte, geo-cruce PostGIS.
2. **Fase 2 — Motor estadístico:** cron de cálculo de probabilidad (capa 1), sin IA todavía. Validar contra datos reales de al menos 3-4 semanas antes de confiar en las predicciones.
3. **Fase 3 — Capa IA:** integrar Phi-4-mini como ajustador, con las salvaguardas de clamp y timeout.
4. **Fase 4 — Notificaciones:** Web Push, suscripción por sector.
5. **Fase 5 — Calibración continua:** panel interno (no público) para comparar predicción vs. realidad y reajustar los pesos `W_HISTORICO`, `W_TENDENCIA`, `W_VECINOS`, `W_PROPIA`.

> Nota importante: durante las primeras semanas, con poco historial, la probabilidad estadística será poco confiable. Es recomendable mostrar explícitamente en la UI un indicador de "confianza del modelo" basado en la cantidad de datos históricos disponibles por sector, para no generar falsas expectativas en la comunidad.