/**
 * Capa 2: Motor de Razonamiento IA (Phi-4-mini-instruct vía OpenRouter)
 * La IA actúa únicamente como ajustadora contextual (clamp ±0.15), nunca como calculador desde cero.
 */

export interface AIAdjustmentInput {
  nombreSector: string;
  probabilidadEstadistica: number;
  horaInicio: string;
  horaFin: string;
  tendenciaTexto: string;
  reportesPropios: number;
  reportesVecinos: number;
  diaSemana: string;
  fecha: string;
}

export interface AIAdjustmentOutput {
  ajuste: number;
  probabilidadFinal: number;
  justificacion: string;
  metodo: 'hibrido_ia' | 'solo_estadistico';
}

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const MODEL_NAME = "microsoft/phi-4-mini-instruct";
const TIMEOUT_MS = 4000; // Salvaguarda obligatoria: timeout de 4 segundos
const MAX_CLAMP_DELTA = 0.15; // Salvaguarda obligatoria: ajuste máximo ±0.15

export async function ajustarPrediccionConIA(
  input: AIAdjustmentInput
): Promise<AIAdjustmentOutput> {
  const fallbackOutput: AIAdjustmentOutput = {
    ajuste: 0,
    probabilidadFinal: input.probabilidadEstadistica,
    justificacion: "Cálculo basado en modelo estadístico determinista (Capa 1).",
    metodo: 'solo_estadistico',
  };

  if (!OPENROUTER_API_KEY) {
    return fallbackOutput;
  }

  const prompt = `Eres un asistente de análisis de riesgo eléctrico para el sector "${input.nombreSector}" en Quíbor, Venezuela.

Predicción estadística base (ya calculada, NO la recalcules):
- Probabilidad base: ${input.probabilidadEstadistica.toFixed(3)}
- Ventana de mayor riesgo: ${input.horaInicio} - ${input.horaFin}
- Tendencia últimos 14 días: ${input.tendenciaTexto}

Contexto adicional en tiempo real:
- Reportes nuevos en los últimos 30 min en este sector: ${input.reportesPropios}
- Reportes nuevos en sectores vecinos: ${input.reportesVecinos}
- Nota: hoy es ${input.diaSemana}, ${input.fecha}

Tarea: decide si el contexto en tiempo real justifica AJUSTAR la probabilidad
base hacia arriba, hacia abajo, o mantenerla igual. Ajusta como máximo ±0.15.
No inventes datos que no se te dieron.

Responde ÚNICAMENTE en este formato JSON, sin texto adicional:
{
  "ajuste": -0.15 a 0.15,
  "probabilidad_final": 0.0 a 1.0,
  "justificacion_breve": "máximo 20 palabras"
}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "HTTP-Referer": "https://quibor-electricidad.app",
        "X-Title": "PWA Prediccion Electrica Quibor",
      },
      body: JSON.stringify({
        model: MODEL_NAME,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.2,
        max_tokens: 150,
        response_format: { type: "json_object" },
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      console.warn(`[AI Engine] OpenRouter error HTTP ${response.status}. Usando fallback Capa 1.`);
      return fallbackOutput;
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) return fallbackOutput;

    // Parse JSON
    const parsed = JSON.parse(content);
    let rawAjuste = typeof parsed.ajuste === "number" ? parsed.ajuste : 0;

    // Salvaguarda 1: Clamp de ajuste estricto entre -0.15 y +0.15
    const clampedAjuste = Math.max(-MAX_CLAMP_DELTA, Math.min(MAX_CLAMP_DELTA, rawAjuste));

    // Salvaguarda 2: Probabilidad final calculada y limitada entre 0.0 y 1.0
    const finalProb = Number(
      Math.max(0, Math.min(1, input.probabilidadEstadistica + clampedAjuste)).toFixed(3)
    );

    const justificacion = parsed.justificacion_breve || "Ajuste contextual calibrado por IA Phi-4-mini.";

    return {
      ajuste: Number(clampedAjuste.toFixed(3)),
      probabilidadFinal: finalProb,
      justificacion,
      metodo: 'hibrido_ia',
    };
  } catch (error: any) {
    if (error.name === "AbortError") {
      console.warn("[AI Engine] Timeout de 4s superado en llamada IA. Retornando Capa 1.");
    } else {
      console.warn("[AI Engine] Error procesando ajuste IA:", error.message);
    }
    return fallbackOutput;
  } finally {
    clearTimeout(timeoutId);
  }
}
