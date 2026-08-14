-- =========================================================================
-- Semillas de Todas las Localidades del Municipio Jiménez (Lara, Venezuela)
-- =========================================================================

INSERT INTO sectores_quibor (slug, nombre, poblacion_estimada, descripcion, geometria) VALUES
-- Juan Bautista Rodríguez (Quíbor Urbano)
(
  'sec-centro',
  'Quíbor Centro (Casco Colonial)',
  14500,
  'Zona colonial, comercial y administrativa. Plaza Bolívar e Iglesia Altagracia.',
  ST_Buffer(ST_SetSRID(ST_Point(-69.6201, 9.9286), 4326)::geography, 950)::geometry
),
(
  'sec-la-ceiba',
  'La Ceiba I (Norte)',
  5200,
  'Sector residencial norte, Av. 16, Escuela La Ceiba y ambulatorio asistencial.',
  ST_Buffer(ST_SetSRID(ST_Point(-69.6230, 9.9410), 4326)::geography, 700)::geometry
),
(
  'sec-la-ceiba-2',
  'La Ceiba II (Av. Principal / Sur)',
  4800,
  'Eje comercial y residencial de La Ceiba, acceso norte desde la autopista.',
  ST_Buffer(ST_SetSRID(ST_Point(-69.6225, 9.9350), 4326)::geography, 650)::geometry
),
(
  'sec-san-jose',
  'San José',
  6800,
  'Sector este de Quíbor, comunidad histórica y conexión con carretera Barquisimeto.',
  ST_Buffer(ST_SetSRID(ST_Point(-69.6070, 9.9270), 4326)::geography, 800)::geometry
),
(
  'sec-la-ermita',
  'La Ermita',
  5400,
  'Sector tradicional sur de Quíbor, Capilla de La Ermita y zonas residenciales.',
  ST_Buffer(ST_SetSRID(ST_Point(-69.6210, 9.9175), 4326)::geography, 750)::geometry
),
(
  'sec-el-trabuco',
  'El Trabuco',
  4300,
  'Sector oeste con actividades comerciales mixtas y talleres artesanales.',
  ST_Buffer(ST_SetSRID(ST_Point(-69.6340, 9.9265), 4326)::geography, 700)::geometry
),
(
  'sec-primero-mayo',
  'Primero de Mayo / Barrio Bolívar',
  7100,
  'Comunidades del sur de Quíbor, alta organización vecinal y comercio local.',
  ST_Buffer(ST_SetSRID(ST_Point(-69.6170, 9.9070), 4326)::geography, 800)::geometry
),
(
  'sec-playa-bonita',
  'Playa Bonita / El Hato',
  3800,
  'Sector suroeste de Quíbor con actividad residencial y pequeños fundos.',
  ST_Buffer(ST_SetSRID(ST_Point(-69.6320, 9.9120), 4326)::geography, 750)::geometry
),
(
  'sec-tierra-de-loza',
  'Tierra de Loza',
  3200,
  'Sector noreste con reconocida tradición en cerámica y artesanía de barro.',
  ST_Buffer(ST_SetSRID(ST_Point(-69.6090, 9.9380), 4326)::geography, 650)::geometry
),
(
  'sec-las-colinas',
  'Las Colinas / San Rafael',
  4600,
  'Zona residencial norte en elevación natural sobre el valle de Quíbor.',
  ST_Buffer(ST_SetSRID(ST_Point(-69.6140, 9.9440), 4326)::geography, 750)::geometry
),
(
  'sec-santa-eduvigis',
  'Santa Eduvigis / El Molino',
  3900,
  'Sector residencial y agro-comercial al este del casco urbano.',
  ST_Buffer(ST_SetSRID(ST_Point(-69.6030, 9.9190), 4326)::geography, 700)::geometry
),

-- Parroquia Cuara
(
  'sec-cuara',
  'Cuara (Poblado Central)',
  6200,
  'Poblado principal de la Parroquia Cuara, gran polo agrícola del Valle de Quíbor.',
  ST_Buffer(ST_SetSRID(ST_Point(-69.6540, 9.9500), 4326)::geography, 1400)::geometry
),
(
  'sec-campo-lindo',
  'Campo Lindo / El Rodeo de Cuara',
  2800,
  'Comunidades campesinas y asentamientos agrícolas de la cuenca media de Cuara.',
  ST_Buffer(ST_SetSRID(ST_Point(-69.6650, 9.9720), 4326)::geography, 1200)::geometry
),

-- Parroquia Diego de Lozada (Cubiro)
(
  'sec-cubiro',
  'Cubiro (Pueblo y Lomas)',
  5100,
  'Parroquia turística de montaña, pueblo colonial, lomas de Cubiro y clima templado.',
  ST_Buffer(ST_SetSRID(ST_Point(-69.5700, 9.8000), 4326)::geography, 2000)::geometry
),
(
  'sec-cubiro-bajo',
  'La Cueva del Viento / Escalona',
  1800,
  'Zona baja de acceso a Cubiro, caseríos agrícolas y senderos ecológicos.',
  ST_Buffer(ST_SetSRID(ST_Point(-69.5850, 9.8350), 4326)::geography, 1300)::geometry
),

-- Parroquia Tintorero
(
  'sec-tintorero',
  'Tintorero (Aldea Artesanal)',
  4200,
  'Centro internacional de tejido en telar, hamacas y ferias artesanales.',
  ST_Buffer(ST_SetSRID(ST_Point(-69.5850, 10.0050), 4326)::geography, 1300)::geometry
),
(
  'sec-la-encrucijada',
  'La Encrucijada / Tintorero Norte',
  2500,
  'Intersección vial estratégica y comunidades sobre la carretera Lara-Zulia.',
  ST_Buffer(ST_SetSRID(ST_Point(-69.5950, 10.0250), 4326)::geography, 1100)::geometry
),

-- Parroquia Coronel Mariano Peraza (Guadalupe)
(
  'sec-guadalupe',
  'Guadalupe (Capital Artesanal)',
  3900,
  'Cuna del tallado de madera en taparo y cardón, vitrina cultural de Jiménez.',
  ST_Buffer(ST_SetSRID(ST_Point(-69.5800, 9.9300), 4326)::geography, 1200)::geometry
),
(
  'sec-paso-real',
  'Paso Real de Guadalupe',
  2100,
  'Caserío campesino y alfarero al sur de Guadalupe.',
  ST_Buffer(ST_SetSRID(ST_Point(-69.5650, 9.9150), 4326)::geography, 1100)::geometry
),

-- Parroquia San Miguel
(
  'sec-san-miguel',
  'San Miguel (Pueblo)',
  3400,
  'Parroquia serrana tradicional de Jiménez, zona cafetalera y de altura.',
  ST_Buffer(ST_SetSRID(ST_Point(-69.5200, 9.7300), 4326)::geography, 1800)::geometry
),

-- Parroquia José Bernardo Dorante
(
  'sec-el-molino',
  'El Molino / Cerro Grande',
  2900,
  'Zona agrícola de transición hacia el Valle de Morán con sistemas de riego.',
  ST_Buffer(ST_SetSRID(ST_Point(-69.6700, 9.8700), 4326)::geography, 1500)::geometry
),

-- Parroquia Paraíso de San José
(
  'sec-paraiso-san-jose',
  'Paraíso de San José',
  2300,
  'Comunidad de montaña, paisajes agrícolas y vegetación de transición andina.',
  ST_Buffer(ST_SetSRID(ST_Point(-69.6300, 9.7800), 4326)::geography, 1700)::geometry
);
