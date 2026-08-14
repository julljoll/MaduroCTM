/**
 * ============================================================================
 * CATÁLOGO GEOESPACIAL DE SECTORES Y CASERÍOS — MUNICIPIO JIMÉNEZ (LARA)
 * ============================================================================
 * @module quibor-sectors
 * @description
 * Define las coordenadas WGS84, radios de subestación, nombres y parroquias
 * de las 43 localidades y caseríos rurales del Municipio Jiménez (Quíbor, Lara, Venezuela).
 *
 * PARROQUIAS INTEGRADAS (8):
 * 1. Juan Bautista Rodríguez (Quíbor Casco Central y Caseríos)
 * 2. Cuara (Eje Agrícola)
 * 3. Diego de Lozada (Cubiro)
 * 4. Tintorero (Aldea Artesanal)
 * 5. Coronel Mariano Peraza (Guadalupe)
 * 6. San Miguel (Eje Cafetalero Serrana)
 * 7. José Bernardo Dorante (El Molino)
 * 8. Paraíso de San José (Montaña Alta)
 * ============================================================================
 */

import { SectorGeoJSON } from "../types";

export const QUIBOR_CENTER: [number, number] = [9.9286, -69.6201]; // [lat, lng]

export const QUIBOR_BOUNDING_BOX = {
  minLat: 9.55,
  maxLat: 10.25,
  minLng: -69.95,
  maxLng: -69.35,
};

// Generador auxiliar de polígono circular a partir de un centro y radio en metros
function createCirclePolygon(centerLat: number, centerLng: number, radiusMeters: number, points = 24): number[][][] {
  const coords: number[][] = [];
  const earthRadius = 6378137; // metros

  for (let i = 0; i <= points; i++) {
    const angle = (i * 360 / points) * (Math.PI / 180);
    const dLat = (radiusMeters * Math.cos(angle)) / earthRadius;
    const dLng = (radiusMeters * Math.sin(angle)) / (earthRadius * Math.cos((centerLat * Math.PI) / 180));

    const lat = centerLat + (dLat * 180) / Math.PI;
    const lng = centerLng + (dLng * 180) / Math.PI;
    coords.push([lng, lat]);
  }

  return [coords];
}

/**
 * Catálogo Completo de Localidades, Parroquias y Caseríos Rurales del Municipio Jiménez (Quíbor, Lara)
 * Distribuidos con geocercas georreferenciadas WGS84.
 */
