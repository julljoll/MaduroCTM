"use client";

import React from "react";
import { PredictionResult } from "@/lib/types";
import { ZapOff, AlertTriangle, Radio, CheckCircle2 } from "lucide-react";

interface LegendBarProps {
  predictions: PredictionResult[];
  onSelectRiskCategory?: (category: string) => void;
}

export const LegendBar: React.FC<LegendBarProps> = ({ predictions }) => {
  const criticalCount = predictions.filter((p) => p.nivelRiesgo === "critical").length;
  const highCount = predictions.filter((p) => p.nivelRiesgo === "high").length;
  const moderateCount = predictions.filter((p) => p.nivelRiesgo === "moderate").length;
  const stableCount = predictions.filter((p) => p.nivelRiesgo === "stable").length;

  return (
    <aside aria-label="Resumen de estado de sectores" className="fixed bottom-2.5 left-2.5 right-2.5 sm:left-6 sm:right-auto sm:max-w-md z-[990] safe-pb pointer-events-none">
      <div className="glass-panel rounded-2xl px-3 py-2 sm:px-3.5 sm:py-2.5 shadow-2xl backdrop-blur-xl border border-white/15 flex items-center justify-between sm:justify-start sm:gap-3.5 text-[11px] font-semibold text-slate-300 pointer-events-auto">
        {/* Corte Confirmado */}
        <div className="flex items-center gap-1 sm:gap-1.5" title="Sectores sin servicio eléctrico confirmado">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 ring-2 ring-red-500/40 animate-pulse shrink-0" />
          <span className="hidden xs:inline text-slate-400">Cortes:</span>
          <span className="text-red-400 font-extrabold text-xs">{criticalCount}</span>
        </div>

        {/* Riesgo Alto */}
        <div className="flex items-center gap-1 sm:gap-1.5" title="Sectores con alta probabilidad de corte en ≤3h">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-amber-500/40 shrink-0" />
          <span className="hidden xs:inline text-slate-400">Riesgo:</span>
          <span className="text-amber-400 font-extrabold text-xs">{highCount}</span>
        </div>

        {/* Moderado */}
        <div className="flex items-center gap-1 sm:gap-1.5" title="Sectores en observación o con fluctuaciones">
          <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 ring-2 ring-yellow-400/40 shrink-0" />
          <span className="hidden xs:inline text-slate-400">Medio:</span>
          <span className="text-yellow-400 font-extrabold text-xs">{moderateCount}</span>
        </div>

        {/* Estable */}
        <div className="flex items-center gap-1 sm:gap-1.5" title="Sectores con fluido eléctrico normal">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-500/40 shrink-0" />
          <span className="hidden xs:inline text-slate-400">Estable:</span>
          <span className="text-emerald-400 font-extrabold text-xs">{stableCount}</span>
        </div>
      </div>
    </aside>
  );
};
