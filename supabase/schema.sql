-- =========================================================================
-- Arquitectura de Base de Datos: PWA Monitoreo y Predicción Eléctrica Quíbor
-- PostgreSQL + PostGIS (Supabase)
-- =========================================================================

-- 1. Habilitar extensión PostGIS
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Sectores geográficos del Municipio Jiménez (Quíbor)
CREATE TABLE IF NOT EXISTS sectores_quibor (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE,
  nombre TEXT NOT NULL,
  geometria GEOMETRY(POLYGON, 4326) NOT NULL,
  poblacion_estimada INT DEFAULT 5000,
  descripcion TEXT,
  creado_en TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_sectores_geom ON sectores_quibor USING GIST (geometria);

-- 3. Reportes comunitarios
CREATE TABLE IF NOT EXISTS reportes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sector_id UUID REFERENCES sectores_quibor(id) ON DELETE SET NULL,
  ubicacion GEOMETRY(POINT, 4326) NOT NULL,
  tipo TEXT CHECK (tipo IN ('corte_inicio', 'corte_fin', 'parpadeo')) NOT NULL,
  descripcion TEXT,
  device_hash TEXT NOT NULL, -- huella anónima del dispositivo
  telegram_chat_id BIGINT,   -- ID de chat si el reporte vino de Telegram
  telefono_contacto TEXT,   -- Teléfono voluntario compartido por el usuario
  fuente TEXT CHECK (fuente IN ('pwa_web', 'telegram_bot')) DEFAULT 'pwa_web',
  creado_en TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_reportes_sector_tiempo ON reportes (sector_id, creado_en DESC);
CREATE INDEX IF NOT EXISTS idx_reportes_device_tiempo ON reportes (device_hash, creado_en DESC);

-- 4. Historial consolidado de cortes confirmados (Entrenamiento / Motor Estadístico)
CREATE TABLE IF NOT EXISTS cortes_historicos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sector_id UUID REFERENCES sectores_quibor(id) ON DELETE CASCADE,
  fecha DATE NOT NULL,
  dia_semana SMALLINT NOT NULL CHECK (dia_semana BETWEEN 0 AND 6), -- 0=domingo .. 6=sábado
  hora_inicio TIME NOT NULL,
  hora_fin TIME,
  duracion_minutos INT,
  fuente TEXT CHECK (fuente IN ('consenso_reportes', 'manual', 'ia_ajustada')) NOT NULL DEFAULT 'consenso_reportes',
  creado_en TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_historicos_sector_dia ON cortes_historicos (sector_id, dia_semana);

-- 5. Predicciones activas (Consumo de Mapa y Notificaciones)
CREATE TABLE IF NOT EXISTS predicciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sector_id UUID REFERENCES sectores_quibor(id) ON DELETE CASCADE,
  generado_en TIMESTAMPTZ DEFAULT now(),
  horizonte_horas SMALLINT DEFAULT 3,
  probabilidad_estadistica NUMERIC(4,3) NOT NULL, -- 0.000 a 1.000, capa 1
  probabilidad_ajustada_ia NUMERIC(4,3),           -- capa 2, si disponible
  probabilidad_final NUMERIC(4,3) NOT NULL,        -- valor final clamp ±0.15
  ventana_inicio_estimada TIMESTAMPTZ,
  ventana_fin_estimada TIMESTAMPTZ,
  metodo TEXT CHECK (metodo IN ('solo_estadistico', 'hibrido_ia')) NOT NULL,
  justificacion TEXT,                              -- resumen explicativo
  bloques_horarios JSONB DEFAULT '[]'::jsonb       -- detalle hora por hora
);
CREATE INDEX IF NOT EXISTS idx_predicciones_sector_activo ON predicciones (sector_id, generado_en DESC);

-- 6. Suscripciones Web Push (VAPID)
CREATE TABLE IF NOT EXISTS suscripciones_push (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sector_id UUID REFERENCES sectores_quibor(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL UNIQUE,
  auth_key TEXT NOT NULL,
  p256dh_key TEXT NOT NULL,
  creado_en TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_push_sector ON suscripciones_push (sector_id);

-- 7. Suscripciones Telegram Bot
CREATE TABLE IF NOT EXISTS suscripciones_telegram (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id BIGINT NOT NULL,
  sector_id UUID REFERENCES sectores_quibor(id) ON DELETE CASCADE,
  username TEXT,
  first_name TEXT,
  phone_number TEXT,
  activo BOOLEAN DEFAULT true,
  creado_en TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT uq_telegram_chat_sector UNIQUE (chat_id, sector_id)
);
CREATE INDEX IF NOT EXISTS idx_telegram_chat ON suscripciones_telegram (chat_id);
CREATE INDEX IF NOT EXISTS idx_telegram_sector ON suscripciones_telegram (sector_id);

-- 8. Función de cruce geoespacial automático para nuevos reportes
CREATE OR REPLACE FUNCTION asignar_sector_a_reporte()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.sector_id IS NULL AND NEW.ubicacion IS NOT NULL THEN
    SELECT id INTO NEW.sector_id
    FROM sectores_quibor
    WHERE ST_Contains(geometria, NEW.ubicacion)
    LIMIT 1;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_asignar_sector_reporte
BEFORE INSERT ON reportes
FOR EACH ROW
EXECUTE FUNCTION asignar_sector_a_reporte();

-- 9. Row Level Security (RLS)
ALTER TABLE reportes ENABLE ROW LEVEL SECURITY;
ALTER TABLE suscripciones_push ENABLE ROW LEVEL SECURITY;
ALTER TABLE suscripciones_telegram ENABLE ROW LEVEL SECURITY;
ALTER TABLE predicciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE sectores_quibor ENABLE ROW LEVEL SECURITY;

-- Políticas de lectura pública
CREATE POLICY "Lectura pública de sectores" ON sectores_quibor FOR SELECT USING (true);
CREATE POLICY "Lectura pública de predicciones" ON predicciones FOR SELECT USING (true);

-- Inserción anónima para reportes y suscripciones
CREATE POLICY "Permitir inserción de reportes" ON reportes FOR INSERT WITH CHECK (true);
CREATE POLICY "Permitir suscripción push" ON suscripciones_push FOR INSERT WITH CHECK (true);
CREATE POLICY "Permitir desuscripción push" ON suscripciones_push FOR DELETE USING (true);
CREATE POLICY "Permitir suscripción telegram" ON suscripciones_telegram FOR ALL USING (true);
