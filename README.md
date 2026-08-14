# ⚡ Maduro CTM v2.0 — Sistema PWA de Predicción Eléctrica Anticipada
### *Monitoreo Comunitario y Anticipación de Cortes a 3 Horas para el Municipio Jiménez (Quíbor, Lara, Venezuela)*

[![Next.js 15](https://img.shields.io/badge/Next.js-15.2.1-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19.0.0-blue?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.2-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4.17-38bdf8?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9.4-199900?style=flat-square&logo=leaflet)](https://leafletjs.com/)
[![Supabase & PostGIS](https://img.shields.io/badge/Supabase-PostGIS-3ecf8e?style=flat-square&logo=supabase)](https://supabase.com/)
[![PWA Ready](https://img.shields.io/badge/PWA-Workbox_Offline-orange?style=flat-square&logo=pwa)](https://web.dev/progressive-web-apps/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](./LICENSE)

---

## 🎯 1. ¿Cuál es la idea y qué problema resuelve?

En el **Municipio Jiménez (Quíbor y sus 8 parroquias)**, las interrupciones del servicio eléctrico impactan de forma crítica la vida cotidiana, el comercio y la producción agrícola del valle. Los esquemas dinámicos de racionamiento y fallas imprevistas generan gran incertidumbre.

La mayoría de las soluciones tradicionales intentan responder a la pregunta tardía: *"¿A qué hora volverá la luz?"*. **Luz Quíbor invierte el enfoque:**

> **Objetivo central:** Anticipar con al menos **3 horas de antelación** la probabilidad real de que un sector se quede sin suministro eléctrico, permitiendo a familias, comercios y productores agropecuarios tomar previsiones operativas a tiempo (bombeo de agua, carga de respaldos, refrigeración de alimentos y contingencia médica).

```
┌─────────────────────────┐     ┌────────────────────────┐     ┌────────────────────────┐     ┌─────────────────────────┐
│  Reporte Comunitario    │ ──> │   Motor Estadístico    │ ──> │   Ajuste Contextual    │ ──> │      Alerta Web Push    │
│    en 1-Tap (GPS)       │     │     Capa 1 (EWMA)      │     │  IA Capa 2 (Phi-4-mini)│     │     3 Horas Antes       │
└─────────────────────────┘     └────────────────────────┘     └────────────────────────┘     └─────────────────────────┘
```

---

## 🧭 2. ¿Cómo funciona la idea paso a paso?

El sistema opera a través de un ciclo continuo de **8 etapas** diseñado para ser resiliente a caídas de conectividad y sin depender de que los servicios externos de IA estén siempre disponibles:

```
                  ┌────────────────────────────────────────────────────────┐
                  │ 1. INGESTA COMUNITARIA EN 1-TAP                        │
                  │    GPS + Tipo de Evento + Huella Anónima SHA-256       │
                  └───────────────────────────┬────────────────────────────┘
                                              │
                                              ▼
                  ┌────────────────────────────────────────────────────────┐
                  │ 2. GEO-CRUCE ESPACIAL AUTOMÁTICO                       │
                  │    Asignación a 1 de las 43 Geocercas (Haversine/GIST) │
                  └───────────────────────────┬────────────────────────────┘
                                              │
                                              ▼
                  ┌────────────────────────────────────────────────────────┐
                  │ 3. FILTRO ANTIFRAUDE Y RATE LIMITING                   │
                  │    Máx 1 reporte / 10 min por hash + Bounding Box      │
                  └───────────────────────────┬────────────────────────────┘
                                              │
                                              ▼
                  ┌────────────────────────────────────────────────────────┐
                  │ 4. CAPA 1: MOTOR ESTADÍSTICO DETERMINISTA              │
                  │    Score = (Hist × 0.35) + (EWMA14d × 0.30)            │
                  │          + (Vecinos × 0.15) + (Propia × 0.20)          │
                  └───────────────────────────┬────────────────────────────┘
                                              │
                                              ▼
                  ┌────────────────────────────────────────────────────────┐
                  │ 5. CAPA 2: AJUSTE CONTEXTUAL IA (Phi-4-mini)           │
                  │    Ajuste contextual con clamp estricto ±0.15 (4s TO)  │
                  └───────────────────────────┬────────────────────────────┘
                                              │
                                              ▼
                  ┌────────────────────────────────────────────────────────┐
                  │ 6. PERSISTENCIA Y CURVA HORARIA DE 3 HORAS             │
                  │    PostgreSQL + JSONB (o MockDB en memoria standalone) │
                  └───────────────────────────┬────────────────────────────┘
                                              │
                                              ▼
                  ┌────────────────────────────────────────────────────────┐
                  │ 7. ALERTA PROACTIVA WEB PUSH (VAPID)                   │
                  │    Despacho automático si Probabilidad ≥ 75% en ≤ 3h   │
                  └───────────────────────────┬────────────────────────────┘
                                              │
                                              ▼
                  ┌────────────────────────────────────────────────────────┐
                  │ 8. RENDERIZADO VISUAL EN EL MAPA PWA                   │
                  │    Geocercas reactivas por color y Drawer con Recharts │
                  └────────────────────────────────────────────────────────┘
```

---

### Paso 1: Ingesta Comunitaria sin Fricción (1-Tap)
- **Cero fricción:** Los vecinos no necesitan crear cuentas con contraseñas ni suministrar datos personales.
- Al pulsar **"Reportar Estado"**, el sistema detecta las coordenadas GPS del móvil y ofrece 3 opciones en un solo toque:
  - 🔴 **Sin Luz (Inicio del Corte)**
  - 🟡 **Parpadeo / Bajón de Voltaje (Inestabilidad previa en la red)**
  - 🟢 **Llegó la Luz (Restablecimiento del servicio)**
- Se genera una huella criptográfica anónima en el navegador (`SHA-256`) basada en características del dispositivo para evitar reportes duplicados sin vulnerar la privacidad.

### Paso 2: Geo-Cruce Espacial Automático
- El sistema evalúa las coordenadas mediante la fórmula esférica de **Haversine** en cliente/servidor (y operadores `ST_Contains` con índices espaciales GIST en PostGIS).
- Asigna de inmediato el reporte a una de las **43 geocercas circulares georreferenciadas** con radios adaptativos (650 m a 2.000 m).

### Paso 3: Filtro Antifraude y Consenso
- **Rate Limiting:** Restringe el envío a un máximo de 1 reporte cada 10 minutos por identificador de dispositivo.
- **Bounding Box Geográfico:** Descarta coordenadas fuera de los límites del Municipio Jiménez ($9.55 \le \text{Lat} \le 10.25$, $-69.95 \le \text{Lng} \le -69.35$).
- **Consenso:** Se requieren reportes cruzados de múltiples dispositivos para validar cortes en un sector.

### Paso 4: Capa 1 — Motor Estadístico Determinista (Núcleo)
Ejecuta de forma continua y calcula la probabilidad base con datos matemáticos duros, sin llamadas de red externas ni costos:

$$\text{Probabilidad Base} = (P_{\text{hist}} \times W_{\text{hist}}) + (\text{EWMA}_{14\text{d}} \times W_{\text{tend}}) + (S_{\text{vec}} \times W_{\text{vec}}) + (S_{\text{prop}} \times W_{\text{prop}})$$

- **Pesos por defecto:** $W_{\text{hist}} = 0.35$, $W_{\text{tend}} = 0.30$, $W_{\text{vec}} = 0.15$, $W_{\text{prop}} = 0.20$.
- **EWMA (Media Móvil Ponderada Exponencial):** Con $\alpha = 0.25$, los últimos 7 a 14 días tienen mayor peso para adaptarse rápidamente a modificaciones en los bloques de racionamiento.

### Paso 5: Capa 2 — Motor de Razonamiento IA (`Phi-4-mini`)
La IA **nunca calcula probabilidades desde cero**:
- Recibe el cálculo estructurado de la Capa 1 y analiza el contexto dinámico no estructurado (ej. *"Se registran 5 reportes de bajones sucesivos en sectores colindantes en los últimos 20 minutos"*).
- **Salvaguardas Críticas Obligatorias:**
  - **Clamp Estricto:** La IA solo puede ajustar la probabilidad final como máximo en $\pm 0.15$.
  - **Timeout de 4 Segundos:** Si la API externa no responde en 4 segundos, el sistema utiliza inmediatamente el cálculo de la Capa 1 sin interrumpir la experiencia del usuario.
  - **Modo Offline / Fallback:** Si no se define `OPENROUTER_API_KEY`, el sistema opera automáticamente al 100% en modo estadístico puro.

### Paso 6: Persistencia y Proyección a 3 Horas
El sistema proyecta la probabilidad para el horizonte de 3 horas (Hora actual, +1h, +2h) modulando picos de demanda típicos de la región (horario vespertino 18:00–22:00 y bombeo de mediodía).

### Paso 7: Alerta Web Push Proactiva
Si la probabilidad calculada para un sector supera el **75%** y la ventana estimada de ocurrencia se encuentra dentro de las próximas 3 horas, el servidor despacha notificaciones push cifradas (VAPID) a los dispositivos suscritos a ese sector.

### Paso 8: Renderizado en Mapa Interactivo y Drawer
El mapa táctil en modo oscuro visualiza en tiempo real los sectores con 4 niveles cromáticos:
- 🔴 **Corte Confirmado:** $\ge 5$ reportes activos simultáneos (`#ef4444`).
- 🟠 **Riesgo Alto ($\le 3$h):** Probabilidad final $\ge 75\%$ (`#f97316`).
- 🟡 **Riesgo Moderado:** Probabilidad entre $40\%$ y $74\%$ (`#eab308`).
- 🟢 **Servicio Estable:** Probabilidad $< 40\%$ y sin reportes activos (`#22c55e`).

---

## 🗺️ 3. Cobertura Geográfica Integral: 43 Localidades y Caseríos

El sistema cuenta con un catálogo exhaustivo de **43 sectores urbanos y caseríos rurales** georreferenciados en las **8 parroquias** del Municipio Jiménez:

| Parroquia | Localidades Urbanas y Caseríos Rurales Monitoreados |
|---|---|
| **Juan Bautista Rodríguez** *(Quíbor Urbano y Caseríos)* | • **Casco Urbano:** Quíbor Centro (Casco Colonial), La Ceiba I (Norte), La Ceiba II (Av. Principal), San José, La Ermita, El Trabuco, Primero de Mayo / Barrio Bolívar, Playa Bonita / El Hato, Tierra de Loza, Las Colinas / San Rafael, Santa Eduvigis / El Molino.<br>• **Caseríos Rurales:** Caserío Buena Vista, Caserío San Antonio, Caserío La Vigía, Caserío Las Veritas, Caserío Los Jebes, Caserío La Ciénaga, Caserío El Tunal, Caserío Quebrada Seca, Caserío La Rinconada. |
| **Cuara** | • Cuara (Poblado Central), Campo Lindo / El Rodeo de Cuara.<br>• **Caseríos:** Caserío San Rafael de Cuara, Caserío El Chober. |
| **Diego de Lozada** *(Cubiro)* | • Cubiro (Pueblo y Lomas), La Cueva del Viento / Escalona.<br>• **Caseríos:** Caserío Agua Negra de Cubiro, Caserío El Peñoncito. |
| **Tintorero** | • Tintorero (Aldea Artesanal), La Encrucijada / Tintorero Norte.<br>• **Caseríos:** Caserío Los Yavos, Caserío El Porvenir. |
| **Coronel Mariano Peraza** *(Guadalupe)* | • Guadalupe (Capital Artesanal), Paso Real de Guadalupe.<br>• **Caseríos:** Caserío El Calvario, Caserío Las Peñitas. |
| **San Miguel** | • San Miguel (Pueblo Cafetalero).<br>• **Caseríos:** Caserío El Salto, Caserío La Aguada. |
| **José Bernardo Dorante** *(El Molino)* | • El Molino / Cerro Grande.<br>• **Caseríos:** Caserío El Molino Arriba, Caserío La Manga. |
| **Paraíso de San José** | • Paraíso de San José (Pueblo de Montaña).<br>• **Caseríos:** Caserío El Silencio, Caserío Las Palmas. |

---

## 🎛️ 4. Panel de Calibración Interna (`/admin/calibration`)

El proyecto incluye un panel administrativo interactivo para calibrar y auditar el comportamiento del motor predictivo:

- **Ajuste dinámico de coeficientes:** Sliders en tiempo real para $W_{\text{historico}}$, $W_{\text{tendencia}}$, $W_{\text{vecinos}}$ y $W_{\text{propia}}$.
- **Validador de ponderación:** Indicador visual que comprueba en vivo que la suma sea exactamente igual a $1.00$.
- **Auditoría de predicciones por sector:** Tabla detallada que expone la probabilidad estadística pura (Capa 1), el ajuste aplicado por IA (Capa 2), el valor final clamp, la justificación contextual y el nivel de confianza.
- **Acceso rápido:** Disponible en [`http://localhost:3000/admin/calibration`](http://localhost:3000/admin/calibration) o mediante el botón de información técnica en el encabezado.

---

## 📊 5. Pipeline de Arquitectura Híbrida

<p align="center">
  <img src="./pipeline_monitoreo_electrico.svg" alt="Pipeline de Arquitectura Híbrida v2.0" width="100%" />
</p>

*Diagrama vectorial interactivo disponible en: [`pipeline_monitoreo_electrico.svg`](./pipeline_monitoreo_electrico.svg).*

---

## 🛠️ 6. Stack Tecnológico e Infraestructura

| Capa / Componente | Tecnología | Propósito |
|---|---|---|
| **Framework Web** | Next.js 15.2 (App Router, TypeScript) | SSR, Route Handlers, arquitectura PWA moderna |
| **Diseño / UI** | Tailwind CSS + Lucide Icons + Glassmorphism | Experiencia móvil táctil, modo oscuro inmersivo |
| **Mapa Geoespacial** | Leaflet 1.9 + React-Leaflet 5.0 | Renderizado de círculos georreferenciados sobre OpenStreetMap |
| **Gráficas** | Recharts 2.15 | Gráfica de área interactiva con curva de probabilidad a 3 horas |
| **PWA & Offline** | Workbox (`@ducanh2912/next-pwa`) | Service Worker, caché de mapas y sincronización en segundo plano |
| **Notificaciones Push** | Web Push API + `web-push` (RFC 8292 VAPID) | Despacho de alertas 3 horas antes sin intermediarios ni costos |
| **Base de Datos** | Supabase (PostgreSQL + PostGIS) + MockDB local | Almacenamiento geoespacial e índices espaciales GIST |
| **Motor Capa 1** | TypeScript puro | Cálculo estadístico determinista local |
| **Motor Capa 2** | `microsoft/phi-4-mini-instruct` vía OpenRouter | Razonamiento contextual con clamp $\pm 0.15$ |

---

## 🚀 7. Guía de Instalación y Ejecución

### Prerrequisitos
- **Node.js:** Versión 20.x o superior
- **npm:** Versión 10.x o superior

### 1. Clonar e Instalar Dependencias
```bash
# Ingresar al directorio del proyecto
cd "app predecir electricidad"

# Instalar dependencias con compatibilidad de paquetes
npm install --legacy-peer-deps
```

### 2. Configurar Variables de Entorno (Opcional)
El proyecto incluye un motor **MockDB en memoria** listo para funcionar en desarrollo local sin requerir credenciales externas. Para producción o conectar servicios en la nube, cree el archivo `.env.local`:

```bash
cp .env.local.example .env.local
```

Contenido de `.env.local`:
```env
# Supabase (Opcional en desarrollo local, requerido en producción)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# OpenRouter / Phi-4-mini (Capa 2 IA - Si no se especifica, opera en modo Capa 1 estadística)
OPENROUTER_API_KEY=

# Web Push / VAPID (Notificaciones push nativas)
NEXT_PUBLIC_VAPID_PUBLIC_KEY=BNoqH4c3wJ01yY5B_test_vapid_public_key_for_local_development
VAPID_PRIVATE_KEY=test_vapid_private_key_quibor
VAPID_SUBJECT=mailto:admin@quibor-electricidad.app

# Telegram Bot & Canal Comunitario (Opcional)
TELEGRAM_BOT_TOKEN=
TELEGRAM_WEBHOOK_SECRET=quibor_telegram_secret_token_2026
TELEGRAM_CHANNEL_ID=

# Token de Administración
ADMIN_TOKEN=quibor_secure_admin_token_2026
```

### 3. Iniciar el Servidor de Desarrollo
```bash
npm run dev
```
Abra [http://localhost:3000](http://localhost:3000) en su navegador móvil o de escritorio.

### 4. Compilación para Producción
```bash
npm run build
npm start
```

---

## 🤖 8. Bot y Canal de Telegram Comunitario

El sistema cuenta con integración nativa bidireccional con la API oficial de **Telegram Bot** a través de [**@luzquibor_bot**](https://t.me/luzquibor_bot) (ID: `8558967534`), permitiendo a la comunidad interactuar con el sistema tanto desde la web PWA como directamente desde Telegram.

---

### 📱 ¿Cómo Funciona el Bot para los Ciudadanos?

```
                    ┌──────────────────────────────────────────────┐
                    │               @luzquibor_bot                 │
                    │   (Bot Comunitario del Municipio Jiménez)    │
                    └──────────────────────┬───────────────────────┘
                                           │
          ┌────────────────────────────────┼───────────────────────────────┐
          │                                │                               │
          ▼                                ▼                               ▼
┌──────────────────┐             ┌──────────────────┐            ┌──────────────────┐
│ 1. REPORTAR (1-T)│             │ 2. CONSULTAR 3H  │            │ 3. ALERTAS PUSH  │
│ • 🔴 Sin Luz     │             │ • Probabilidad % │            │ • Aviso 3h antes │
│ • 🟡 Bajón       │             │ • Curva Horaria  │            │ • Riesgo ≥ 75%   │
│ • 🟢 Llegó Luz   │             │ • Análisis IA    │            │ • Canal Público  │
│ • GPS / Contacto │             │ • Estado Sector  │            │ • Chat Privado   │
└──────────────────┘             └──────────────────┘            └──────────────────┘
```

#### 1. Menú Interactivo Principal (`/start`)
Al iniciar el bot, el usuario recibe un menú táctil persistente en la barra de entrada con accesos rápidos:
- `⚡ Reportar Estado Eléctrico`
- `📊 Consultar Predicción (3h)`
- `🔔 Mis Alertas y Suscripciones`
- `📱 Compartir Teléfono`
- `ℹ️ Información del Sistema`

#### 2. Reportes de Incidencias en 1-Toque (`/reportar`)
- **Flujo Guiado:** El usuario selecciona el tipo de evento:
  - 🔴 **Sin Luz (Inicio del Corte)**
  - 🟡 **Parpadeo / Bajón de Voltaje (Inestabilidad en la red)**
  - 🟢 **Llegó la Luz (Restablecimiento del suministro)**
- **Selección de Sector:** Puede elegir su localidad desde un teclado interactivo (*Inline Keyboard*) de sectores de Quíbor o enviar su **Ubicación GPS de Telegram**.
- **Auto-Detección Espacial:** Si el usuario envía su ubicación GPS, la función `findSectorByCoords` calcula por Haversine a cuál de las **43 geocercas** pertenece de manera instantánea.
- **Filtro Antifraude:** Se aplica un límite de 1 reporte cada 10 minutos por identificador de usuario.

#### 3. Consulta de Predicciones a 3 Horas (`/estado`)
- El usuario selecciona cualquier sector de las 8 parroquias del Municipio Jiménez.
- El bot devuelve una ficha técnica en tiempo real con:
  - **Nivel de Riesgo Cromático:** 🔴 Corte Confirmado, 🟠 Riesgo Alto, 🟡 Riesgo Moderado o 🟢 Servicio Estable.
  - **Probabilidad Global Calculada:** Porcentaje consolidado por el motor híbrido.
  - **Proyección Horaria Desglosada:** Curva estimada hora a hora para las próximas 3 horas.
  - **Razonamiento Contextual IA:** Explicación textual generada por el modelo Phi-4-mini.
  - **Botón de Acción Rápida:** Enlace directo para abrir el sector en el Mapa PWA o suscribirse a alertas.

#### 4. Suscripción a Alertas Proactivas (`/alertas` o `/suscribir`)
- Los ciudadanos pueden suscribirse a uno o varios sectores (ej. *Quíbor Centro*, *La Ceiba*, *Cubiro*, *Cuara*).
- Cuando el motor predictivo detecta que la probabilidad de corte en su sector es $\ge 75\%$ en las próximas 3 horas, el bot despacha un mensaje de alerta prioritaria con recomendaciones prácticas (respaldo de agua, carga de equipos y refrigeración).

#### 5. Captura Voluntaria de Contacto Telefónico (`/contacto`)
- El bot cuenta con un botón nativo oficial `request_contact` (*📲 Enviar mi número telefónico*).
- Si el usuario decide compartirlo, el número queda registrado en la base de datos y vinculado a su historial de reportes comunitarios, aumentando la confiabilidad del consenso vecinal sin obligar a registrar contraseñas.

---

### ⚙️ Guía de Configuración Paso a Paso (Backend & Webhook)

Siga estos pasos para poner en marcha el bot en su propio entorno o servidor de producción:

#### Paso 1: Obtener o Verificar el Token de Telegram
1. Abra Telegram y busque a [@BotFather](https://t.me/botfather).
2. Cree un nuevo bot mediante `/newbot` o use el bot existente:
   - **Bot Username:** `@luzquibor_bot`
   - **Token de API:** `8558967534:AAFgbxN_0PCqJZbPf4SlQU2wVodRaL2sIjs`

#### Paso 2: Configurar las Variables de Entorno
En el archivo `.env.local` de su proyecto, agregue:

```env
# Token oficial del Bot de Telegram
TELEGRAM_BOT_TOKEN=8558967534:AAFgbxN_0PCqJZbPf4SlQU2wVodRaL2sIjs

# Token Secreto para validar peticiones del Webhook (Seguridad)
TELEGRAM_WEBHOOK_SECRET=quibor_telegram_secret_token_2026

# ID o Username del Canal Comunitario de Difusión Pública (Opcional)
TELEGRAM_CHANNEL_ID=@LuzQuiborAlertas

# URL base pública de la aplicación
NEXT_PUBLIC_APP_URL=https://quibor-electricidad.app
```

#### Paso 3: Registrar el Webhook en Telegram
Una vez desplegada la aplicación en un dominio HTTPS público (ej. Vercel, Railway o VPS), ejecute el siguiente comando `curl` para indicarle a Telegram a dónde enviar los eventos en tiempo real:

```bash
curl -X POST "https://api.telegram.org/bot8558967534:AAFgbxN_0PCqJZbPf4SlQU2wVodRaL2sIjs/setWebhook" \
     -H "Content-Type: application/json" \
     -d '{
       "url": "https://tu-dominio.com/api/telegram/webhook",
       "secret_token": "quibor_telegram_secret_token_2026",
       "drop_pending_updates": true
     }'
```

#### Paso 4: Diagnóstico y Verificación
Puede verificar el estado del bot y del webhook en cualquier momento accediendo al endpoint de diagnóstico:
- **URL de Diagnóstico:** `https://tu-dominio.com/api/telegram/webhook`
- **Respuesta esperada (JSON):**
  ```json
  {
    "status": "online",
    "bot_configured": true,
    "bot_username": "luzquibor_bot",
    "bot_name": "MaduroCTM",
    "webhook_secret_enabled": true
  }
  ```

#### Paso 5: Probar en Telegram
1. Abra [https://t.me/luzquibor_bot](https://t.me/luzquibor_bot).
2. Presione el botón **Iniciar** o envíe `/start`.
3. Pruebe emitir un reporte o consultar la predicción de cualquier sector.

---

## 🌐 9. Endpoints de la API

| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/api/sectores` | Retorna el catálogo de sectores GeoJSON y sus predicciones vigentes |
| `POST` | `/api/reportes` | Ingesta de reportes comunitarios con validación antifraude y rate limiting |
| `GET` | `/api/predicciones` | Ejecuta y consulta el motor híbrido de predicciones para todos los sectores |
| `POST` | `/api/push/subscribe` | Registra una suscripción Web Push para un sector determinado |
| `POST` | `/api/push/unsubscribe` | Da de baja una suscripción Push activa |
| `POST` | `/api/push/test` | Emite una notificación push de prueba al suscriptor |
| `POST` | `/api/telegram/webhook` | Recepción y procesamiento en tiempo real de eventos del Bot de Telegram |
| `GET` | `/api/telegram/webhook` | Diagnóstico y verificación del estado del Bot de Telegram |

---

## 🔒 10. Privacidad y Seguridad Comunitaria

1. **Sin Recolección Obligatoria de PII:** No se exige suministrar nombres, cédulas ni teléfonos para reportar o consultar predicciones.
2. **Identificador Anónimo Local:** Se genera una huella efímera unidireccional en el almacenamiento local del dispositivo para evitar spam sin perfilar al usuario.
3. **Número Telefónico Voluntario y Protegido:** En Telegram, el usuario decide libremente si comparte su contacto para verificar sus alertas.
4. **Cifrado VAPID Directo:** La entrega de notificaciones push viaja cifrada de punto a punto entre el servidor y el navegador bajo el estándar RFC 8292.
5. **Tolerancia a Desconexión:** Mediante Service Workers y `BackgroundSync`, los reportes creados sin conexión se almacenan localmente y se transmiten automáticamente cuando el dispositivo recupera señal móvil.

---

## 📄 11. Licencia

Este proyecto está bajo la Licencia MIT. Consulte el archivo [`LICENSE`](./LICENSE) para más información.

