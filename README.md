# ⚡ Maduro CTM v2.0 — Sistema PWA de Predicción Eléctrica Anticipada

> **Plataforma comunitaria de anticipación de cortes eléctricos con 3 horas de antelación para el Municipio Jiménez (Quíbor, Lara, Venezuela), impulsada por un motor híbrido determinista + razonamiento contextual con IA.**

---

## 🎯 1. ¿Cuál es la idea y qué problema resuelve?

En el Municipio Jiménez (Quíbor y sus 8 parroquias), las interrupciones del servicio eléctrico ocurren frecuentemente bajo esquemas dinámicos de racionamiento y fallas imprevistas. 

La mayoría de las soluciones tradicionales intentan responder a la pregunta tardía: *"¿A qué hora volverá la luz?"*. **Luz Quíbor invierte el enfoque:**

> **Objetivo central:** Anticipar con al menos **3 horas de antelación** la probabilidad real de que un sector se quede sin suministro, permitiendo a las familias, comercios y agricultores tomar previsiones críticas a tiempo (bombeo de agua, carga de baterías, refrigeración de alimentos y respaldo médico).

```
[Reporte Comunitario en 1-Tap] ➔ [Motor Estadístico Capa 1] ➔ [Ajuste Contextual IA Capa 2] ➔ [Web Push 3h Antes]
```

---

## 🧭 2. ¿Cómo funciona la idea paso a paso?

El sistema opera a través de un ciclo continuo de 8 etapas sin depender de infraestructura costosa ni de que la inteligencia artificial esté siempre online:

```
                  ┌────────────────────────────────────────┐
                  │ 1. INGESTA COMUNITARIA EN 1-TAP        │
                  │    GPS + Tipo de Falla + Huella Anónima│
                  └───────────────────┬────────────────────┘
                                      │
                                      ▼
                  ┌────────────────────────────────────────┐
                  │ 2. GEO-CRUCE ESPACIAL                  │
                  │    Asignación a 1 de las 22 Geocercas  │
                  └───────────────────┬────────────────────┘
                                      │
                                      ▼
                  ┌────────────────────────────────────────┐
                  │ 3. FILTRO ANTIFRAUDE Y RATE LIMITING   │
                  │    Máx 1 reporte / 10 min por hash     │
                  └───────────────────┬────────────────────┘
                                      │
                                      ▼
                  ┌────────────────────────────────────────┐
                  │ 4. CAPA 1: MOTOR ESTADÍSTICO (TS)      │
                  │    Frecuencia histórica + EWMA 14 días │
                  └───────────────────┬────────────────────┘
                                      │
                                      ▼
                  ┌────────────────────────────────────────┐
                  │ 5. CAPA 2: AJUSTE IA (Phi-4-mini)      │
                  │    Ajuste contextual con clamp ±0.15   │
                  └───────────────────┬────────────────────┘
                                      │
                                      ▼
                  ┌────────────────────────────────────────┐
                  │ 6. PERSISTENCIA EN BASE DE DATOS       │
                  │    PostgreSQL + JSONB Curva Horaria    │
                  └───────────────────┬────────────────────┘
                                      │
                                      ▼
                  ┌────────────────────────────────────────┐
                  │ 7. ALERTA WEB PUSH PROACTIVA           │
                  │    Si Probabilidad ≥ 75% en ≤ 3 Horas  │
                  └───────────────────┬────────────────────┘
                                      │
                                      ▼
                  ┌────────────────────────────────────────┐
                  │ 8. RENDERIZADO VISUAL EN EL MAPA PWA   │
                  │    Geocercas circulares y Recharts     │
                  └────────────────────────────────────────┘
```

---

### Paso 1: Ingesta Comunitaria sin Fricción (1-Tap)
- Los vecinos no necesitan crear cuentas con contraseñas complejas ni dar datos personales.
- Al tocar el botón **"Reportar"**, la app detecta automáticamente las coordenadas GPS y ofrece 3 opciones en un solo toque:
  - 🔴 **Sin Luz (Inicio del Corte)**
  - 🟡 **Parpadeo / Bajón de Voltaje (Inestabilidad previa)**
  - 🟢 **Llegó la Luz (Restablecimiento)**
- Se genera una huella criptográfica anónima en el navegador (`SHA-256`) para identificar al dispositivo sin almacenar nombres ni correos.

