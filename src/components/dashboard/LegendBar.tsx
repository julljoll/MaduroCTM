"use client";

import React from "react";
import { PredictionResult } from "@/lib/types";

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
    <div className="fixed bottom-3 left-3 right-3 sm:left-6 sm:right-auto sm:max-w-md z-[990]">
      <div className="glass-panel rounded-2xl px-3.5 py-2.5 shadow-2xl backdrop-blur-xl border border-white/10 flex items-center justify-between sm:justify-start sm:gap-4 text-[11px] font-semibold text-slate-300">
        {/* Corte Confirmado */}
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 ring-2 ring-red-500/30 animate-pulse" />
          <span className="hidden xs:inline">Corte:</span>
          <span className="text-red-400 font-bold">{criticalCount}</span>
        </div>

        {/* Riesgo Alto */}
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-amber-500/30" />
          <span className="hidden xs:inline">Alto:</span>
          <span className="text-amber-400 font-bold">{highCount}</span>
        </div>

        {/* Moderado */}
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 ring-2 ring-yellow-400/30" />
          <span className="hidden xs:inline">Medio:</span>
          <span className="text-yellow-400 font-bold">{moderateCount}</span>
        </div>

        {/* Estable */}
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-500/30" />
          <span className="hidden xs:inline">Estable:</span>
          <span className="text-emerald-400 font-bold">{stableCount}</span>
        </div>
      </div>
    </div>
  );
};
