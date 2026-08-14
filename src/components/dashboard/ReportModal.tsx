"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  ZapOff,
  Activity,
  Zap,
  MapPin,
  Loader2,
  CheckCircle,
  AlertCircle,
  Radio,
} from "lucide-react";
import { ReportType } from "@/lib/types";
import { QUIBOR_SECTORS, findSectorByCoords } from "@/lib/data/quibor-sectors";
import { getAnonymousDeviceHash } from "@/lib/security/device-fingerprint";

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultSectorId?: string;
  onReportSubmitted?: () => void;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  onClose,
  defaultSectorId,
  onReportSubmitted,
}) => {
  const [selectedType, setSelectedType] = useState<ReportType>("corte_inicio");
  const [selectedSectorId, setSelectedSectorId] = useState<string>(
    defaultSectorId || QUIBOR_SECTORS[0].properties.id
  );
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationStatus, setLocationStatus] = useState<string>("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
      setSuccessMsg(null);
      detectLocation();
    }
  }, [isOpen]);

  const detectLocation = () => {
    if (!("geolocation" in navigator)) {
      setLocationStatus("Geolocalización no soportada por el navegador");
      return;
    }

    setLocating(true);
    setLocationStatus("Detectando coordenadas GPS...");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCoords({ lat: latitude, lng: longitude });
        setLocating(false);

        // Auto cruce de sector
        const matched = findSectorByCoords(latitude, longitude);
        if (matched) {
          setSelectedSectorId(matched.properties.id);
          setLocationStatus(`📍 GPS Ubicado en: ${matched.properties.nombre}`);
        } else {
          setLocationStatus("📍 GPS ubicado (Sector asignado manualmente)");
        }
      },
      (err) => {
        setLocating(false);
        setLocationStatus("No se pudo obtener GPS exacto. Seleccione su sector.");
        // Coordenadas por defecto centro de Quíbor
        setCoords({ lat: 9.9286, lng: -69.6201 });
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const deviceHash = await getAnonymousDeviceHash();
      const payloadCoords = coords || { lat: 9.9286, lng: -69.6201 };

      const res = await fetch("/api/reportes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lat: payloadCoords.lat,
          lng: payloadCoords.lng,
          tipo: selectedType,
          descripcion: description.trim() || undefined,
          device_hash: deviceHash,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Error al enviar el reporte.");
      }

      setSuccessMsg("¡Reporte recibido! El mapa y las predicciones han sido actualizados.");
      if (onReportSubmitted) onReportSubmitted();

      setTimeout(() => {
        onClose();
        setSuccessMsg(null);
      }, 2000);
    } catch (err: any) {
      setErrorMsg(err.message || "Error al enviar el reporte.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1200] flex items-center justify-center p-3 bg-black/70 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-white/10 rounded-3xl w-full max-w-lg p-5 sm:p-6 shadow-2xl text-white relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Title */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight">Reporte Ciudadano en 1-Tap</h2>
            <p className="text-xs text-slate-400">
              Notifica el estado eléctrico en tu zona para alertar a la comunidad.
            </p>
          </div>
        </div>

        {successMsg ? (
          <div className="py-8 text-center space-y-3 animate-fade-in">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h3 className="text-base font-bold text-emerald-300">{successMsg}</h3>
            <p className="text-xs text-slate-400">Gracias por colaborar con la red de Quíbor.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 3 Report Type Option Cards */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setSelectedType("corte_inicio")}
                className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                  selectedType === "corte_inicio"
                    ? "bg-red-500/20 border-red-500 text-red-300 shadow-lg shadow-red-500/10 scale-[1.02]"
                    : "glass-card border-white/10 text-slate-300 hover:border-white/20"
                }`}
              >
                <ZapOff className="w-5 h-5 mb-2 text-red-400" />
                <span className="text-xs font-bold leading-tight">Sin Luz (Corte)</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedType("parpadeo")}
                className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                  selectedType === "parpadeo"
                    ? "bg-yellow-500/20 border-yellow-500 text-yellow-300 shadow-lg shadow-yellow-500/10 scale-[1.02]"
                    : "glass-card border-white/10 text-slate-300 hover:border-white/20"
                }`}
              >
                <Activity className="w-5 h-5 mb-2 text-yellow-400" />
                <span className="text-xs font-bold leading-tight">Parpadeo / Bajón</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedType("corte_fin")}
                className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                  selectedType === "corte_fin"
                    ? "bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-lg shadow-emerald-500/10 scale-[1.02]"
                    : "glass-card border-white/10 text-slate-300 hover:border-white/20"
                }`}
              >
                <Zap className="w-5 h-5 mb-2 text-emerald-400" />
                <span className="text-xs font-bold leading-tight">Llegó la Luz</span>
              </button>
            </div>

            {/* Location / Sector Selector */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <label className="font-semibold flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                  Sector de Quíbor
                </label>
                <button
                  type="button"
                  onClick={detectLocation}
                  disabled={locating}
                  className="text-[11px] text-amber-400 hover:underline flex items-center gap-1"
                >
                  {locating ? <Loader2 className="w-3 h-3 animate-spin" /> : "Reintentar GPS"}
                </button>
              </div>

              <select
                value={selectedSectorId}
                onChange={(e) => setSelectedSectorId(e.target.value)}
                className="w-full bg-slate-800/90 border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
              >
                {Array.from(new Set(QUIBOR_SECTORS.map((s) => s.properties.parroquia || "Municipio Jiménez"))).map((parroquia) => (
                  <optgroup key={parroquia} label={`Pquia. ${parroquia}`} className="bg-slate-950 font-bold text-amber-400">
                    {QUIBOR_SECTORS.filter((s) => (s.properties.parroquia || "Municipio Jiménez") === parroquia).map((s) => (
                      <option key={s.properties.id} value={s.properties.id} className="bg-slate-900 font-normal text-white">
                        {s.properties.nombre} ({s.properties.poblacion_estimada.toLocaleString()} hab.)
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>

              {locationStatus && (
                <p className="text-[11px] text-slate-400 font-medium">{locationStatus}</p>
              )}
            </div>

            {/* Optional Comment */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">
                Detalle adicional (opcional)
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ej. Explotó un transformador cerca de la plaza..."
                maxLength={100}
                className="w-full bg-slate-800/90 border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* Error Message Alert */}
            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-start gap-2 animate-fade-in">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-[0.98] text-slate-950 font-bold text-sm shadow-xl shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Registrando señal...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 fill-slate-950" />
                  <span>Enviar Reporte Comunitario</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