### Paso 2: Geo-Cruce Espacial Automático
- El sistema evalúa las coordenadas mediante la fórmula esférica de **Haversine** (y `ST_Contains` en PostGIS).
- Asigna el reporte de inmediato a una de las **22 geocercas circulares** delimitadas a lo largo de las 8 parroquias de Jiménez.

### Paso 3: Filtro Antifraude
- **Rate Limiting:** Bloquea envíos masivos limitando a 1 reporte cada 10 minutos por dispositivo.
- **Bounding Box Geográfico:** Descarta reportes automáticos fuera de los límites del Municipio Jiménez.

### Paso 4: Capa 1 — Motor Estadístico Determinista (Núcleo)
Corre periódicamente (cada 15 minutos) y calcula con datos matemáticos duros la probabilidad de corte sin necesidad de consultar servicios externos de IA:

$$\text{Score} = (\text{Histórico} \times 0.35) + (\text{EWMA}_{14\text{d}} \times 0.30) + (\text{Señal Vecinos} \times 0.15) + (\text{Señal Propia} \times 0.20)$$

- **EWMA (Media Móvil Ponderada Exponencial):** Los últimos 7 a 14 días pesan significativamente más ($\alpha = 0.25$) para adaptarse con rapidez si la empresa eléctrica cambió los bloques de racionamiento.

### Paso 5: Capa 2 — Motor de Razonamiento IA (Phi-4-mini)
La IA **nunca calcula números desde cero ni inventa probabilidades**:
- Recibe el cálculo matemático ya completado por la Capa 1 y lee el contexto no estructurado (ej. *"Hay 6 reportes de bajones consecutivos en los últimos 20 minutos en sectores colindantes"*).
- **Salvaguardas Obligatorias:**
  - **Clamp Estricto:** La IA solo puede ajustar la probabilidad final como máximo en $\pm 0.15$.
  - **Timeout de 4 segundos:** Si la API externa tarda o falla, el sistema utiliza inmediatamente el valor de la Capa 1 sin interrumpir la experiencia del usuario.

### Paso 6: Persistencia y Proyección a 3 Horas
El sistema proyecta la curva horaria para las próximas 3 horas (Hora actual, +1h, +2h) identificando la franja de mayor riesgo.

### Paso 7: Web Push Proactivo a Suscriptores
Si la probabilidad de corte calculada para un sector supera el **75%** y la ventana estimada de ocurrencia está dentro de las próximas 3 horas, el servidor despacha notificaciones nativas push al móvil de los vecinos suscritos.

### Paso 8: Renderizado en el Mapa PWA y Gráficas
El mapa interactivo en modo oscuro colorea las geocercas circulares según el nivel de riesgo:
- 🔴 **Corte Confirmado:** $\ge 5$ reportes activos simultáneos.
- 🟠 **Riesgo Alto ($\le 3$h):** Probabilidad final $\ge 75\%$.
- 🟡 **Riesgo Moderado:** Probabilidad entre $40\%$ y $74\%$.
- 🟢 **Servicio Estable:** Probabilidad $< 40\%$ y sin reportes.

---

## 🗺️ 3. Cobertura Geográfica: 45 Localidades y Caseríos Rurales

El sistema monitorea **45 geocercas circulares** distribuidas en las 8 parroquias del Municipio Jiménez:

