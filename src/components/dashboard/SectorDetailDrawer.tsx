"use client";

import React from "react";
import {
  X,
  Zap,
  TrendingUp,
  Brain,
  ShieldCheck,
  Clock,
  PlusCircle,
  AlertTriangle,
  Radio,
  CheckCircle2,
  MapPin,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { PredictionResult } from "@/lib/types";
import { QUIBOR_SECTORS } from "@/lib/data/quibor-sectors";
import { PushSubscribeButton } from "../notifications/PushSubscribeButton";

interface SectorDetailDrawerProps {
  prediction: PredictionResult | null;
  onClose: () => void;
  onOpenReportForSector?: (sectorId: string) => void;
}

export const SectorDetailDrawer: React.FC<SectorDetailDrawerProps> = ({
  prediction,
  onClose,
  onOpenReportForSector,
}) => {
  if (!prediction) return null;

  const chartData = prediction.bloquesHorarios.map((b) => ({
    name: b.horaLabel,
    probabilidad: Math.round(b.probabilidad * 100),
  }));

  const probPercent = Math.round(prediction.probabilidadFinal * 100);

  const getRiskBadge = () => {
    switch (prediction.nivelRiesgo) {
      case "critical":
        return {
          bg: "bg-red-500/20",
          text: "text-red-400",
          border: "border-red-500/40",
          label: "Corte Confirmado",
          icon: AlertTriangle,
        };
      case "high":
        return {
          bg: "bg-amber-500/20",
          text: "text-amber-400",
          border: "border-amber-500/40",
          label: "Riesgo Alto (≤3h)",
          icon: AlertTriangle,
        };
      case "moderate":
        return {
          bg: "bg-yellow-500/20",
          text: "text-yellow-400",
          border: "border-yellow-500/40",
          label: "Riesgo Moderado",
          icon: Radio,
        };
      default:
        return {
          bg: "bg-emerald-500/20",
          text: "text-emerald-400",
          border: "border-emerald-500/40",
          label: "Servicio Estable",
          icon: CheckCircle2,
        };
    }
  };

  const badge = getRiskBadge();
  const IconComponent = badge.icon;
  const sectorData = QUIBOR_SECTORS.find((s) => s.properties.id === prediction.sectorId);

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-[1100] max-h-[88vh] sm:max-h-[80vh] overflow-y-auto bg-slate-950/95 backdrop-blur-2xl border-t border-white/15 rounded-t-3xl shadow-2xl p-4 sm:p-6 text-white animate-slide-up sm:max-w-2xl sm:mx-auto safe-pb"
      style={{ touchAction: "pan-y" }}
    >
      {/* Grabber visual para arrastre / móvil */}
      <div
        className="w-12 h-1.5 bg-white/25 rounded-full mx-auto mb-3 cursor-pointer active:bg-white/40 transition-colors"
        onClick={onClose}
      />

      {/* Header bar */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse shrink-0" />
            <h2 className="text-base sm:text-xl font-bold tracking-tight text-white truncate max-w-[240px] sm:max-w-none">
              {prediction.sectorNombre}
            </h2>
          </div>
          <p className="text-xs text-cyan-400 font-medium mt-0.5 flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            Municipio Jiménez • {sectorData?.properties.parroquia || "Lara"}
          </p>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white transition-colors shrink-0"
          aria-label="Cerrar detalles del sector"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="py-3 sm:py-4 space-y-3.5">
        {/* Main Risk Status Card */}
        <div className="glass-card rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 border border-white/10 bg-gradient-to-r from-slate-900/90 to-slate-800/80">
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${badge.bg} ${badge.text} ${badge.border}`}
              >
                <IconComponent className="w-3.5 h-3.5" />
                {badge.label}
              </span>
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Horizonte 3h
              </span>
            </div>
            <p className="text-xs text-slate-300">
              {prediction.probabilidadFinal >= 0.75
                ? "Alta probabilidad de corte en las próximas horas según reportes y patrones."
                : "No se registran anomalías críticas ni indicios de racionamiento inminente."}
            </p>
          </div>

          <div className="flex items-baseline gap-1 self-end sm:self-center shrink-0">
            <span
              className="text-3xl sm:text-4xl font-extrabold tracking-tight"
              style={{ color: prediction.colorHex }}
            >
              {probPercent}%
            </span>
            <span className="text-xs text-slate-400 font-medium">de riesgo</span>
          </div>
        </div>

        {/* 3-Hour Probability Curve (Recharts) */}
        <div className="glass-card rounded-2xl p-3.5 sm:p-4 border border-white/10">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
              Curva de Probabilidad (Próximas 3h)
            </h3>
            <span className="text-[10px] text-amber-400/90 font-medium">Motor Estadístico</span>
          </div>

          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="probGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={prediction.colorHex} stopOpacity={0.6} />
                    <stop offset="95%" stopColor={prediction.colorHex} stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="name"
                  stroke="#64748b"
                  fontSize={10}
                  tickLine={false}
                  axisLine={{ stroke: "#334155" }}
                />
                <YAxis
                  stroke="#64748b"
                  fontSize={10}
                  domain={[0, 100]}
                  tickLine={false}
                  axisLine={{ stroke: "#334155" }}
                  unit="%"
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-slate-900 border border-white/15 px-2.5 py-1.5 rounded-lg shadow-xl text-xs">
                          <p className="font-bold text-white">{payload[0].payload.name}</p>
                          <p className="text-amber-400 font-semibold">
                            Riesgo: {payload[0].value}%
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <ReferenceLine y={75} stroke="#f97316" strokeDasharray="3 3" />
                <Area
                  type="monotone"
                  dataKey="probabilidad"
                  stroke={prediction.colorHex}
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#probGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1 px-1">
            <span>Hora actual</span>
            <span className="text-amber-400 font-medium">--- Umbral Alerta (75%)</span>
            <span>+3 Horas</span>
          </div>
        </div>

        {/* Hybrid Engine Reasoning & Justification */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {/* Capa 1: Determinística */}
          <div className="glass-card rounded-xl p-3 border border-white/5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-cyan-400 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Capa 1: Estadística
              </span>
              <span className="text-xs font-semibold text-white">
                {Math.round(prediction.probabilidadEstadistica * 100)}%
              </span>
            </div>
            <p className="text-[10px] text-slate-300">
              Ponderación EWMA a 14 días con histórico de franja y densidad de reportes.
            </p>
          </div>

          {/* Capa 2: Razonamiento IA */}
          <div className="glass-card rounded-xl p-3 border border-white/5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
                <Brain className="w-3.5 h-3.5" />
                Capa 2: Phi-4-mini
              </span>
              <span className="text-[9px] font-medium px-1.5 py-0.5 rounded bg-amber-400/10 text-amber-300">
                Clamp ±0.15
              </span>
            </div>
            <p className="text-[10px] text-slate-300 italic">
              &ldquo;{prediction.justificacion || "Sin ajuste contextual requerido."}&rdquo;
            </p>
          </div>
        </div>

        {/* Push Notification Toggle */}
        <PushSubscribeButton
          sectorId={prediction.sectorId}
          sectorName={prediction.sectorNombre}
        />

        {/* Botón rápido para reportar en este sector específico */}
        {onOpenReportForSector && (
          <button
            onClick={() => onOpenReportForSector(prediction.sectorId)}
            className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-98 text-amber-300 border border-amber-500/20 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Emitir reporte para {prediction.sectorNombre}</span>
          </button>
        )}
      </div>
    </div>
  );
};
