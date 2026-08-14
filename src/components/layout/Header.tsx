"use client";

import React, { useState, useEffect } from "react";
import {
  Zap,
  Wifi,
  WifiOff,
  PlusCircle,
  Sparkles,
  Send,
  MoreVertical,
  X,
  Smartphone,
  ShieldCheck,
} from "lucide-react";
import { InstallButton } from "../pwa/InstallButton";

interface HeaderProps {
  onOpenReport: () => void;
  onOpenInfo: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenReport, onOpenInfo }) => {
  const [isOnline, setIsOnline] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-[1000] px-2.5 sm:px-6 py-2 sm:py-3 safe-pt">
        <div className="max-w-7xl mx-auto glass-panel rounded-2xl px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between shadow-2xl backdrop-blur-xl border border-white/10">
          {/* Logo & Título de la App */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center shadow-lg shadow-amber-500/20 text-slate-950 font-black shrink-0">
              <Zap className="w-5 h-5 sm:w-6 sm:h-6 fill-slate-950 stroke-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm sm:text-base font-bold tracking-tight text-white flex items-center gap-1">
                  Maduro CTM
                </h1>
                <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  v2.0
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium hidden xs:block">
                Quíbor • Predicción 3h
              </p>
            </div>
          </div>

          {/* Grupo de Acciones en Header */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Status Online/Offline */}
            <div
              className={`flex items-center gap-1 px-2 py-1 rounded-lg sm:rounded-full text-[11px] font-medium border ${
                isOnline
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                  : "bg-red-500/10 text-red-400 border-red-500/20 animate-pulse"
              }`}
              title={isOnline ? "Conectado a la red de monitoreo" : "Modo sin conexión activo"}
            >
              {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              <span className="hidden sm:inline">{isOnline ? "En vivo" : "Offline"}</span>
            </div>

            {/* BOTÓN INSTALAR APP (PWA ICONO AUTOMÁTICO EN TELÉFONO) */}
            <InstallButton />

            {/* Links en pantallas grandes */}
            <a
              href="https://t.me/luzquibor_bot"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-xl text-sky-400 hover:text-white glass-button hidden md:flex items-center gap-1 text-xs border border-sky-500/20 bg-sky-500/10 hover:bg-sky-500/20 transition-all"
              title="Abrir Bot de Telegram (@luzquibor_bot)"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Bot Telegram</span>
            </a>

            <button
              onClick={onOpenInfo}
              className="p-2 rounded-xl text-slate-300 hover:text-white glass-button hidden md:flex items-center gap-1 text-xs"
              title="Información del Modelo"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Motor IA</span>
            </button>

            {/* BOTÓN PRINCIPAL REPORTAR */}
            <button
              onClick={onOpenReport}
              className="flex items-center gap-1 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-95 text-slate-950 text-xs sm:text-sm font-black shadow-lg shadow-amber-500/25 transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 stroke-[2.5]" />
              <span>Reportar</span>
            </button>

            {/* Menú de 3 puntos en móviles para acceder a Telegram e Info sin saturar */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-xl text-slate-300 hover:text-white glass-button md:hidden flex items-center justify-center"
              aria-label="Más opciones"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Menú Flotante Móvil (Mobile Actions Dropdown) */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-[1050] bg-black/60 backdrop-blur-sm md:hidden animate-fade-in" onClick={() => setIsMenuOpen(false)}>
          <div
            className="absolute top-16 right-3 w-64 bg-slate-900/95 border border-white/15 rounded-2xl p-3 shadow-2xl space-y-2 text-white animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-white/10 text-xs text-slate-400 font-bold uppercase">
              <span>Opciones Rápidas</span>
              <button
                onClick={() => setIsMenuOpen(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <a
              href="https://t.me/luzquibor_bot"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 w-full p-2.5 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 border border-sky-500/20 text-xs font-semibold transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              <Send className="w-4 h-4 text-sky-400" />
              <div>
                <span className="block font-bold">Bot de Telegram</span>
                <span className="text-[10px] text-slate-400">@luzquibor_bot</span>
              </div>
            </a>

            <button
              onClick={() => {
                setIsMenuOpen(false);
                onOpenInfo();
              }}
              className="flex items-center gap-2.5 w-full p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10 text-xs font-semibold transition-colors text-left"
            >
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <div>
                <span className="block font-bold">Arquitectura e IA</span>
                <span className="text-[10px] text-slate-400">Motor Híbrido Phi-4-mini</span>
              </div>
            </button>

            <div className="pt-1 border-t border-white/5 flex items-center justify-between text-[10px] text-slate-400 px-1">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-cyan-400" />
                Municipio Jiménez
              </span>
              <span>Lara, Venezuela</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
