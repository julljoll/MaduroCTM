# ⚡ Maduro CTM v2.0 — Documento Canónico de Arquitectura
## Sistema Comunitario de Predicción y Vigilancia Eléctrica · Municipio Jiménez (Quíbor, Lara)

> **Nivel:** Experto · **Propósito:** Referencia técnica canónica para ejecución, auditoría algorítmica y pruebas QA · **Versión:** 2.0.0 (Agosto 2026)

---

## 🎯 I. FILOSOFÍA Y PROPÓSITO DEL SISTEMA

### Problema Real
El Municipio Jiménez (Quíbor y sus 8 parroquias en el estado Lara, Venezuela) enfrenta interrupciones eléctricas no programadas y sin previo aviso oficial. Esta falta de predictibilidad perjudica la conservación de alimentos y medicinas, el bombeo de agua agrícola en el valle y la comunicación ciudadana.

### Solución Implementada
Una PWA comunitaria de vigilancia distribuida y autorreferenciada que:
1. **Agrega reportes anónimos en 1 toque**: Permite reportar "Sin Luz", "Parpadeo" o "Llegó la Luz" usando GPS móvil o enlaces de Google Maps / WhatsApp.
2. **Predice con 3 horas de antelación**: Mediante un motor híbrido determinista (Capa 1 EWMA) + razonamiento contextual con salvaguardas IA (Capa 2 Phi-4-mini).
3. **Visualiza con Marcadores de Pulso Parpadeantes (Pulse Markers)**: En vez de polígonos que saturan la pantalla, utiliza puntos con cadencia de parpadeo según la severidad del riesgo.
4. **Notifica de forma proactiva**: Despacha alertas automáticas vía Web Push (navegador) y Telegram (@luzquibor_bot) si el riesgo supera el 75%.
5. **Instalable sin tiendas (PWA)**: Botón "APP" con captura de prompt nativo en Android y guía paso a paso en Safari iOS.

---

## 🏗️ II. ARQUITECTURA GENERAL DEL SISTEMA

