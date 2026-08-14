/**
 * ============================================================================
 * MOTOR DE PREDICCIÓN DETERMINISTA (CAPA 1) — SISTEMA MADURO CTM v2.0
 * ============================================================================
 * @module statistical-engine
 * @description
 * Este módulo contiene el algoritmo matemático determinista que calcula la
 * probabilidad base de interrupción eléctrica para los sectores del Municipio
 * Jiménez (Quíbor, Lara).
 *
 * PRINCIPIOS DE AUDITORÍA:
 * 1. 100% Determinista: Sin dependencias de red, llamadas asíncronas ni efectos secundarios.
 * 2. Reproducibilidad garantizada: Ante el mismo conjunto de datos, la salida es idéntica.
 * 3. Fronteras matemáticas estrictas: Los resultados siempre están confinados entre [0.0, 1.0].
 * ============================================================================
 */

import { SectorStats, HourlyBlock, RiskLevel } from "../types";

/**
 * Ponderaciones estadísticas maestras (Suma = 1.0)
 * - HISTORICO (35%): Probabilidad acumulada en la franja horaria / día de la semana.
 * - TENDENCIA (30%): EWMA de cortes en los últimos 14 días (mayor peso al pasado reciente).
 * - PROPIA (20%): Densidad de reportes ciudadanos recientes en el sector.
 * - VECINOS (15%): Señal de alerta por fallas en circuitos/subestaciones adyacentes.
 */
export const WEIGHTS = {
  HISTORICO: 0.35,
  TENDENCIA: 0.30,
  VECINOS: 0.15,
  PROPIA: 0.20,
};

/**
 * Calcula la probabilidad determinística base de interrupción eléctrica.
 *
 * @function calcularProbabilidadBase
 * @param {SectorStats} s - Métricas estadísticas normalizadas (0.0 a 1.0) del sector.
 * @returns {number} Probabilidad calculada redondeada a 3 decimales en el rango [0.0, 1.0].
 *
 * @example
 * const prob = calcularProbabilidadBase({
 *   probabilidadHistorica: 0.8,
 *   tendenciaReciente: 0.7,
 *   senalVecinos: 0.4,
 *   senalPropia: 0.9,
 * }); // Retorna ~0.730
 */
export function calcularProbabilidadBase(s: SectorStats): number {
  const score =
    s.probabilidadHistorica * WEIGHTS.HISTORICO +
    s.tendenciaReciente * WEIGHTS.TENDENCIA +
    s.senalVecinos * WEIGHTS.VECINOS +
    s.senalPropia * WEIGHTS.PROPIA;

  return Number(Math.min(1, Math.max(0, score)).toFixed(3));
}

/**
 * Calcula la Media Móvil Ponderada Exponencial (EWMA) sobre un histórico diario ordenado.
 * Permite que los cortes ocurridos hace 1-3 días pesen significativamente más que los de hace 14 días.
 *
 * @function calcularEWMA
 * @param {Array<{ ocurrio: boolean }>} diasOrdenados - Lista de días donde el índice 0 es el día más reciente.
 * @param {number} [alpha=0.25] - Factor de suavizado exponencial (0 < alpha <= 1).
 * @returns {number} Valor EWMA normalizado entre [0.0, 1.0].
 */
export function calcularEWMA(diasOrdenados: { ocurrio: boolean }[], alpha = 0.25): number {
  if (!diasOrdenados || diasOrdenados.length === 0) return 0.15; // Valor base por defecto seguro

  let ewma = diasOrdenados[0].ocurrio ? 1 : 0;
  for (let i = 1; i < diasOrdenados.length; i++) {
    const valor = diasOrdenados[i].ocurrio ? 1 : 0;
    ewma = alpha * valor + (1 - alpha) * ewma;
  }
  return Number(Math.min(1, Math.max(0, ewma)).toFixed(3));
}

