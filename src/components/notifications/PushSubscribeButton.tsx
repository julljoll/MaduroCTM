"use client";

import React, { useState, useEffect } from "react";
import { Bell, BellOff, Loader2, Check } from "lucide-react";

interface PushSubscribeButtonProps {
  sectorId: string;
  sectorName: string;
}

export const PushSubscribeButton: React.FC<PushSubscribeButtonProps> = ({
  sectorId,
  sectorName,
}) => {
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    // Verificar si ya está suscrito en el navegador para este sector
    const stored = localStorage.getItem(`quibor_sub_${sectorId}`);
    if (stored) {
      setIsSubscribed(true);
    } else {
      setIsSubscribed(false);
    }
  }, [sectorId]);

  const handleToggle = async () => {
    setLoading(true);
    setStatusMessage(null);

    try {
      if (isSubscribed) {
        // Desuscribir
        localStorage.removeItem(`quibor_sub_${sectorId}`);
        setIsSubscribed(false);
        setStatusMessage("Alertas desactivadas.");
      } else {
        // Solicitar permisos de notificación si están disponibles
        if ("Notification" in window) {
          const permission = await Notification.requestPermission();
          if (permission !== "granted") {
            setStatusMessage("Debes otorgar permiso de notificaciones.");
            setLoading(false);
            return;
          }
        }

        // Mock o registro real de suscripción
        await fetch("/api/push/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sector_id: sectorId,
            subscription: {
              endpoint: `mock-endpoint-${sectorId}-${Date.now()}`,
              keys: { auth: "mock-auth", p256dh: "mock-p256dh" },
            },
          }),
        });

        localStorage.setItem(`quibor_sub_${sectorId}`, "true");
        setIsSubscribed(true);
        setStatusMessage("¡Alertas 3h antes activadas!");
      }
    } catch (err: any) {
      setStatusMessage("Error al gestionar suscripción.");
    } finally {
      setLoading(false);
      setTimeout(() => setStatusMessage(null), 3000);
    }
  };

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <button
        onClick={handleToggle}
        disabled={loading}
        className={`w-full py-2.5 px-4 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition-all ${
          isSubscribed
            ? "bg-slate-800/80 text-emerald-400 border border-emerald-500/30 hover:bg-slate-800"
            : "bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-bold shadow-md shadow-amber-500/10"
        }`}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : isSubscribed ? (
          <>
            <Check className="w-4 h-4 text-emerald-400" />
            <span>Alertas 3h activas para {sectorName}</span>
          </>
        ) : (
          <>
            <Bell className="w-4 h-4" />
            <span>Recibir alertas si el riesgo supera 75%</span>
          </>
        )}
      </button>

      {statusMessage && (
        <p className="text-[11px] text-center font-medium text-emerald-400 animate-fade-in">
          {statusMessage}
        </p>
      )}
    </div>
  );
};