```
┌─────────────────────────────────────────────────────────────────────────┐
│                     MADURO CTM PWA — STACK TÉCNICO                     │
│                                                                         │
│  FRONTEND (Next.js 15 / React 19 / Tailwind CSS / Leaflet)             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │   page.tsx   │  │  QuiborMap   │  │ ReportModal  │  │InstallButton │ │
│  │  [Orquesta   │  │  [Marcadores │  │ [GPS + Maps  │  │ [PWA Prompt  │ │
│  │   el Estado] │  │   de Pulso]  │  │  URL Parser] │  │   e iOS GUI] │ │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘ │
│         │                 │                 │                 │         │
│  ┌──────▼─────────────────▼─────────────────▼─────────────────▼───────┐ │
│  │              CAPA DE ESTADO REACTIVO (useState / Realtime)         │ │
│  │  sectors[] | predictions[] | selectedSectorId | isOnline           │ │
│  └──────────────────────┬─────────────────────────────────────────────┘ │
│                         │ fetch() / WebSockets                          │
├─────────────────────────▼───────────────────────────────────────────────┤
│  BACKEND (Next.js API Routes en Edge / Node.js Runtime)                 │
│                                                                         │
│  /api/sectores → Catálogo geoespacial + predicciones calculadas         │
│  /api/reportes → Ingesta antifraude + recálculo + evaluación push       │
│  /api/push/*   → Gestión de suscripciones Web Push (VAPID)              │
│  /api/telegram → Webhook bidireccional de @luzquibor_bot                │
│                                                                         │
├─────────────────────────────────────────────────────────────────────────┤
│  MOTOR DE PREDICCIÓN HÍBRIDO                                            │
│                                                                         │
│  [Capa 1: statistical-engine.ts]                                        │
│     Probabilidad = (Hist × 0.35) + (EWMA14d × 0.30)                     │
│                  + (Vecinos × 0.15) + (Propia × 0.20)                   │
│                                                                         │
│  [Capa 2: ai-reasoning-engine.ts]                                       │
│     Ajuste contextual con clamp estricto ±0.15 (Phi-4-mini, TO: 4s)     │
│                                                                         │
│  [Notificaciones: push-service.ts]                                      │
│     Despacho Web Push + Telegram si Probabilidad ≥ 75% en ≤ 3 horas     │
│                                                                         │
├─────────────────────────────────────────────────────────────────────────┤
│  CAPA GEOESPACIAL Y DATOS (43 Sectores / 8 Parroquias de Jiménez)       │
│                                                                         │
│  quibor-sectors.ts → Coordenadas WGS84 + Haversine + Bounding Box       │
│  mock-db.ts / supabase-client.ts → Persistencia y PostgreSQL Realtime   │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 📍 III. CATÁLOGO GEOESPACIAL VALIDADO (43 SECTORES / 8 PARROQUIAS)

El sistema cubre la totalidad del Municipio Jiménez dentro del Bounding Box:
`{ minLat: 9.55, maxLat: 10.25, minLng: -69.95, maxLng: -69.35 }`

| Parroquia | Localidades Principales y Caseríos Catalogados |
|---|---|
| **Juan Bautista Rodríguez (Quíbor)** | Centro (Casco Colonial), La Ceiba I, La Ceiba II, San José, La Ermita, El Trabuco, Primero de Mayo, Playa Bonita, Tierra de Loza, Las Colinas, Santa Eduvigis, Buena Vista, San Antonio, La Vigía, Las Veritas, Los Jebes, La Ciénaga, El Tunal, Quebrada Seca, La Rinconada. |
| **Cuara** | Cuara (Poblado Central), Campo Lindo / El Rodeo, San Rafael de Cuara, El Chober. |
| **Diego de Lozada (Cubiro)** | Cubiro (Pueblo y Lomas), La Cueva del Viento / Escalona, Agua Negra de Cubiro, El Peñoncito. |
| **Tintorero** | Tintorero (Aldea Artesanal), La Encrucijada, Los Yavos, El Porvenir. |
| **Coronel Mariano Peraza (Guadalupe)** | Guadalupe (Capital Artesanal), Paso Real, El Calvario, Las Peñitas. |
| **San Miguel** | San Miguel (Pueblo), El Salto, La Aguada. |
| **José Bernardo Dorante** | El Molino / Cerro Grande, El Molino Arriba, La Manga. |
| **Paraíso de San José** | Paraíso de San José, El Silencio, Las Palmas. |

---

## 🔴 IV. SISTEMA DE MARCADORES DE PULSO PARPADEANTE (PULSE MARKERS)

Para optimizar el rendimiento y la legibilidad en pantallas de teléfonos móviles:
- Se reemplazaron los polígonos circulares masivos por marcadores ligeros `L.divIcon`.
- Cada punto proyecta anillos concéntricos con animación CSS según el nivel de riesgo:
  - **`critical` (Corte Confirmado / ≥5 reportes)**: Punto rojo `#ef4444`, pulso doble rápido (`0.75s`).
  - **`high` (Riesgo Alto ≤ 3h / Prob ≥ 75%)**: Punto naranja `#f97316`, pulso activo (`1.3s`).
  - **`moderate` (Riesgo Moderado / 40-74%)**: Punto amarillo `#eab308`, pulso suave (`2.2s`).
  - **`stable` (Servicio Normal / < 40%)**: Punto verde `#22c55e`, estático.

---

## 🧪 V. SUITE DE QA TESTING Y AUDITORÍA

El código incluye pruebas automatizadas en `src/__tests__/`:
1. `statistical-engine.test.ts`: Valida que el motor determinista respete las ponderaciones matemáticas, no supere los límites `[0.0, 1.0]` y aplique EWMA correctamente.
2. `quibor-sectors.test.ts`: Valida los 43 sectores, unicidad de IDs y exactitud de geocercas mediante Haversine.
3. `parse-maps-url.test.ts`: Valida la extracción de coordenadas desde URLs de Google Maps (`@lat,lng`, `?q=`, `maps.app.goo.gl`) y texto plano de WhatsApp.

---

## 🔄 VI. AUTOMATIZACIÓN DE SINCRONIZACIÓN Y GITHUB

El repositorio incluye automatización para validar tipos, construir el bundle de producción y sincronizar cambios directamente con GitHub:
```bash
npm run push
```