/**
 * Genera la curva de proyección horaria para el horizonte de 3 horas.
 * Aplica modificadores contextuales según los patrones de demanda típicos del estado Lara:
 * - 18:00 a 22:00: Pico nocturno de alta demanda (factor 1.25).
 * - 13:00 a 16:00: Pico de calor y bombeo en el Valle Agrícola (factor 1.15).
 * - 01:00 a 06:00: Madrugada de baja demanda (factor 0.60).
 *
 * @function generarBloquesHorarios
 * @param {number} baseProb - Probabilidad base calculada.
 * @param {Date} [baseHour=new Date()] - Hora inicial de la predicción.
 * @returns {HourlyBlock[]} Lista de 3 bloques horarios proyectados con etiquetas formateadas.
 */
export function generarBloquesHorarios(
  baseProb: number,
  baseHour: Date = new Date()
): HourlyBlock[] {
  const bloques: HourlyBlock[] = [];

  for (let h = 0; h < 3; h++) {
    const targetDate = new Date(baseHour.getTime() + h * 60 * 60 * 1000);
    const hourNumber = targetDate.getHours();
    const horaLabel = `${hourNumber.toString().padStart(2, "0")}:00`;

    let hourModifier = 1.0;
    if (hourNumber >= 18 && hourNumber <= 22) {
      hourModifier = 1.25; // Pico nocturno
    } else if (hourNumber >= 13 && hourNumber <= 16) {
      hourModifier = 1.15; // Pico vespertino
    } else if (hourNumber >= 1 && hourNumber <= 6) {
      hourModifier = 0.60; // Madrugada
    }

    const calculatedProb = Math.min(0.99, Math.max(0.05, baseProb * hourModifier * (1 + h * 0.05)));

    bloques.push({
      hora: targetDate.toISOString(),
      horaLabel,
      probabilidad: Number(calculatedProb.toFixed(3)),
    });
  }

  return bloques;
}

/**
 * Clasifica el nivel de riesgo de corte y asigna la paleta de colores del sistema de visualización.
 *
 * Reglas de decisión:
 * 1. 'critical' (Rojo #ef4444): >= 5 reportes ciudadanos simultáneos confirmando corte.
 * 2. 'high' (Naranja #f97316): Probabilidad >= 0.75 (dispara alertas Web Push / Telegram).
 * 3. 'moderate' (Amarillo #eab308): 0.40 <= Probabilidad < 0.75 (alerta temprana).
 * 4. 'stable' (Verde #22c55e): Probabilidad < 0.40 (suministro normal).
 *
 * @function determinarNivelRiesgo
 * @param {number} probabilidad - Probabilidad final calculada [0.0 - 1.0].
 * @param {number} reportesActivosTotal - Conteo de reportes recibidos en los últimos 30-60 min.
 * @returns {{ nivel: RiskLevel, colorHex: string, colorRgba: string, label: string }}
 */
export function determinarNivelRiesgo(
  probabilidad: number,
  reportesActivosTotal: number
): { nivel: RiskLevel; colorHex: string; colorRgba: string; label: string } {
  if (reportesActivosTotal >= 5) {
    return {
      nivel: "critical",
      colorHex: "#ef4444",
      colorRgba: "rgba(239, 68, 68, 0.65)",
      label: "Corte Confirmado en Sector",
    };
  }

  if (probabilidad >= 0.75) {
    return {
      nivel: "high",
      colorHex: "#f97316",
      colorRgba: "rgba(249, 115, 22, 0.55)",
      label: "Riesgo Alto de Interrupción (≤3h)",
    };
  }

  if (probabilidad >= 0.40) {
    return {
      nivel: "moderate",
      colorHex: "#eab308",
      colorRgba: "rgba(234, 179, 8, 0.45)",
      label: "Riesgo Moderado / Alerta de Inestabilidad",
    };
  }

  return {
    nivel: "stable",
    colorHex: "#22c55e",
    colorRgba: "rgba(34, 197, 94, 0.35)",
    label: "Servicio Estable",
  };
}
