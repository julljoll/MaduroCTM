import {
  calcularProbabilidadBase,
  calcularEWMA,
  generarBloquesHorarios,
  determinarNivelRiesgo,
  WEIGHTS,
} from "../lib/prediction/statistical-engine";

describe("QA Audit — Motor Estadístico Determinista (Capa 1)", () => {
  describe("calcularProbabilidadBase", () => {
    it("debe aplicar la ponderación matemática exacta definida en WEIGHTS", () => {
      const stats = {
        probabilidadHistorica: 0.8,
        tendenciaReciente: 0.6,
        senalVecinos: 0.4,
        senalPropia: 0.9,
      };

      const expected =
        0.8 * WEIGHTS.HISTORICO +
        0.6 * WEIGHTS.TENDENCIA +
        0.4 * WEIGHTS.VECINOS +
        0.9 * WEIGHTS.PROPIA;

      const resultado = calcularProbabilidadBase(stats);
      expect(resultado).toBeCloseTo(expected, 3);
    });

    it("nunca debe superar 1.0 incluso con valores extremos superiores", () => {
      const stats = {
        probabilidadHistorica: 1.5,
        tendenciaReciente: 2.0,
        senalVecinos: 1.2,
        senalPropia: 1.8,
      };
      expect(calcularProbabilidadBase(stats)).toBeLessThanOrEqual(1.0);
    });

    it("nunca debe ser inferior a 0.0 con valores negativos o vacíos", () => {
      const stats = {
        probabilidadHistorica: -0.5,
        tendenciaReciente: -1.0,
        senalVecinos: 0,
        senalPropia: 0,
      };
      expect(calcularProbabilidadBase(stats)).toBeGreaterThanOrEqual(0.0);
    });

    it("es 100% determinista y reproducible para auditoría", () => {
      const stats = {
        probabilidadHistorica: 0.55,
        tendenciaReciente: 0.72,
        senalVecinos: 0.33,
        senalPropia: 0.81,
      };
      const run1 = calcularProbabilidadBase(stats);
      const run2 = calcularProbabilidadBase(stats);
      expect(run1).toBe(run2);
    });
  });

  describe("calcularEWMA (Media Móvil Ponderada Exponencial)", () => {
    it("otorga mayor peso a los eventos más recientes que a los antiguos", () => {
      // Evento crítico reciente vs evento crítico antiguo
      const recientesConCorte = [{ ocurrio: true }, { ocurrio: false }, { ocurrio: false }];
      const antiguosConCorte = [{ ocurrio: false }, { ocurrio: false }, { ocurrio: true }];

      const ewmaReciente = calcularEWMA(recientesConCorte, 0.25);
      const ewmaAntiguo = calcularEWMA(antiguosConCorte, 0.25);

      expect(ewmaReciente).toBeGreaterThan(ewmaAntiguo);
    });

    it("retorna valor base seguro cuando no hay historial disponible", () => {
      expect(calcularEWMA([])).toBe(0.15);
    });
  });

  describe("generarBloquesHorarios", () => {
    it("genera exactamente 3 bloques consecutivos para el horizonte de 3 horas", () => {
      const bloques = generarBloquesHorarios(0.5, new Date("2026-08-14T14:00:00Z"));
      expect(bloques).toHaveLength(3);
      expect(bloques[0].horaLabel).toBeDefined();
      expect(bloques[1].horaLabel).toBeDefined();
      expect(bloques[2].horaLabel).toBeDefined();
    });

    it("aplica multiplicador nocturno en horas pico (18:00 - 22:00)", () => {
      const fechaPico = new Date("2026-08-14T19:00:00");
      const fechaNormal = new Date("2026-08-14T10:00:00");

      const bloquesPico = generarBloquesHorarios(0.5, fechaPico);
      const bloquesNormal = generarBloquesHorarios(0.5, fechaNormal);

      expect(bloquesPico[0].probabilidad).toBeGreaterThan(bloquesNormal[0].probabilidad);
    });
  });

  describe("determinarNivelRiesgo", () => {
    it("clasifica como 'critical' cuando hay 5 o más reportes simultáneos", () => {
      const res = determinarNivelRiesgo(0.2, 5);
      expect(res.nivel).toBe("critical");
      expect(res.colorHex).toBe("#ef4444");
    });

    it("clasifica como 'high' con probabilidad >= 0.75", () => {
      const res = determinarNivelRiesgo(0.78, 2);
      expect(res.nivel).toBe("high");
      expect(res.colorHex).toBe("#f97316");
    });

    it("clasifica como 'moderate' con probabilidad entre 0.40 y 0.74", () => {
      const res = determinarNivelRiesgo(0.55, 1);
      expect(res.nivel).toBe("moderate");
      expect(res.colorHex).toBe("#eab308");
    });

    it("clasifica como 'stable' con probabilidad menor a 0.40", () => {
      const res = determinarNivelRiesgo(0.25, 0);
      expect(res.nivel).toBe("stable");
      expect(res.colorHex).toBe("#22c55e");
    });
  });
});
