# ⚡ Maduro CTM v2.0 — Sistema PWA de Predicción Eléctrica Anticipada
### *Monitoreo Comunitario y Anticipación de Cortes a 3 Horas para el Municipio Jiménez (Quíbor, Lara, Venezuela)*

[![Next.js 15](https://img.shields.io/badge/Next.js-15.2.1-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19.0.0-blue?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.2-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4.17-38bdf8?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9.4-199900?style=flat-square&logo=leaflet)](https://leafletjs.com/)
[![PWA Ready](https://img.shields.io/badge/PWA-Workbox_Offline-orange?style=flat-square&logo=pwa)](https://web.dev/progressive-web-apps/)
[![GitHub Sync](https://img.shields.io/badge/Auto_Sync-GitHub_Actions-181717?style=flat-square&logo=github)](https://github.com/julljoll/MaduroCTM)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](./LICENSE)

---

## 🚀 Novedades y Optimizaciones Recientes (v2.0)

1. **🔴 Sistema de Marcadores de Pulso Parpadeante (Pulse Markers):**
   - Reemplazo de polígonos circulares masivos por puntos interactivos con anillos concéntricos CSS y cadencias de parpadeo según el nivel de riesgo:
     - 🔴 **Crítico (`critical`):** Pulso doble rápido (0.75s) para corte activo / ≥5 reportes.
     - 🟠 **Riesgo Alto (`high`):** Pulso activo (1.3s) para probabilidad ≥ 75% en ≤ 3 horas.
     - 🟡 **Moderado (`moderate`):** Pulso suave (2.2s) para observación preventiva (40-74%).
     - 🟢 **Estable (`stable`):** Punto verde estático y limpio (< 40%).
2. **📱 Botón "APP" con Instalación Automática PWA:**
   - Captura el evento `beforeinstallprompt` en Android / Chromium para agregar el icono directamente a la pantalla de inicio con 1 toque.
   - En iPhone / Safari, despliega una guía visual interactiva en 3 pasos (*Compartir* ➔ *Agregar a inicio* ➔ *Agregar*).
3. **📍 Adjuntar Ubicación estilo WhatsApp / Google Maps:**
   - Parser automático de enlaces compartidos de Google Maps (`maps.app.goo.gl`, `@lat,lng`, `?q=`), Apple Maps y coordenadas en texto plano copiadas de chats de WhatsApp.
4. **🛰️ Sincronización GPS Robusta en Vercel (HTTPS):**
   - Inyección de cabeceras `Permissions-Policy: geolocation=(self *)` y `Feature-Policy: geolocation *`.
   - Detección en dos fases (alta precisión con fallback a 15s) adaptada a redes móviles de Venezuela.
5. **🧪 Framework de QA Testing y Código Auditable:**
   - Suites de pruebas completas para el motor determinista EWMA, geocercas de los 43 sectores y parser de URLs en `src/__tests__/`.
   - Documentación canónica JSDoc en toda la lógica de negocio.
6. **🔄 Sincronización Automática con GitHub:**
   - Comando integrado `npm run push` que valida tipos, compila Next.js y sube los cambios automáticamente al repositorio.
   - [Documento Canónico de Arquitectura](docs/CANONICAL_ARCHITECTURE.md) integrado al proyecto.

---

## 🎯 1. ¿Cuál es la idea y qué problema resuelve?

En el **Municipio Jiménez (Quíbor y sus 8 parroquias)**, las interrupciones del servicio eléctrico impactan de forma crítica la vida cotidiana, el comercio y la producción agrícola del valle.

La mayoría de las soluciones tradicionales intentan responder a la pregunta tardía: *"¿A qué hora volverá la luz?"*. **Maduro CTM invierte el enfoque:**

> **Objetivo central:** Anticipar con al menos **3 horas de antelación** la probabilidad real de que un sector se quede sin suministro eléctrico, permitiendo a familias, comercios y productores agropecuarios tomar previsiones operativas a tiempo (bombeo de agua, carga de respaldos, refrigeración de alimentos y contingencia médica).

```
┌─────────────────────────┐     ┌────────────────────────┐     ┌────────────────────────┐     ┌─────────────────────────┐
│  Reporte Comunitario    │ ──> │   Motor Estadístico    │ ──> │   Ajuste Contextual    │ ──> │      Alerta Web Push    │
│    en 1-Tap (GPS/Maps)  │     │     Capa 1 (EWMA)      │     │  IA Capa 2 (Phi-4-mini)│     │     3 Horas Antes       │
└─────────────────────────┘     └────────────────────────┘     └────────────────────────┘     └─────────────────────────┘
```

---

## 🧭 2. ¿Cómo funciona la arquitectura paso a paso?

```
                  ┌────────────────────────────────────────────────────────┐
                  │ 1. INGESTA COMUNITARIA EN 1-TAP (GPS / MAPS URL)       │
                  │    GPS Móvil o enlace de Maps + Hash Anónimo SHA-256   │
                  └───────────────────────────┬────────────────────────────┘
                                              │
                                              ▼
                  ┌────────────────────────────────────────────────────────┐
                  │ 2. GEO-CRUCE ESPACIAL AUTOMÁTICO                       │
                  │    Asignación a 1 de los 43 Sectores (Fórmula Haversine)│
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
                  │ 6. EVALUACIÓN Y ALERTA PROACTIVA WEB PUSH / TELEGRAM   │
                  │    Despacho automático si Probabilidad ≥ 75% en ≤ 3h   │
                  └───────────────────────────┬────────────────────────────┘
                                              │
                                              ▼
                  ┌────────────────────────────────────────────────────────┐
                  │ 7. RENDERIZADO REACTIVO EN MAPA PWA                    │
                  │    Marcadores de Pulso Parpadeante y Drawer Recharts   │
                  └────────────────────────────────────────────────────────┘
```

---

## 🗺️ 3. Catálogo de los 43 Sectores del Municipio Jiménez

El sistema cubre integralmente las 8 parroquias de Jiménez dentro del Bounding Box `{ minLat: 9.55, maxLat: 10.25, minLng: -69.95, maxLng: -69.35 }`:

- **Pquia. Juan Bautista Rodríguez (Quíbor Urbano y Caseríos):** Quíbor Centro (Casco Colonial), La Ceiba I, La Ceiba II, San José, La Ermita, El Trabuco, Primero de Mayo, Playa Bonita, Tierra de Loza, Las Colinas, Santa Eduvigis, Buena Vista, San Antonio, La Vigía, Las Veritas, Los Jebes, La Ciénaga, El Tunal, Quebrada Seca, La Rinconada.
- **Pquia. Cuara:** Cuara (Poblado Central), Campo Lindo / El Rodeo, San Rafael de Cuara, El Chober.
- **Pquia. Diego de Lozada (Cubiro):** Cubiro (Pueblo y Lomas), La Cueva del Viento / Escalona, Agua Negra de Cubiro, El Peñoncito.
- **Pquia. Tintorero:** Tintorero (Aldea Artesanal), La Encrucijada, Los Yavos, El Porvenir.
- **Pquia. Coronel Mariano Peraza (Guadalupe):** Guadalupe (Capital Artesanal), Paso Real, El Calvario, Las Peñitas.
- **Pquia. San Miguel:** San Miguel (Pueblo), El Salto, La Aguada.
- **Pquia. José Bernardo Dorante:** El Molino / Cerro Grande, El Molino Arriba, La Manga.
- **Pquia. Paraíso de San José:** Paraíso de San José, El Silencio, Las Palmas.

---

## 🛠️ 4. Estructura del Proyecto

```
src/
├── app/
│   ├── page.tsx              # Orquestador del estado y composición visual
│   ├── layout.tsx            # Viewport móvil, fuentes Inter y metadatos PWA
│   ├── globals.css           # Sistema de diseño glassmorphism y animaciones de pulso
│   └── api/
│       ├── sectores/route.ts # API para obtener sectores y predicciones
│       ├── reportes/route.ts # API de ingesta ciudadana y recálculo instantáneo
│       └── push/             # Gestión de suscripciones Web Push (VAPID)
├── components/
│   ├── layout/Header.tsx     # Header móvil con botón APP, estado online y menú
│   ├── map/QuiborMap.tsx     # Mapa Leaflet con marcadores parpadeantes de pulso
│   ├── dashboard/            # Modales de reporte, drawer de predicción y leyendas
│   └── pwa/InstallButton.tsx # Componente de instalación automática PWA
├── lib/
│   ├── prediction/           # Motor determinista (Capa 1) + IA Phi-4-mini (Capa 2)
│   ├── data/quibor-sectors.ts# Coordenadas WGS84 de los 43 sectores
│   ├── utils/parse-maps-url.ts # Extracción de coordenadas Google Maps/WhatsApp
│   └── notifications/        # Despacho Web Push y Bot de Telegram
└── __tests__/                # Suites de pruebas QA para motores y geocercas
```

---

## 💻 5. Comandos de Desarrollo y Sincronización

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Compilar para producción
npm run build

# Sincronizar y subir automáticamente a GitHub con validación previa
npm run push
```

---

## 📖 6. Documentación Adicional

- [Documento Canónico de Arquitectura (docs/CANONICAL_ARCHITECTURE.md)](docs/CANONICAL_ARCHITECTURE.md)
- [Especificación Técnica PWA (pwa_stack_monitoreo_electrico.md)](pwa_stack_monitoreo_electrico.md)

---

*Desarrollado con orgullo para la comunidad del Municipio Jiménez (Quíbor, Lara, Venezuela) • 2026*
