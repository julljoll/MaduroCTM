export type ReportType = 'corte_inicio' | 'corte_fin' | 'parpadeo';

export type RiskLevel = 'critical' | 'high' | 'moderate' | 'stable';

export type PredictionMethod = 'solo_estadistico' | 'hibrido_ia';

export interface SectorGeoJSON {
  type: "Feature";
  properties: {
    id: string;
    nombre: string;
    parroquia?: string;
    poblacion_estimada: number;
    descripcion?: string;
    center: [number, number]; // [lat, lng]
    radius: number; // Radio en metros para visualización circular
  };
  geometry: {
    type: "Polygon";
    coordinates: number[][][]; // [lng, lat][]
  };
}

export interface SectorStats {
  probabilidadHistorica: number;   // Frecuencia histórica en esa franja horaria/día (0-1)
  tendenciaReciente: number;       // EWMA de los últimos 14 días (0-1)
  senalVecinos: number;            // Actividad de reportes en sectores adyacentes (0-1)
  senalPropia: number;             // Reportes recientes en el sector mismo (0-1)
}

export interface HourlyBlock {
  hora: string; // ISO String o Formato HH:mm
  horaLabel: string; // e.g. "18:00"
  probabilidad: number; // 0 a 1
}

export interface PredictionResult {
  id: string;
  sectorId: string;
  sectorNombre: string;
  generadoEn: string;
  horizonteHoras: number;
  probabilidadEstadistica: number;
  probabilidadAjustadaIA?: number;
  probabilidadFinal: number;
  nivelRiesgo: RiskLevel;
  colorHex: string;
  colorRgba: string;
  bloquesHorarios: HourlyBlock[];
  ventanaInicioEstimada?: string;
  ventanaFinEstimada?: string;
  metodo: PredictionMethod;
  justificacion?: string;
  confianzaModelo: 'alta' | 'media' | 'insuficiente';
  diasHistorialDisponibles: number;
  reportesRecientesTotal: number;
}

export interface ReportPayload {
  sector_id?: string;
  lat: number;
  lng: number;
  tipo: ReportType;
  descripcion?: string;
  device_hash: string;
  maps_url?: string;
  metodo_ubicacion?: 'gps_auto' | 'maps_url' | 'manual';
  telegram_chat_id?: number | string;
  telefono_contacto?: string;
  fuente_reporte?: 'pwa_web' | 'telegram_bot';
}

export interface PushSubscriptionRecord {
  id: string;
  sector_id: string;
  endpoint: string;
  auth_key: string;
  p256dh_key: string;
  creado_en: string;
}

export interface TelegramSubscriptionRecord {
  id: string;
  chat_id: number | string;
  username?: string;
  first_name?: string;
  phone_number?: string;
  sector_id: string;
  activo: boolean;
  creado_en: string;
}

export interface TelegramInlineKeyboardButton {
  text: string;
  callback_data?: string;
  url?: string;
}

export interface TelegramInlineKeyboardMarkup {
  inline_keyboard: TelegramInlineKeyboardButton[][];
}

export interface TelegramReplyKeyboardMarkup {
  keyboard: { text: string; request_contact?: boolean; request_location?: boolean }[][];
  resize_keyboard?: boolean;
  one_time_keyboard?: boolean;
}

export interface TelegramSendMessageOptions {
  parse_mode?: 'Markdown' | 'HTML' | 'MarkdownV2';
  reply_markup?: TelegramInlineKeyboardMarkup | TelegramReplyKeyboardMarkup | { remove_keyboard: boolean };
}

export interface TelegramUpdate {
  update_id: number;
  message?: {
    message_id: number;
    from?: {
      id: number;
      is_bot: boolean;
      first_name: string;
      last_name?: string;
      username?: string;
    };
    chat: {
      id: number | string;
      first_name?: string;
      username?: string;
      type: string;
      title?: string;
    };
    date: number;
    text?: string;
    location?: {
      latitude: number;
      longitude: number;
    };
    contact?: {
      phone_number: string;
      first_name: string;
      last_name?: string;
      user_id?: number;
    };
  };
  callback_query?: {
    id: string;
    from: {
      id: number;
      first_name: string;
      username?: string;
    };
    message?: {
      message_id: number;
      chat: {
        id: number | string;
      };
    };
    data?: string;
  };
}
