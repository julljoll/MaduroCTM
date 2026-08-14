import { QUIBOR_SECTORS } from "../data/quibor-sectors";
import { PredictionResult, ReportPayload, PushSubscriptionRecord } from "../types";
import { calcularProbabilidadBase, calcularEWMA, generarBloquesHorarios, determinarNivelRiesgo } from "../prediction/statistical-engine";
import { ajustarPrediccionConIA } from "../prediction/ai-reasoning-engine";

// Almacén en memoria para ejecuciones locales
let mockReports: Array<ReportPayload & { id: string; sector_id: string; creado_en: string }> = [
  {
    id: "rep-1",
    sector_id: "sec-la-ceiba",
    lat: 9.940,
    lng: -69.625,
    tipo: "parpadeo",
    descripcion: "Bajón fuerte de voltaje hace 10 min",
    device_hash: "mock-hash-1",
    creado_en: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
  },
  {
    id: "rep-2",
    sector_id: "sec-la-ceiba",
    lat: 9.938,
    lng: -69.620,
    tipo: "parpadeo",
    descripcion: "Luz titilando en la calle principal",
    device_hash: "mock-hash-2",
    creado_en: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
  },
  {
    id: "rep-3",
    sector_id: "sec-centro",
    lat: 9.928,
    lng: -69.620,
    tipo: "corte_inicio",
    descripcion: "Corte total en la Plaza Bolívar",
    device_hash: "mock-hash-3",
    creado_en: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
  },
];

let mockPushSubscriptions: PushSubscriptionRecord[] = [];
let mockRateLimitMap: Map<string, number> = new Map(); // device_hash -> timestamp ms

export const MockDB = {
  getSectors() {
    return QUIBOR_SECTORS;
  },

  getRecentReports(sectorId?: string, minutes = 60) {
    const threshold = Date.now() - minutes * 60 * 1000;
    return mockReports.filter((r) => {
      const isRecent = new Date(r.creado_en).getTime() >= threshold;
      return sectorId ? isRecent && r.sector_id === sectorId : isRecent;
    });
  },

  checkRateLimit(deviceHash: string): boolean {
    const lastReportTime = mockRateLimitMap.get(deviceHash);
    const tenMinutes = 10 * 60 * 1000;
    if (lastReportTime && Date.now() - lastReportTime < tenMinutes) {
      return false; // Bloqueado por rate limit
    }
    mockRateLimitMap.set(deviceHash, Date.now());
    return true;
  },

  addReport(payload: ReportPayload & { sector_id: string }) {
    const newReport = {
      id: `rep-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ...payload,
      creado_en: new Date().toISOString(),
    };
    mockReports.unshift(newReport);
    return newReport;
  },

  addPushSubscription(sub: Omit<PushSubscriptionRecord, "id" | "creado_en">) {
    const existing = mockPushSubscriptions.find((s) => s.endpoint === sub.endpoint);
    if (existing) {
      existing.sector_id = sub.sector_id;
      return existing;
    }
    const newSub: PushSubscriptionRecord = {
      id: `sub-${Date.now()}`,
      ...sub,
      creado_en: new Date().toISOString(),
    };
    mockPushSubscriptions.push(newSub);
    return newSub;
  },

  removePushSubscription(endpoint: string) {
    mockPushSubscriptions = mockPushSubscriptions.filter((s) => s.endpoint !== endpoint);
    return true;
  },

  getSubscriptionsForSector(sectorId: string) {
    return mockPushSubscriptions.filter((s) => s.sector_id === sectorId);
  },

  async computeSectorPrediction(sectorId: string): Promise<PredictionResult> {
    const sector = QUIBOR_SECTORS.find((s) => s.properties.id === sectorId) || QUIBOR_SECTORS[0];
    const recentReports = this.getRecentReports(sectorId, 60);
    const allRecentReports = this.getRecentReports(undefined, 60);
    const neighborReports = allRecentReports.filter((r) => r.sector_id !== sectorId);

    // Métricas simuladas realistas para Quíbor
    const ownSignal = Math.min(1, recentReports.length * 0.25);
    const neighborSignal = Math.min(1, neighborReports.length * 0.12);

    // Simulación de histórico según sector
    const historicalProb = sector.properties.id === "sec-centro" ? 0.45 :
      sector.properties.id === "sec-la-ceiba" ? 0.65 :
      sector.properties.id === "sec-la-ceiba-2" ? 0.60 :
      sector.properties.id === "sec-cubiro" ? 0.35 : 0.40;

    const recentTrend = calcularEWMA([
      { ocurrio: true }, { ocurrio: false }, { ocurrio: true }, { ocurrio: true },
      { ocurrio: false }, { ocurrio: false }, { ocurrio: true }
    ], 0.25);

    // Capa 1: Motor Estadístico Determinista
    const probEstadistica = calcularProbabilidadBase({
      probabilidadHistorica: historicalProb,
      tendenciaReciente: recentTrend,
      senalVecinos: neighborSignal,
      senalPropia: ownSignal,
    });

    const now = new Date();
    const blocks = generarBloquesHorarios(probEstadistica, now);
    const highestBlock = blocks.reduce((max, b) => (b.probabilidad > max.probabilidad ? b : max));

    // Capa 2: Motor de Razonamiento IA
    const aiAdjustment = await ajustarPrediccionConIA({
      nombreSector: sector.properties.nombre,
      probabilidadEstadistica: probEstadistica,
      horaInicio: highestBlock.horaLabel,
      horaFin: `${(parseInt(highestBlock.horaLabel) + 2) % 24}:00`,
      tendenciaTexto: recentTrend > 0.5 ? "Incremento de cortes en los últimos 7 días" : "Patrón estándar",
      reportesPropios: recentReports.length,
      reportesVecinos: neighborReports.length,
      diaSemana: ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"][now.getDay()],
      fecha: now.toLocaleDateString("es-VE"),
    });

    const finalProb = aiAdjustment.probabilidadFinal;
    const activeOutageReports = recentReports.filter((r) => r.tipo === "corte_inicio").length;
    const riskInfo = determinarNivelRiesgo(finalProb, activeOutageReports);

    const startTime = new Date(now.getTime() + 1 * 60 * 60 * 1000);
    const endTime = new Date(now.getTime() + 3 * 60 * 60 * 1000);

    return {
      id: `pred-${sector.properties.id}-${Date.now()}`,
      sectorId: sector.properties.id,
      sectorNombre: sector.properties.nombre,
      generadoEn: now.toISOString(),
      horizonteHoras: 3,
      probabilidadEstadistica: probEstadistica,
      probabilidadAjustadaIA: aiAdjustment.metodo === 'hibrido_ia' ? aiAdjustment.probabilidadFinal : undefined,
      probabilidadFinal: finalProb,
      nivelRiesgo: riskInfo.nivel,
      colorHex: riskInfo.colorHex,
      colorRgba: riskInfo.colorRgba,
      bloquesHorarios: blocks,
      ventanaInicioEstimada: startTime.toISOString(),
      ventanaFinEstimada: endTime.toISOString(),
      metodo: aiAdjustment.metodo,
      justificacion: aiAdjustment.justificacion,
      confianzaModelo: 'media',
      diasHistorialDisponibles: 18,
      reportesRecientesTotal: recentReports.length,
    };
  },

  async getAllPredictions(): Promise<PredictionResult[]> {
    const results = await Promise.all(
      QUIBOR_SECTORS.map((s) => this.computeSectorPrediction(s.properties.id))
    );
    return results;
  },
};
