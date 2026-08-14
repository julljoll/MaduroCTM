import { SectorStats, HourlyBlock, RiskLevel } from "../types";

export const WEIGHTS = {
  HISTORICO: 0.35,
  TENDENCIA: 0.30,
  VECINOS: 0.15,
  PROPIA: 0.20,
};

/**
 * Capa 1: Cálculo de probabilidad determinística base
 * No realiza llamadas de red ni a modelos de IA. Auditable y reproducible.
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
 * EWMA: Exponential Weighted Moving Average para ponderar los últimos 14 días.
 * Los días recientes pesan significativamente más que los antiguos.
 */
export function calcularEWMA(diasOrdenados: { ocurrio: boolean }[], alpha = 0.25): number {
  if (!diasOrdenados || diasOrdenados.length === 0) return 0.15; // Valor base por defecto

  let ewma = diasOrdenados[0].ocurrio ? 1 : 0;
  for (let i = 1; i < diasOrdenados.length; i++) {
    const valor = diasOrdenados[i].ocurrio ? 1 : 0;
    ewma = alpha * valor + (1 - alpha) * ewma;
  }
  return Number(Math.min(1, Math.max(0, ewma)).toFixed(3));
}

/**
 * Genera la proyección horaria para el horizonte de 3 horas.
 */
export function generarBloquesHorarios(
  baseProb: number,
  baseHour: Date = new Date()
): HourlyBlock[] {
  const bloques: HourlyBlock[] = [];
  const currentHour = baseHour.getHours();

  for (let h = 0; h < 3; h++) {
    const targetDate = new Date(baseHour.getTime() + h * 60 * 60 * 1000);
    const hourNumber = targetDate.getHours();
    const horaLabel = `${hourNumber.toString().padStart(2, '0')}:00`;

    // Variación horaria típica según picos de demanda eléctrica vespertina en Lara (18:00 - 22:00)
    let hourModifier = 1.0;
    if (hourNumber >= 18 && hourNumber <= 22) {
      hourModifier = 1.25; // Pico nocturno habitual
    } else if (hourNumber >= 13 && hourNumber <= 16) {
      hourModifier = 1.15; // Pico de calor / bombeo agrícola mediodía
    } else if (hourNumber >= 1 && hourNumber <= 6) {
      hourModifier = 0.60; // Madrugada
    }

    const calculatedProb = Math.min(0.99, Math.max(0.05, baseProb * hourModifier * (1 + (h * 0.05))));

    bloques.push({
      hora: targetDate.toISOString(),
      horaLabel,
      probabilidad: Number(calculatedProb.toFixed(3)),
    });
  }

  return bloques;
}

/**
 * Determina el nivel de riesgo y los colores RGBA según la especificación técnica v2.0
 */
export function determinarNivelRiesgo(
  probabilidad: number,
  reportesActivosTotal: number
): { nivel: RiskLevel; colorHex: string; colorRgba: string; label: string } {
  // Corte confirmado: ≥ 5 reportes activos simultáneos
  if (reportesActivosTotal >= 5) {
    return {
      nivel: 'critical',
      colorHex: '#ef4444',
      colorRgba: 'rgba(239, 68, 68, 0.65)',
      label: 'Corte Confirmado en Sector',
    };
  }

  // Riesgo alto (≤ 3h): probabilidad ≥ 0.75
  if (probabilidad >= 0.75) {
    return {
      nivel: 'high',
      colorHex: '#f97316',
      colorRgba: 'rgba(249, 115, 22, 0.55)',
      label: 'Riesgo Alto de Interrupción (≤3h)',
    };
  }

  // Riesgo moderado: 0.40 ≤ probabilidad < 0.75
  if (probabilidad >= 0.40) {
    return {
      nivel: 'moderate',
      colorHex: '#eab308',
      colorRgba: 'rgba(234, 179, 8, 0.45)',
      label: 'Riesgo Moderado / Alerta de Inestabilidad',
    };
  }

  // Estable: probabilidad < 0.40
  return {
    nivel: 'stable',
    colorHex: '#22c55e',
    colorRgba: 'rgba(34, 197, 94, 0.35)',
    label: 'Servicio Estable',
  };
}
