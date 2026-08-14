"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  ZapOff,
  Activity,
  Zap,
  MapPin,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Radio,
  Navigation,
  Link as LinkIcon,
  ExternalLink,
  Info,
  Check,
  Compass,
} from "lucide-react";
import { ReportType } from "@/lib/types";
import { QUIBOR_SECTORS, findSectorByCoords, QUIBOR_BOUNDING_BOX } from "@/lib/data/quibor-sectors";
import { getAnonymousDeviceHash } from "@/lib/security/device-fingerprint";
import { parseMapsUrlOrCoords } from "@/lib/utils/parse-maps-url";

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultSectorId?: string;
  onReportSubmitted?: () => void;
}

type LocationMode = "gps" | "maps_url";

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
  const [locationMode, setLocationMode] = useState<LocationMode>("gps");
  const [mapsUrlInput, setMapsUrlInput] = useState("");
  const [locating, setLocating] = useState(false);
  const [locationStatus, setLocationStatus] = useState<string>("");
  const [locationError, setLocationError] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
      setLocationError(null);
      setSuccessMsg(null);
      setMapsUrlInput("");
      detectLocation();
    }
  }, [isOpen]);

  // Actualizar sector si cambia defaultSectorId
  useEffect(() => {
    if (defaultSectorId) {
      setSelectedSectorId(defaultSectorId);
    }
  }, [defaultSectorId]);

  // Función robusta para detección GPS con fallback y soporte HTTPS/Vercel en móviles
  const detectLocation = () => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setLocationStatus("Geolocalización no soportada en este navegador.");
      setLocationError("Tu navegador no soporta GPS. Puedes pegar un enlace de Google Maps.");
      return;
    }

    setLocating(true);
    setLocationError(null);
    setLocationStatus("Sincronizando satélites GPS...");

    // Intentar primero con alta precisión
    navigator.geolocation.getCurrentPosition(
      (position) => {
        handleGpsSuccess(position.coords.latitude, position.coords.longitude);
      },
      (err) => {
        console.warn("GPS High Accuracy falló, intentando modo balanceado:", err);
        // Segundo intento: modo balanceado con timeout extendido
        navigator.geolocation.getCurrentPosition(
          (position) => {
            handleGpsSuccess(position.coords.latitude, position.coords.longitude);
          },
          (fallbackErr) => {
            setLocating(false);
            handleGpsError(fallbackErr);
          },
          { timeout: 15000, enableHighAccuracy: false, maximumAge: 30000 }
        );
      },
      { timeout: 12000, enableHighAccuracy: true, maximumAge: 10000 }
    );
  };

  const handleGpsSuccess = (latitude: number, longitude: number) => {
    setCoords({ lat: latitude, lng: longitude });
    setLocating(false);
    setLocationError(null);

    // Auto-cruce de sector geográfico
    const matched = findSectorByCoords(latitude, longitude);
    if (matched) {
      setSelectedSectorId(matched.properties.id);
      setLocationStatus(`📍 Ubicación validada: ${matched.properties.nombre}`);
    } else {
      // Verificar si está dentro de la caja de Quíbor
      const inQuibor =
        latitude >= QUIBOR_BOUNDING_BOX.minLat &&
        latitude <= QUIBOR_BOUNDING_BOX.maxLat &&
        longitude >= QUIBOR_BOUNDING_BOX.minLng &&
        longitude <= QUIBOR_BOUNDING_BOX.maxLng;

      if (inQuibor) {
        setLocationStatus("📍 GPS fijado en Municipio Jiménez (Sector asignado)");
      } else {
        setLocationStatus("⚠️ GPS fuera de Quíbor. Selecciona tu sector manualmente.");
      }
    }
  };

  const handleGpsError = (err: GeolocationPositionError) => {
    let msg = "No se pudo obtener el GPS exacto.";
    if (err.code === 1) {
      msg = "🔒 Permiso de ubicación no concedido en tu navegador. Actívalo en la configuración o pega un enlace de Google Maps.";
    } else if (err.code === 2) {
      msg = "📡 Señal de ubicación no disponible en tu teléfono.";
    } else if (err.code === 3) {
      msg = "⏳ Tiempo de espera agotado al buscar satélites GPS.";
    }
    setLocationError(msg);
    setLocationStatus("Selecciona tu sector o adjunta un enlace de Maps.");

    // Fallback: Centro de Quíbor si no hay coords previas
    if (!coords) {
      setCoords({ lat: 9.9286, lng: -69.6201 });
    }
  };

  // Procesar entrada de enlace de Google Maps estilo WhatsApp
  const handleMapsUrlChange = (value: string) => {
    setMapsUrlInput(value);
    if (!value.trim()) return;

    const parsed = parseMapsUrlOrCoords(value);
    if (parsed) {
      setCoords({ lat: parsed.lat, lng: parsed.lng });
      const matched = findSectorByCoords(parsed.lat, parsed.lng);
      if (matched) {
        setSelectedSectorId(matched.properties.id);
        setLocationStatus(`📍 Coordenadas de Maps vinculadas: ${matched.properties.nombre}`);
      } else {
        setLocationStatus(`📍 Coordenadas vinculadas: ${parsed.formatted}`);
      }
      setLocationError(null);
    }
  };

  if (!isOpen) return null;

  const currentSector = QUIBOR_SECTORS.find((s) => s.properties.id === selectedSectorId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const deviceHash = await getAnonymousDeviceHash();
      const payloadCoords = coords || {
        lat: currentSector?.properties.center[0] || 9.9286,
        lng: currentSector?.properties.center[1] || -69.6201,
      };

      const res = await fetch("/api/reportes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lat: payloadCoords.lat,
          lng: payloadCoords.lng,
          tipo: selectedType,
          descripcion: description.trim() || undefined,
          device_hash: deviceHash,
          maps_url: locationMode === "maps_url" && mapsUrlInput ? mapsUrlInput.trim() : undefined,
          metodo_ubicacion: locationMode === "maps_url" ? "maps_url" : "gps_auto",
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Error al registrar el reporte.");
      }

      setSuccessMsg("¡Reporte recibido con éxito! Predicción comunitaria actualizada.");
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
    <div className="fixed inset-0 z-[1200] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-white/10 rounded-t-3xl sm:rounded-3xl w-full max-w-lg p-5 sm:p-6 shadow-2xl text-white relative max-h-[92vh] sm:max-h-[90vh] overflow-y-auto animate-slide-up">
        {/* Grabber para móviles */}
        <div className="w-12 h-1.5 bg-white/20 rounded-full mx-auto mb-3 sm:hidden" />

        {/* Botón Cerrar */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2.5 rounded-full bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white transition-colors"
          aria-label="Cerrar modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Encabezado del Modal */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0 shadow-lg shadow-amber-500/10">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold tracking-tight text-white flex items-center gap-2">
              Reporte Ciudadano 1-Tap
            </h2>
            <p className="text-xs text-slate-400">
              Notifica a los vecinos de Quíbor sobre el estado del fluido eléctrico.
            </p>
          </div>
        </div>

        {successMsg ? (
          <div className="py-10 text-center space-y-4 animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/40 shadow-lg shadow-emerald-500/20">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="text-lg font-bold text-emerald-300">{successMsg}</h3>
            <p className="text-xs text-slate-400 max-w-xs mx-auto">
              Tu reporte ha recalculado la probabilidad de corte para tu sector.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 3 Opciones Principales de Estado Eléctrico */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                1. ¿Qué está ocurriendo en tu zona?
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedType("corte_inicio")}
                  className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all min-h-[90px] ${
                    selectedType === "corte_inicio"
                      ? "bg-red-500/25 border-red-500 text-red-200 shadow-lg shadow-red-500/20 scale-[1.02] ring-1 ring-red-400"
                      : "glass-card border-white/10 text-slate-300 hover:border-white/20 active:scale-95"
                  }`}
                >
                  <ZapOff className="w-6 h-6 mb-1 text-red-400 shrink-0" />
                  <div>
                    <span className="text-xs font-bold block leading-tight">Sin Luz</span>
                    <span className="text-[10px] text-red-300/80">Corte activo</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedType("parpadeo")}
                  className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all min-h-[90px] ${
                    selectedType === "parpadeo"
                      ? "bg-yellow-500/25 border-yellow-500 text-yellow-200 shadow-lg shadow-yellow-500/20 scale-[1.02] ring-1 ring-yellow-400"
                      : "glass-card border-white/10 text-slate-300 hover:border-white/20 active:scale-95"
                  }`}
                >
                  <Activity className="w-6 h-6 mb-1 text-yellow-400 shrink-0" />
                  <div>
                    <span className="text-xs font-bold block leading-tight">Parpadeo</span>
                    <span className="text-[10px] text-yellow-300/80">Bajón voltaje</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedType("corte_fin")}
                  className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all min-h-[90px] ${
                    selectedType === "corte_fin"
                      ? "bg-emerald-500/25 border-emerald-500 text-emerald-200 shadow-lg shadow-emerald-500/20 scale-[1.02] ring-1 ring-emerald-400"
                      : "glass-card border-white/10 text-slate-300 hover:border-white/20 active:scale-95"
                  }`}
                >
                  <Zap className="w-6 h-6 mb-1 text-emerald-400 shrink-0" />
                  <div>
                    <span className="text-xs font-bold block leading-tight">Llegó la Luz</span>
                    <span className="text-[10px] text-emerald-300/80">Restablecido</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Selector de Sector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                  2. Sector de Quíbor
                </span>
                {currentSector && (
                  <span className="text-[11px] text-cyan-400 font-semibold lowercase">
                    {currentSector.properties.poblacion_estimada.toLocaleString()} hab.
                  </span>
                )}
              </label>

              <select
                value={selectedSectorId}
                onChange={(e) => setSelectedSectorId(e.target.value)}
                className="w-full bg-slate-800/90 border border-white/15 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-colors"
              >
                {Array.from(new Set(QUIBOR_SECTORS.map((s) => s.properties.parroquia || "Municipio Jiménez"))).map((parroquia) => (
                  <optgroup key={parroquia} label={`Pquia. ${parroquia}`} className="bg-slate-950 font-bold text-amber-400">
                    {QUIBOR_SECTORS.filter((s) => (s.properties.parroquia || "Municipio Jiménez") === parroquia).map((s) => (
                      <option key={s.properties.id} value={s.properties.id} className="bg-slate-900 font-normal text-white py-1">
                        {s.properties.nombre}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            {/* SECCIÓN DE UBICACIÓN ESTILO WHATSAPP (GPS / GOOGLE MAPS) */}
            <div className="glass-card rounded-2xl p-3.5 border border-white/10 space-y-2.5 bg-slate-950/60">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-cyan-400" />
                  3. Validación de Ubicación
                </span>

                {/* Tabs GPS vs Link de Google Maps */}
                <div className="flex items-center bg-slate-900 rounded-xl p-0.5 border border-white/10 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setLocationMode("gps")}
                    className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 transition-all ${
                      locationMode === "gps"
                        ? "bg-cyan-500 text-slate-950 shadow-md"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <Navigation className="w-3 h-3" />
                    GPS Móvil
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocationMode("maps_url")}
                    className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 transition-all ${
                      locationMode === "maps_url"
                        ? "bg-cyan-500 text-slate-950 shadow-md"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <LinkIcon className="w-3 h-3" />
                    Google Maps
                  </button>
                </div>
              </div>

              {locationMode === "gps" ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs bg-slate-900/90 rounded-xl p-2.5 border border-white/5">
                    <div className="flex items-center gap-2 overflow-hidden">
                      {locating ? (
                        <Loader2 className="w-4 h-4 text-cyan-400 animate-spin shrink-0" />
                      ) : coords ? (
                        <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                      )}
                      <span className="text-[11px] text-slate-300 truncate">
                        {locating
                          ? "Sincronizando satélites GPS..."
                          : coords
                          ? `${coords.lat.toFixed(4)}°N, ${Math.abs(coords.lng).toFixed(4)}°W`
                          : "Sin coordenadas GPS"}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={detectLocation}
                      disabled={locating}
                      className="px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/20 text-[11px] font-bold shrink-0 flex items-center gap-1 active:scale-95 transition-all"
                    >
                      {locating ? <Loader2 className="w-3 h-3 animate-spin" /> : "Reintentar GPS"}
                    </button>
                  </div>

                  {locationError && (
                    <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px] flex items-start gap-2">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <span>{locationError}</span>
                    </div>
                  )}
                </div>
              ) : (
                /* Tab Google Maps (Estilo WhatsApp adjuntar ubicación) */
                <div className="space-y-2">
                  <div className="relative">
                    <input
                      type="text"
                      value={mapsUrlInput}
                      onChange={(e) => handleMapsUrlChange(e.target.value)}
                      placeholder="Pega enlace de Google Maps o WhatsApp (ej. https://maps.app.goo.gl/...)"
                      className="w-full bg-slate-900/90 border border-white/15 rounded-xl px-3 py-2.5 pl-8 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-colors"
                    />
                    <LinkIcon className="w-3.5 h-3.5 text-cyan-400 absolute left-2.5 top-3.5" />
                  </div>

                  <p className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Info className="w-3 h-3 text-cyan-400 shrink-0" />
                    En Google Maps o WhatsApp: toca &ldquo;Compartir ubicación&rdquo; y pega el enlace aquí.
                  </p>

                  {coords && (
                    <div className="flex items-center justify-between text-[11px] bg-slate-900/80 rounded-xl px-3 py-2 border border-cyan-500/20">
                      <span className="text-emerald-400 font-semibold flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        Coordenadas: {coords.lat.toFixed(4)}°N, {Math.abs(coords.lng).toFixed(4)}°W
                      </span>
                      <a
                        href={`https://www.google.com/maps?q=${coords.lat},${coords.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-400 hover:underline flex items-center gap-0.5 text-[10px]"
                      >
                        Ver <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  )}
                </div>
              )}

              {/* Vista previa / Status visual de la ubicación */}
              {locationStatus && (
                <p className="text-[11px] text-slate-300 font-medium px-1">
                  {locationStatus}
                </p>
              )}
            </div>

            {/* Detalle o comentario adicional */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                4. Detalle adicional (opcional)
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ej. Explotó un transformador, poste caído, calle comercio..."
                maxLength={100}
                className="w-full bg-slate-800/90 border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
              />
            </div>

            {/* Mensaje de Error General */}
            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-start gap-2 animate-fade-in">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Botón de Enviar Reporte */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-400 active:scale-[0.98] text-slate-950 font-black text-sm shadow-xl shadow-amber-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Registrando señal en Quíbor...</span>
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5 fill-slate-950 stroke-slate-950" />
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
