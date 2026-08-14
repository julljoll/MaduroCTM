"use client";

import React, { useState, useEffect } from "react";
import { Zap, Wifi, WifiOff, PlusCircle, Sparkles, Send } from "lucide-react";

interface HeaderProps {
  onOpenReport: () => void;
  onOpenInfo: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenReport, onOpenInfo }) => {
  const [isOnline, setIsOnline] = useState(true);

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
    <header className="fixed top-0 left-0 right-0 z-[1000] px-3 sm:px-6 py-2.5">
      <div className="max-w-7xl mx-auto glass-panel rounded-2xl px-4 py-2.5 flex items-center justify-between shadow-2xl backdrop-blur-xl border border-white/10">
        {/* Brand & Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center shadow-lg shadow-amber-500/20 text-slate-950 font-black">
            <Zap className="w-6 h-6 fill-slate-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
                Maduro CTM
                <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  v2.0 Híbrido
                </span>
              </h1>
            </div>
            <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
              Predicción comunitaria 3h • Municipio Jiménez (Lara)
            </p>
          </div>
        </div>

        {/* Status Badges & Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Online/Offline Badge */}
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
              isOnline
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                : "bg-red-500/10 text-red-400 border-red-500/20 animate-pulse"
            }`}
          >
            {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            <span className="hidden xs:inline">{isOnline ? "En vivo" : "Offline"}</span>
          </div>

          {/* Telegram Bot Link */}
          <a
            href="https://t.me/luzquibor_bot"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-xl text-sky-400 hover:text-white glass-button hidden sm:flex items-center gap-1 text-xs border border-sky-500/20 bg-sky-500/10 hover:bg-sky-500/20 transition-all"
            title="Abrir Bot de Telegram (@luzquibor_bot)"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Bot Telegram</span>
          </a>

          {/* Quick Info Modal Trigger */}
          <button
            onClick={onOpenInfo}
            className="p-2 rounded-xl text-slate-300 hover:text-white glass-button hidden sm:flex items-center gap-1 text-xs"
            title="Información del Modelo"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Motor IA</span>
          </button>

          {/* Report Button */}
          <button
            onClick={onOpenReport}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-95 text-slate-950 text-xs sm:text-sm font-bold shadow-lg shadow-amber-500/25 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Reportar</span>
          </button>
        </div>
      </div>
    </header>
  );
};
