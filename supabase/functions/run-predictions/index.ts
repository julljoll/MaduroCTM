// Supabase Edge Function: run-predictions
// Disparada periódicamente por pg_cron cada 15 minutos

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const OPENROUTER_API_KEY = Deno.env.get("OPENROUTER_API_KEY") ?? "";

serve(async (req) => {
  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // 1. Obtener todos los sectores
    const { data: sectores, error: secError } = await supabase
      .from("sectores_quibor")
      .select("id, nombre");

    if (secError || !sectores) {
      throw new Error(`Error leyendo sectores: ${secError?.message}`);
    }

    const prediccionesNuevas = [];

    for (const sector of sectores) {
      // 2. Obtener reportes recientes en el sector
      const threshold = new Date(Date.now() - 60 * 60 * 1000).toISOString();
      const { data: reportesPropios } = await supabase
        .from("reportes")
        .select("id, tipo")
        .eq("sector_id", sector.id)
        .gte("creado_en", threshold);

      const nPropios = reportesPropios?.length || 0;

      // 3. Obtener reportes en sectores vecinos
      const { data: reportesVecinos } = await supabase
        .from("reportes")
        .select("id")
        .neq("sector_id", sector.id)
        .gte("creado_en", threshold);

      const nVecinos = reportesVecinos?.length || 0;

      // 4. Calcular probabilidad base determinística (Capa 1)
      const w_hist = 0.35;
      const w_tend = 0.30;
      const w_vec = 0.15;
      const w_prop = 0.20;

      const probHistorica = 0.40;
      const tendReciente = 0.35;
      const senalVecinos = Math.min(1, nVecinos * 0.10);
      const senalPropia = Math.min(1, nPropios * 0.25);

      const probBase = Math.min(
        1,
        Math.max(
          0,
          probHistorica * w_hist +
          tendReciente * w_tend +
          senalVecinos * w_vec +
          senalPropia * w_prop
        )
      );

      let finalProb = probBase;
      let metodo = "solo_estadistico";
      let justificacion = "Cálculo determinista basado en densidad de reportes y patrones.";

      // 5. Ajuste IA (Capa 2) si OpenRouter está disponible
      if (OPENROUTER_API_KEY && (nPropios > 0 || probBase > 0.6)) {
        try {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 4000);

          const prompt = `Sector "${sector.nombre}" en Quíbor. Probabilidad base: ${probBase.toFixed(2)}. Reportes recientes: ${nPropios}. Ajusta ±0.15 en formato JSON: {"ajuste": 0.0, "justificacion_breve": "texto"}`;

          const aiRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
            },
            body: JSON.stringify({
              model: "microsoft/phi-4-mini-instruct",
              messages: [{ role: "user", content: prompt }],
              response_format: { type: "json_object" },
            }),
            signal: controller.signal,
          });

          clearTimeout(timeout);

          if (aiRes.ok) {
            const aiData = await aiRes.json();
            const parsed = JSON.parse(aiData.choices[0].message.content);
            const clampAjuste = Math.max(-0.15, Math.min(0.15, parsed.ajuste || 0));
            finalProb = Math.max(0, Math.min(1, probBase + clampAjuste));
            metodo = "hibrido_ia";
            justificacion = parsed.justificacion_breve || justificacion;
          }
        } catch (_) {
          // Fallback a Capa 1 silencioso
        }
      }

      // 6. Guardar predicción
      prediccionesNuevas.push({
        sector_id: sector.id,
        probabilidad_estadistica: Number(probBase.toFixed(3)),
        probabilidad_final: Number(finalProb.toFixed(3)),
        metodo,
        justificacion,
      });
    }

    // Insertar lote en base de datos
    const { error: insertError } = await supabase
      .from("predicciones")
      .insert(prediccionesNuevas);

    if (insertError) throw insertError;

    return new Response(
      JSON.stringify({ success: true, count: prediccionesNuevas.length }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ success: false, error: err.message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});
