"use client";

import React, { useState, useEffect } from "react";
import { Download, Smartphone, Share, PlusSquare, X, CheckCircle2, Sparkles } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export const InstallButton: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSModal, setShowIOSModal] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    // 1. Detectar si ya está en modo standalone (instalada)
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true ||
      document.referrer.includes("android-app://");

    if (isStandalone) {
      setIsInstalled(true);
    }

    // 2. Detectar iOS (iPhone, iPad, iPod)
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);

    // 3. Capturar evento beforeinstallprompt de Chromium / Android / Edge
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  if (!mounted) return null;

  // Si ya está instalada, no mostramos el botón de instalación
  if (isInstalled) {
    return (
      <div
        className="hidden md:flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-semibold"
        title="App instalada en tu dispositivo"
      >
        <CheckCircle2 className="w-3.5 h-3.5" />
        <span>PWA Lista</span>
      </div>
    );
  }

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      // Disparar diálogo nativo de instalación en Android / Chromium
      try {
        await deferredPrompt.prompt();
        const choiceResult = await deferredPrompt.userChoice;
        if (choiceResult.outcome === "accepted") {
          setIsInstalled(true);
        }
      } catch (err) {
        console.error("Error al disparar instalación:", err);
      } finally {
        setDeferredPrompt(null);
      }
    } else if (isIOS) {
      // En iOS mostrar instrucciones
      setShowIOSModal(true);
    } else {
      // En otros navegadores móviles sin evento nativo listo, mostrar modal explicativo
      setShowIOSModal(true);
    }
  };

  return (
    <>
      <button
        onClick={handleInstallClick}
        aria-label="Instalar aplicación en tu teléfono"
        className="relative group flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 active:scale-95 text-slate-950 font-black text-xs shadow-lg shadow-cyan-500/25 border border-cyan-300/40 transition-all cursor-pointer"
      >
        {/* Glow pulse effect */}
        <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-300"></span>
        </span>

        <Smartphone className="w-3.5 h-3.5 stroke-[2.5]" />
        <span className="tracking-wide">APP</span>
        <Download className="w-3 h-3 stroke-[2.5] opacity-80 group-hover:translate-y-0.5 transition-transform" />
      </button>

      {/* Modal / Bottom-Sheet de Instrucciones de Instalación (Especialmente para iOS y navegadores móviles) */}
      {showIOSModal && (
        <div className="fixed inset-0 z-[1300] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-slate-900 border border-cyan-500/30 rounded-t-3xl sm:rounded-3xl w-full max-w-md p-5 sm:p-6 shadow-2xl text-white relative animate-slide-up">
            {/* Grabber for mobile sheet */}
            <div className="w-12 h-1.5 bg-white/20 rounded-full mx-auto mb-4 sm:hidden" />

            <button
              onClick={() => setShowIOSModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-500/30 text-slate-950 font-black shrink-0">
                <Smartphone className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                  Instalar Maduro CTM
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                </h3>
                <p className="text-xs text-slate-400">
                  Acceso directo sin ocupar memoria y alertas en tiempo real.
                </p>
              </div>
            </div>

            {isIOS ? (
              <div className="space-y-3.5 my-4 bg-slate-950/70 border border-white/10 rounded-2xl p-4">
                <p className="text-xs font-semibold text-cyan-300">
                  Sigue estos 3 pasos rápidos en Safari de iPhone:
                </p>
                <div className="flex items-start gap-3 text-xs text-slate-300">
                  <div className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                    1
                  </div>
                  <div>
                    Toca el botón <strong>Compartir</strong> en la barra inferior de Safari:
                    <div className="inline-flex items-center gap-1 ml-1 px-1.5 py-0.5 rounded bg-white/10 text-cyan-400 font-semibold">
                      <Share className="w-3.5 h-3.5" /> Compartir
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-xs text-slate-300">
                  <div className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                    2
                  </div>
                  <div>
                    Desliza hacia abajo y selecciona:
                    <div className="inline-flex items-center gap-1 ml-1 px-1.5 py-0.5 rounded bg-white/10 text-white font-semibold">
                      <PlusSquare className="w-3.5 h-3.5 text-cyan-400" /> Agregar a inicio
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-xs text-slate-300">
                  <div className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                    3
                  </div>
                  <div>
                    Toca <strong>Agregar</strong> arriba a la derecha. ¡Listo! Tendrás el icono en tu pantalla como una app nativa.
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3.5 my-4 bg-slate-950/70 border border-white/10 rounded-2xl p-4">
                <p className="text-xs font-semibold text-cyan-300">
                  Instalación en Chrome / Android:
                </p>
                <div className="flex items-start gap-3 text-xs text-slate-300">
                  <div className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                    1
                  </div>
                  <div>
                    Toca los <strong>tres puntos (⋮)</strong> en la esquina superior del navegador.
                  </div>
                </div>
                <div className="flex items-start gap-3 text-xs text-slate-300">
                  <div className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                    2
                  </div>
                  <div>
                    Selecciona <strong>&ldquo;Instalar aplicación&rdquo;</strong> o <strong>&ldquo;Agregar a la pantalla principal&rdquo;</strong>.
                  </div>
                </div>
              </div>
            )}

            <button
              onClick={() => setShowIOSModal(false)}
              className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-bold text-xs border border-white/10 transition-all"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};