export const QUIBOR_SECTORS: SectorGeoJSON[] = [
  // =========================================================================
  // PARROQUIA JUAN BAUTISTA RODRÍGUEZ (QUÍBOR URBANO Y CASERÍOS)
  // =========================================================================
  {
    type: "Feature",
    properties: {
      id: "sec-centro",
      nombre: "Quíbor Centro (Casco Colonial)",
      parroquia: "Juan Bautista Rodríguez",
      poblacion_estimada: 14500,
      center: [9.9286, -69.6201],
      radius: 950,
      descripcion: "Zona colonial, comercial y administrativa. Plaza Bolívar, Iglesia Altagracia y Mercado Municipal.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9286, -69.6201, 950),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "sec-la-ceiba",
      nombre: "La Ceiba I (Norte)",
      parroquia: "Juan Bautista Rodríguez",
      poblacion_estimada: 5200,
      center: [9.9410, -69.6230],
      radius: 700,
      descripcion: "Sector residencial norte, Av. 16, Escuela La Ceiba y ambulatorio asistencial.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9410, -69.6230, 700),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "sec-la-ceiba-2",
      nombre: "La Ceiba II (Av. Principal / Sur)",
      parroquia: "Juan Bautista Rodríguez",
      poblacion_estimada: 4800,
      center: [9.9350, -69.6225],
      radius: 650,
      descripcion: "Eje comercial y residencial de La Ceiba, acceso norte desde la autopista Florencio Jiménez.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9350, -69.6225, 650),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "sec-san-jose",
      nombre: "San José",
      parroquia: "Juan Bautista Rodríguez",
      poblacion_estimada: 6800,
      center: [9.9270, -69.6070],
      radius: 800,
      descripcion: "Sector este de Quíbor, comunidad histórica y conexión con la carretera hacia Barquisimeto.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9270, -69.6070, 800),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "sec-la-ermita",
      nombre: "La Ermita",
      parroquia: "Juan Bautista Rodríguez",
      poblacion_estimada: 5400,
      center: [9.9175, -69.6210],
      radius: 750,
      descripcion: "Sector tradicional sur de Quíbor, Capilla de La Ermita y zonas residenciales consolidadas.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9175, -69.6210, 750),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "sec-el-trabuco",
      nombre: "El Trabuco",
      parroquia: "Juan Bautista Rodríguez",
      poblacion_estimada: 4300,
      center: [9.9265, -69.6340],
      radius: 700,
      descripcion: "Sector oeste con actividades comerciales mixtas y talleres artesanales.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9265, -69.6340, 700),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "sec-primero-mayo",
      nombre: "Primero de Mayo / Barrio Bolívar",
      parroquia: "Juan Bautista Rodríguez",
      poblacion_estimada: 7100,
      center: [9.9070, -69.6170],
      radius: 800,
      descripcion: "Comunidades del sur de Quíbor, alta organización vecinal y comercio local.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9070, -69.6170, 800),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "sec-playa-bonita",
      nombre: "Playa Bonita / El Hato",
      parroquia: "Juan Bautista Rodríguez",
      poblacion_estimada: 3800,
      center: [9.9120, -69.6320],
      radius: 750,
      descripcion: "Sector suroeste de Quíbor con actividad residencial y pequeños fundos.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9120, -69.6320, 750),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "sec-tierra-de-loza",
      nombre: "Tierra de Loza",
      parroquia: "Juan Bautista Rodríguez",
      poblacion_estimada: 3200,
      center: [9.9380, -69.6090],
      radius: 650,
      descripcion: "Sector noreste con reconocida tradición en cerámica y artesanía de barro.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9380, -69.6090, 650),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "sec-las-colinas",
      nombre: "Las Colinas / San Rafael",
      parroquia: "Juan Bautista Rodríguez",
      poblacion_estimada: 4600,
      center: [9.9440, -69.6140],
      radius: 750,
      descripcion: "Zona residencial norte en elevación natural sobre el valle de Quíbor.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9440, -69.6140, 750),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "sec-santa-eduvigis",
      nombre: "Santa Eduvigis / El Molino",
      parroquia: "Juan Bautista Rodríguez",
      poblacion_estimada: 3900,
      center: [9.9190, -69.6030],
      radius: 700,
      descripcion: "Sector residencial y agro-comercial al este del casco urbano.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9190, -69.6030, 700),
    },
  },

  // --- CASERÍOS DE QUÍBOR (JUAN BAUTISTA RODRÍGUEZ) ---
  {
    type: "Feature",
    properties: {
      id: "cas-buena-vista",
      nombre: "Caserío Buena Vista",
      parroquia: "Juan Bautista Rodríguez",
      poblacion_estimada: 2100,
      center: [9.9020, -69.6450],
      radius: 850,
      descripcion: "Caserío campesino al suroeste de Quíbor, cultivos de hortalizas y frutales.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9020, -69.6450, 850),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "cas-san-antonio",
      nombre: "Caserío San Antonio",
      parroquia: "Juan Bautista Rodríguez",
      poblacion_estimada: 2600,
      center: [9.9320, -69.6600],
      radius: 950,
      descripcion: "Caserío del corazón agrícola del Valle de Quíbor, sistemas de pozos profundos y riego.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9320, -69.6600, 950),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "cas-la-vigia",
      nombre: "Caserío La Vigía",
      parroquia: "Juan Bautista Rodríguez",
      poblacion_estimada: 1750,
      center: [9.9550, -69.6100],
      radius: 800,
      descripcion: "Caserío norte con vistas panorámicas del valle y pequeñas granjas familiares.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9550, -69.6100, 800),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "cas-las-veritas",
      nombre: "Caserío Las Veritas",
      parroquia: "Juan Bautista Rodríguez",
      poblacion_estimada: 1900,
      center: [9.9180, -69.5890],
      radius: 850,
      descripcion: "Comunidad rural con tradición alfarera y siembra de ciclo corto.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9180, -69.5890, 850),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "cas-los-jebes",
      nombre: "Caserío Los Jebes",
      parroquia: "Juan Bautista Rodríguez",
      poblacion_estimada: 1400,
      center: [9.8950, -69.6200],
      radius: 750,
      descripcion: "Caserío al sur del casco urbano, conector con las vías hacia Cubiro.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.8950, -69.6200, 750),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "cas-la-cienaga",
      nombre: "Caserío La Ciénaga",
      parroquia: "Juan Bautista Rodríguez",
      poblacion_estimada: 1650,
      center: [9.9520, -69.6350],
      radius: 850,
      descripcion: "Zona de humedal estacional y cultivos intensivos de cebolla y tomate.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9520, -69.6350, 850),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "cas-el-tunal",
      nombre: "Caserío El Tunal",
      parroquia: "Juan Bautista Rodríguez",
      poblacion_estimada: 3100,
      center: [9.9480, -69.5950],
      radius: 1100,
      descripcion: "Importante complejo agroindustrial, granjas avícolas, porcinas y plantas de lácteos.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9480, -69.5950, 1100),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "cas-quebrada-seca",
      nombre: "Caserío Quebrada Seca",
      parroquia: "Juan Bautista Rodríguez",
      poblacion_estimada: 1250,
      center: [9.8850, -69.6350],
      radius: 800,
      descripcion: "Caserío rural en las estribaciones de la montaña de Cubiro.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.8850, -69.6350, 800),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "cas-la-rinconada",
      nombre: "Caserío La Rinconada",
      parroquia: "Juan Bautista Rodríguez",
      poblacion_estimada: 1550,
      center: [9.9250, -69.6500],
      radius: 800,
      descripcion: "Asentamiento agrícola tradicional al oeste de Quíbor.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9250, -69.6500, 800),
    },
  },

  // =========================================================================
  // PARROQUIA CUARA Y SUS CASERÍOS
  // =========================================================================
  {
    type: "Feature",
    properties: {
      id: "sec-cuara",
      nombre: "Cuara (Poblado Central)",
      parroquia: "Cuara",
      poblacion_estimada: 6200,
      center: [9.9500, -69.6540],
      radius: 1400,
      descripcion: "Poblado principal de la Parroquia Cuara, gran polo agrícola de hortalizas y cebolla.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9500, -69.6540, 1400),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "sec-campo-lindo",
      nombre: "Campo Lindo / El Rodeo de Cuara",
      parroquia: "Cuara",
      poblacion_estimada: 2800,
      center: [9.9720, -69.6650],
      radius: 1200,
      descripcion: "Comunidades campesinas y asentamientos agrícolas de la cuenca media de Cuara.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9720, -69.6650, 1200),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "cas-san-rafael-cuara",
      nombre: "Caserío San Rafael de Cuara",
      parroquia: "Cuara",
      poblacion_estimada: 1600,
      center: [9.9650, -69.6450],
      radius: 950,
      descripcion: "Caserío agrícola productor de cebolla, pimentón y tomate con sistemas de goteo.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9650, -69.6450, 950),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "cas-el-chober",
      nombre: "Caserío El Chober",
      parroquia: "Cuara",
      poblacion_estimada: 1350,
      center: [9.9850, -69.6750],
      radius: 900,
      descripcion: "Comunidad rural norte de Cuara, cultivos extensivos y ganadería caprina.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9850, -69.6750, 900),
    },
  },

  // =========================================================================
  // PARROQUIA DIEGO DE LOZADA (CUBIRO Y CASERÍOS)
  // =========================================================================
  {
    type: "Feature",
    properties: {
      id: "sec-cubiro",
      nombre: "Cubiro (Pueblo y Lomas)",
      parroquia: "Diego de Lozada",
      poblacion_estimada: 5100,
      center: [9.8000, -69.5700],
      radius: 2000,
      descripcion: "Parroquia turística de montaña, pueblo colonial fundado en 1572, lomas de Cubiro y clima templado.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.8000, -69.5700, 2000),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "sec-cubiro-bajo",
      nombre: "La Cueva del Viento / Escalona",
      parroquia: "Diego de Lozada",
      poblacion_estimada: 1800,
      center: [9.8350, -69.5850],
      radius: 1300,
      descripcion: "Zona baja de acceso a Cubiro, caseríos agrícolas y senderos ecológicos.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.8350, -69.5850, 1300),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "cas-agua-negra-cubiro",
      nombre: "Caserío Agua Negra de Cubiro",
      parroquia: "Diego de Lozada",
      poblacion_estimada: 1100,
      center: [9.7750, -69.5550],
      radius: 950,
      descripcion: "Caserío montañoso de altura, siembra de fresas, duraznos y hortalizas de clima frío.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.7750, -69.5550, 950),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "cas-el-penoncito",
      nombre: "Caserío El Peñoncito",
      parroquia: "Diego de Lozada",
      poblacion_estimada: 950,
      center: [9.8150, -69.5950],
      radius: 900,
      descripcion: "Pequeña aldea campesina en la ladera occidental de Cubiro.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.8150, -69.5950, 900),
    },
  },

  // =========================================================================
  // PARROQUIA TINTORERO Y SUS CASERÍOS
  // =========================================================================
  {
    type: "Feature",
    properties: {
      id: "sec-tintorero",
      nombre: "Tintorero (Aldea Artesanal)",
      parroquia: "Tintorero",
      poblacion_estimada: 4200,
      center: [10.0050, -69.5850],
      radius: 1300,
      descripcion: "Centro internacional de tejido en telar, hamacas, cerámica y ferias internacionales de artesanía.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(10.0050, -69.5850, 1300),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "sec-la-encrucijada",
      nombre: "La Encrucijada / Tintorero Norte",
      parroquia: "Tintorero",
      poblacion_estimada: 2500,
      center: [10.0250, -69.5950],
      radius: 1100,
      descripcion: "Intersección vial estratégica y comunidades sobre la carretera Lara-Zulia.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(10.0250, -69.5950, 1100),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "cas-los-yavos",
      nombre: "Caserío Los Yavos",
      parroquia: "Tintorero",
      poblacion_estimada: 1450,
      center: [10.0150, -69.5650],
      radius: 1000,
      descripcion: "Caserío semiárido con canteras de arcilla y talleres de artesanía autóctona.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(10.0150, -69.5650, 1000),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "cas-el-porvenir",
      nombre: "Caserío El Porvenir",
      parroquia: "Tintorero",
      poblacion_estimada: 1200,
      center: [9.9900, -69.5900],
      radius: 850,
      descripcion: "Comunidad vecinal entre Tintorero y la autopista hacia Barquisimeto.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9900, -69.5900, 850),
    },
  },

  // =========================================================================
  // PARROQUIA CORONEL MARIANO PERAZA (GUADALUPE Y CASERÍOS)
  // =========================================================================
  {
    type: "Feature",
    properties: {
      id: "sec-guadalupe",
      nombre: "Guadalupe (Capital Artesanal)",
      parroquia: "Coronel Mariano Peraza",
      poblacion_estimada: 3900,
      center: [9.9300, -69.5800],
      radius: 1200,
      descripcion: "Cuna del tallado de madera en taparo y cardón, vitrina cultural del Municipio Jiménez.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9300, -69.5800, 1200),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "sec-paso-real",
      nombre: "Paso Real de Guadalupe",
      parroquia: "Coronel Mariano Peraza",
      poblacion_estimada: 2100,
      center: [9.9150, -69.5650],
      radius: 1100,
      descripcion: "Caserío campesino y alfarero al sur de Guadalupe.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9150, -69.5650, 1100),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "cas-el-calvario-guadalupe",
      nombre: "Caserío El Calvario",
      parroquia: "Coronel Mariano Peraza",
      poblacion_estimada: 1300,
      center: [9.9380, -69.5680],
      radius: 850,
      descripcion: "Comunidad de artesanos talladores y fundos agrícolas de Guadalupe.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9380, -69.5680, 850),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "cas-las-penitas",
      nombre: "Caserío Las Peñitas",
      parroquia: "Coronel Mariano Peraza",
      poblacion_estimada: 1150,
      center: [9.9050, -69.5550],
      radius: 900,
      descripcion: "Caserío del sector este en los límites con el Municipio Iribarren.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.9050, -69.5550, 900),
    },
  },

  // =========================================================================
  // PARROQUIA SAN MIGUEL Y SUS CASERÍOS
  // =========================================================================
  {
    type: "Feature",
    properties: {
      id: "sec-san-miguel",
      nombre: "San Miguel (Pueblo)",
      parroquia: "San Miguel",
      poblacion_estimada: 3400,
      center: [9.7300, -69.5200],
      radius: 1800,
      descripcion: "Parroquia serrana tradicional de Jiménez, zona cafetalera y de agricultura de altura.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.7300, -69.5200, 1800),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "cas-el-salto-san-miguel",
      nombre: "Caserío El Salto",
      parroquia: "San Miguel",
      poblacion_estimada: 980,
      center: [9.7100, -69.5100],
      radius: 1100,
      descripcion: "Caserío cafetalero de montaña con quebradas naturales y siembras bajo sombra.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.7100, -69.5100, 1100),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "cas-la-aguada-san-miguel",
      nombre: "Caserío La Aguada",
      parroquia: "San Miguel",
      poblacion_estimada: 850,
      center: [9.7450, -69.5350],
      radius: 1000,
      descripcion: "Pequeña comunidad de productores de café y hortalizas de montaña.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.7450, -69.5350, 1000),
    },
  },

  // =========================================================================
  // PARROQUIA JOSÉ BERNARDO DORANTE Y SUS CASERÍOS
  // =========================================================================
  {
    type: "Feature",
    properties: {
      id: "sec-el-molino",
      nombre: "El Molino / Cerro Grande",
      parroquia: "José Bernardo Dorante",
      poblacion_estimada: 2900,
      center: [9.8700, -69.6700],
      radius: 1500,
      descripcion: "Zona agrícola de transición hacia el Valle de Morán, sistemas de riego y siembra intensiva.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.8700, -69.6700, 1500),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "cas-el-molino-arriba",
      nombre: "Caserío El Molino Arriba",
      parroquia: "José Bernardo Dorante",
      poblacion_estimada: 1250,
      center: [9.8550, -69.6850],
      radius: 1100,
      descripcion: "Caserío agrícola productor de caña de azúcar, maíz y hortalizas de vega.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.8550, -69.6850, 1100),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "cas-la-manga-dorante",
      nombre: "Caserío La Manga",
      parroquia: "José Bernardo Dorante",
      poblacion_estimada: 1100,
      center: [9.8850, -69.6550],
      radius: 1000,
      descripcion: "Asentamiento campesino ganadero y forrajero en los límites con El Tocuyo.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.8850, -69.6550, 1000),
    },
  },

  // =========================================================================
  // PARROQUIA PARAÍSO DE SAN JOSÉ Y SUS CASERÍOS
  // =========================================================================
  {
    type: "Feature",
    properties: {
      id: "sec-paraiso-san-jose",
      nombre: "Paraíso de San José",
      parroquia: "Paraíso de San José",
      poblacion_estimada: 2300,
      center: [9.7800, -69.6300],
      radius: 1700,
      descripcion: "Comunidad de montaña, paisajes agrícolas y vegetación de transición a la cordillera andina.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.7800, -69.6300, 1700),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "cas-el-silencio",
      nombre: "Caserío El Silencio",
      parroquia: "Paraíso de San José",
      poblacion_estimada: 750,
      center: [9.7600, -69.6400],
      radius: 1000,
      descripcion: "Caserío de altura con pequeñas parcelas de café, aguacate y cambur.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.7600, -69.6400, 1000),
    },
  },
  {
    type: "Feature",
    properties: {
      id: "cas-las-palmas",
      nombre: "Caserío Las Palmas",
      parroquia: "Paraíso de San José",
      poblacion_estimada: 820,
      center: [9.7950, -69.6200],
      radius: 950,
      descripcion: "Comunidad agrícola serrana en la cuenca alta del río Tocuyo.",
    },
    geometry: {
      type: "Polygon",
      coordinates: createCirclePolygon(9.7950, -69.6200, 950),
    },
  },
];

/**
 * Calcula la distancia en metros entre dos coordenadas (Fórmula de Haversine).
 */
export function calculateDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000; // Radio de la tierra en metros
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Encuentra el sector o caserío correspondiente a una coordenada GPS considerando radios circulares.
 */
export function findSectorByCoords(lat: number, lng: number): SectorGeoJSON | null {
  let closestSector: SectorGeoJSON | null = null;
  let minDistance = Infinity;

  for (const sector of QUIBOR_SECTORS) {
    const [cLat, cLng] = sector.properties.center;
    const distance = calculateDistanceMeters(lat, lng, cLat, cLng);

    // Si el punto cae dentro del radio del sector circular
    if (distance <= sector.properties.radius) {
      return sector;
    }

    if (distance < minDistance) {
      minDistance = distance;
      closestSector = sector;
    }
  }

  // Si está dentro de la comarca de Jiménez (hasta 7km de la geocerca más cercana)
  if (minDistance < 7000 && closestSector) {
    return closestSector;
  }

  return null;
}