| Parroquia | Sectores Urbanos y Caseríos Rurales Monitoreados |
|---|---|
| **Juan Bautista Rodríguez** *(Quíbor Urbano y Caseríos)* | • **Casco Urbano:** Quíbor Centro, La Ceiba I, La Ceiba II, San José, La Ermita, El Trabuco, Primero de Mayo, Playa Bonita, Tierra de Loza, Las Colinas, Santa Eduvigis.<br>• **Caseríos Rurales:** Caserío Buena Vista, Caserío San Antonio, Caserío La Vigía, Caserío Las Veritas, Caserío Los Jebes, Caserío La Ciénaga, Caserío El Tunal, Caserío Quebrada Seca, Caserío La Rinconada. |
| **Cuara** | • Cuara (Poblado Central), Campo Lindo / El Rodeo.<br>• **Caseríos:** Caserío San Rafael de Cuara, Caserío El Chober. |
| **Diego de Lozada** *(Cubiro)* | • Cubiro (Pueblo y Lomas), La Cueva del Viento / Escalona.<br>• **Caseríos:** Caserío Agua Negra de Cubiro, Caserío El Peñoncito. |
| **Tintorero** | • Tintorero (Aldea Artesanal), La Encrucijada.<br>• **Caseríos:** Caserío Los Yavos, Caserío El Porvenir. |
| **Coronel Mariano Peraza** *(Guadalupe)* | • Guadalupe (Capital Artesanal), Paso Real de Guadalupe.<br>• **Caseríos:** Caserío El Calvario, Caserío Las Peñitas. |
| **San Miguel** | • San Miguel (Pueblo Cafetalero).<br>• **Caseríos:** Caserío El Salto, Caserío La Aguada. |
| **José Bernardo Dorante** *(El Molino)* | • El Molino / Cerro Grande.<br>• **Caseríos:** Caserío El Molino Arriba, Caserío La Manga. |
| **Paraíso de San José** | • Paraíso de San José (Pueblo de Montaña).<br>• **Caseríos:** Caserío El Silencio, Caserío Las Palmas. |

---

## 📊 4. Diagrama del Pipeline de Arquitectura Híbrida

A continuación se presenta el flujo completo de datos y capas del sistema:

<p align="center">
  <img src="./pipeline_monitoreo_electrico.svg" alt="Pipeline de Arquitectura Híbrida v2.0" width="100%" />
</p>

*Diagrama vectorial interactivo disponible también en: [`pipeline_monitoreo_electrico.svg`](./pipeline_monitoreo_electrico.svg) y en la ruta web `/pipeline-arquitectura.svg`.*

---

## 🛠️ 5. Stack Tecnológico e Infraestructura Costo-Cero

| Componente | Tecnología | Rol en el Sistema |
|---|---|---|
| **Framework Web** | Next.js 15 (App Router, TypeScript) | SSR, APIs, cliente PWA |
| **Diseño / Estilos** | Tailwind CSS + Glassmorphism | Interfaz táctil oscura mobile-first |
| **Mapa Geoespacial** | React-Leaflet + OpenStreetMap | Visualización de círculos y geocercas |
| **Gráficas** | Recharts | Curva de probabilidad horaria de 3 horas |
| **Capacidades Offline** | Workbox (`@ducanh2912/next-pwa`) | Service Worker, caché de mapas y BackgroundSync |
| **Notificaciones** | Web Push API (VAPID nativo) | Envío de alertas sin intermediarios de pago |
| **Base de Datos** | Supabase (PostgreSQL + PostGIS) | Almacenamiento geoespacial e índices GIST |
| **Motor Capa 1** | TypeScript puro en Edge/Server | Cálculo determinista local |
| **Motor Capa 2** | `microsoft/phi-4-mini-instruct` vía OpenRouter | Ajuste contextual por IA |

---

## 🚀 6. Guía de Instalación y Ejecución

### Prerrequisitos
- **Node.js:** Versión 20 o superior
- **npm:** Versión 10 o superior

### Pasos de Instalación

```bash
# 1. Clonar o ingresar al directorio del proyecto
cd "app predecir electricidad"

# 2. Instalar dependencias
npm install --legacy-peer-deps

# 3. Iniciar el servidor de desarrollo
npm run dev

# 4. Compilar para producción
npm run build
npm start
```

### Rutas Principales:
- **`http://localhost:3000/`** — Aplicación Principal PWA (Mapa, Reporte Ciudadano, Panel de Detalle).
- **`http://localhost:3000/admin/calibration`** — Panel Interno de Calibración de Pesos ($W_{hist}, W_{tend}, W_{vec}, W_{prop}$).
- **`http://localhost:3000/api/sectores`** — API de Localidades y Predicciones Activas.
- **`http://localhost:3000/api/reportes`** — API de Ingesta y Antifraude.

---

## 🔒 7. Privacidad y Seguridad Comunitaria

1. **Sin Recolección de PII:** No se solicitan nombres, teléfonos ni correos para emitir un reporte.
2. **Cifrado VAPID:** Las notificaciones push viajan directamente entre el navegador del usuario y el servidor bajo el estándar criptográfico Web Push RFC 8292.
3. **Resiliencia ante Caídas de Red:** La cola de `BackgroundSync` almacena los reportes si el usuario pierde la señal móvil durante un corte, transmitiéndolos en cuanto recupera conexión.
