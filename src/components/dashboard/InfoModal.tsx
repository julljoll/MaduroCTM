"use client";

import React from "react";
import { X, Sparkles, ShieldCheck, Brain, Server, Bell, Zap, ExternalLink } from "lucide-react";

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1300] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-white/10 rounded-t-3xl sm:rounded-3xl w-full max-w-lg p-5 sm:p-6 shadow-2xl text-white relative max-h-[92vh] sm:max-h-[90vh] overflow-y-auto animate-slide-up safe-pb">
        {/* Grabber para móviles */}
        <div className="w-12 h-1.5 bg-white/20 rounded-full mx-auto mb-3 sm:hidden" />

        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2.5 rounded-full bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white transition-colors"
          aria-label="Cerrar modal de información"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-2xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0 shadow-lg shadow-cyan-500/10">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold tracking-tight">
              Arquitectura Híbrida v2.0
            </h2>
            <p className="text-xs text-slate-400">
              Sistema de anticipación de cortes a 3 horas — Municipio Jiménez
            </p>
          </div>
        </div>

        <div className="space-y-3 text-xs text-slate-300">
          {/* Capa 1 */}
          <div className="glass-card rounded-2xl p-3.5 border border-white/10 space-y-1 bg-slate-800/60">
            <div className="flex items-center gap-2 text-cyan-400 font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Capa 1: Motor Estadístico Determinista</span>
            </div>
            <p className="leading-relaxed text-[11px] text-slate-300">
              Calcula en tiempo real la probabilidad histórica por franja horaria, tendencia EWMA (últimos 14 días), reportes comunitarios y señales de sectores vecinos. Corre localmente con latencia cero.
            </p>
          </div>

          {/* Capa 2 */}
          <div className="glass-card rounded-2xl p-3.5 border border-white/10 space-y-1 bg-slate-800/60">
            <div className="flex items-center gap-2 text-amber-400 font-bold">
              <Brain className="w-4 h-4" />
              <span>Capa 2: Razonamiento IA (Phi-4-mini)</span>
            </div>
            <p className="leading-relaxed text-[11px] text-slate-300">
              Recibe el número ya calculado y evalúa contexto no estructurado (eventos extraordinarios o ráfagas repentinas). Cuenta con salvaguardas estrictas: clamp de ±0.15 y timeout de 4s.
            </p>
          </div>

          {/* Web Push */}
          <div className="glass-card rounded-2xl p-3.5 border border-white/10 space-y-1 bg-slate-800/60">
            <div className="flex items-center gap-2 text-emerald-400 font-bold">
              <Bell className="w-4 h-4" />
              <span>Notificaciones Push Web Proactivas</span>
            </div>
            <p className="leading-relaxed text-[11px] text-slate-300">
              Si la probabilidad supera el 75% dentro de la ventana de 3 horas, el sistema envía alertas automáticas a los ciudadanos suscritos para que tomen previsiones (agua, refrigeración, carga de dispositivos).
            </p>
          </div>

          {/* Offline Sync */}
          <div className="glass-card rounded-2xl p-3.5 border border-white/10 space-y-1 bg-slate-800/60">
            <div className="flex items-center gap-2 text-purple-400 font-bold">
              <Server className="w-4 h-4" />
              <span>PWA Offline & Background Sync</span>
            </div>
            <p className="leading-relaxed text-[11px] text-slate-300">
              Si el usuario pierde conectividad durante un corte, el reporte queda guardado localmente y se transmite automáticamente apenas se restablece la señal.
            </p>
          </div>

          {/* Telegram Bot */}
          <div className="glass-card rounded-2xl p-3.5 border border-sky-500/20 space-y-1 bg-sky-950/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sky-400 font-bold">
                <Zap className="w-4 h-4" />
                <span>Bot y Canal de Telegram</span>
              </div>
              <a
                href="https://t.me/luzquibor_bot"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-bold text-sky-300 underline hover:text-white flex items-center gap-1"
              >
                @luzquibor_bot <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <p className="leading-relaxed text-[11px] text-slate-300">
              Permite reportar fallas en 1 toque, compartir ubicación GPS, recibir alertas automáticas 3h antes y asociar número de contacto voluntario verificado.
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 font-bold text-xs text-slate-200 border border-white/10 active:scale-98 transition-all"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
};
