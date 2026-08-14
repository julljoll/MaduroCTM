"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Sliders, ShieldCheck, Database, RefreshCw, BarChart2 } from "lucide-react";
import { PredictionResult } from "@/lib/types";

export default function CalibrationPage() {
  const [predictions, setPredictions] = useState<PredictionResult[]>([]);
  const [loading, setLoading] = useState(true);

  // Pesos calibrables
  const [wHist, setWHist] = useState(0.35);
  const [wTend, setWTend] = useState(0.30);
  const [wVec, setWVec] = useState(0.15);
  const [wProp, setWProp] = useState(0.20);

  const fetchPredictions = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/predicciones");
      const data = await res.json();
      if (data.predictions) {
        setPredictions(data.predictions);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPredictions();
  }, []);

  const totalWeight = Number((wHist + wTend + wVec + wProp).toFixed(2));

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Navigation & Header */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white glass-button px-3 py-2 rounded-xl"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver al Mapa
          </Link>
          <button
            onClick={fetchPredictions}
            className="flex items-center gap-1.5 text-xs text-amber-400 glass-button px-3 py-2 rounded-xl"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Recalcular Predicciones
          </button>
        </div>

        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Sliders className="w-6 h-6 text-amber-400" />
            Panel de Calibración Interna — Quíbor v2.0
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Monitoreo continuo de predicciones vs. reportes reales y ajuste fino de coeficientes ponderados.
          </p>
        </div>

        {/* Weights Calibration Box */}
        <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-cyan-400" />
              Coeficientes Ponderados del Motor Estadístico (Capa 1)
            </h2>
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                totalWeight === 1.0
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                  : "bg-red-500/20 text-red-400 border border-red-500/30"
              }`}
            >
              Suma: {totalWeight} (Ideal: 1.00)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* W_HISTORICO */}
            <div className="space-y-1 bg-slate-900/80 p-3 rounded-xl border border-white/5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400 font-medium">W_HISTORICO</span>
                <span className="text-amber-400 font-bold">{wHist}</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.80"
                step="0.05"
                value={wHist}
                onChange={(e) => setWHist(parseFloat(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
              <p className="text-[10px] text-slate-500">Patrón por franja horaria</p>
            </div>

            {/* W_TENDENCIA */}
            <div className="space-y-1 bg-slate-900/80 p-3 rounded-xl border border-white/5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400 font-medium">W_TENDENCIA</span>
                <span className="text-amber-400 font-bold">{wTend}</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.80"
                step="0.05"
                value={wTend}
                onChange={(e) => setWTend(parseFloat(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
              <p className="text-[10px] text-slate-500">EWMA últimos 14 días</p>
            </div>

            {/* W_VECINOS */}
            <div className="space-y-1 bg-slate-900/80 p-3 rounded-xl border border-white/5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400 font-medium">W_VECINOS</span>
                <span className="text-amber-400 font-bold">{wVec}</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.80"
                step="0.05"
                value={wVec}
                onChange={(e) => setWVec(parseFloat(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
              <p className="text-[10px] text-slate-500">Señales zonas colindantes</p>
            </div>

            {/* W_PROPIA */}
            <div className="space-y-1 bg-slate-900/80 p-3 rounded-xl border border-white/5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400 font-medium">W_PROPIA</span>
                <span className="text-amber-400 font-bold">{wProp}</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.80"
                step="0.05"
                value={wProp}
                onChange={(e) => setWProp(parseFloat(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
              <p className="text-[10px] text-slate-500">Reportes recientes locales</p>
            </div>
          </div>
        </div>

        {/* Live Sector Predictions Table */}
        <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-3">
          <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-400" />
            Estado Actual por Sector ({predictions.length} Sectores Monitoreados)
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="pb-2 font-semibold">Sector</th>
                  <th className="pb-2 font-semibold">Prob. Base (Capa 1)</th>
                  <th className="pb-2 font-semibold">Ajuste IA (Capa 2)</th>
                  <th className="pb-2 font-semibold">Prob. Final</th>
                  <th className="pb-2 font-semibold">Nivel de Riesgo</th>
                  <th className="pb-2 font-semibold">Reportes</th>
                  <th className="pb-2 font-semibold">Método</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                {predictions.map((p) => (
                  <tr key={p.sectorId} className="hover:bg-white/5 transition-colors">
                    <td className="py-2.5 font-bold text-white">{p.sectorNombre}</td>
                    <td className="py-2.5 font-mono text-cyan-300">
                      {Math.round(p.probabilidadEstadistica * 100)}%
                    </td>
                    <td className="py-2.5 font-mono text-amber-300">
                      {p.probabilidadAjustadaIA
                        ? `${Math.round(p.probabilidadAjustadaIA * 100)}%`
                        : "N/A"}
                    </td>
                    <td className="py-2.5 font-mono font-bold" style={{ color: p.colorHex }}>
                      {Math.round(p.probabilidadFinal * 100)}%
                    </td>
                    <td className="py-2.5">
                      <span
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                        style={{ backgroundColor: p.colorRgba, color: "#fff" }}
                      >
                        {p.nivelRiesgo.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-2.5">{p.reportesRecientesTotal}</td>
                    <td className="py-2.5 text-[10px] text-slate-400">{p.metodo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
