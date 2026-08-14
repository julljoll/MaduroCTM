"use client";

import React, { useEffect } from "react";
import { MapContainer, TileLayer, Circle, CircleMarker, Tooltip, useMap } from "react-leaflet";
import { SectorGeoJSON, PredictionResult } from "@/lib/types";
import { QUIBOR_CENTER } from "@/lib/data/quibor-sectors";

interface QuiborMapProps {
  sectors: SectorGeoJSON[];
  predictions: PredictionResult[];
  selectedSectorId: string | null;
  onSelectSector: (sectorId: string) => void;
}

// Controlador para recentrar el mapa suavemente
const MapController: React.FC<{ center: [number, number]; zoom?: number }> = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom || map.getZoom(), { duration: 0.8 });
  }, [center, zoom, map]);
  return null;
};

export const QuiborMap: React.FC<QuiborMapProps> = ({
  sectors,
  predictions,
  selectedSectorId,
  onSelectSector,
}) => {
  const selectedSector = sectors.find((s) => s.properties.id === selectedSectorId);
  const activeCenter: [number, number] = selectedSector
    ? selectedSector.properties.center
    : QUIBOR_CENTER;

  return (
    <div className="relative w-full h-full min-h-[100dvh]">
      <MapContainer
        center={QUIBOR_CENTER}
        zoom={12}
        minZoom={10}
        maxZoom={17}
        scrollWheelZoom={true}
        className="w-full h-full z-0"
        zoomControl={false}
      >
        <MapController center={activeCenter} zoom={selectedSector ? 14 : 12} />

        {/* Capa de Mapa Base (OpenStreetMap con filtro dark vía CSS) */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxNativeZoom={19}
        />

        {/* Renderizado de Geocercas Circulares de Localidades del Municipio Jiménez */}
        {sectors.map((sector) => {
          const pred = predictions.find((p) => p.sectorId === sector.properties.id);
          const isSelected = selectedSectorId === sector.properties.id;

          const centerLat = sector.properties.center[0];
          const centerLng = sector.properties.center[1];
          const radiusMeters = sector.properties.radius || 900;

          const fillColor = pred?.colorRgba || "rgba(34, 197, 94, 0.35)";
          const strokeColor = pred?.colorHex || "#22c55e";
          const probValue = pred ? Math.round(pred.probabilidadFinal * 100) : 0;
          const isHighRisk = pred ? pred.probabilidadFinal >= 0.75 : false;

          return (
            <React.Fragment key={sector.properties.id}>
              {/* Círculo Principal de Cobertura Geográfica */}
              <Circle
                center={[centerLat, centerLng]}
                radius={radiusMeters}
                pathOptions={{
                  color: strokeColor,
                  weight: isSelected ? 3.5 : isHighRisk ? 2.5 : 1.8,
                  fillColor: fillColor,
                  fillOpacity: isSelected ? 0.65 : isHighRisk ? 0.55 : 0.40,
                  dashArray: isSelected ? "6 6" : undefined,
                }}
                eventHandlers={{
                  click: () => onSelectSector(sector.properties.id),
                }}
              >
                <Tooltip sticky direction="top" className="custom-leaflet-tooltip">
                  <div className="bg-slate-950/95 border border-white/20 p-2.5 rounded-xl text-white shadow-2xl backdrop-blur-md min-w-[170px]">
                    <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-1.5 mb-1.5">
                      <p className="font-bold text-xs flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 ring-2 ring-white/20"
                          style={{ backgroundColor: strokeColor }}
                        />
                        {sector.properties.nombre}
                      </p>
                    </div>

                    {sector.properties.parroquia && (
                      <p className="text-[10px] text-cyan-400 font-semibold mb-1">
                        Pquia. {sector.properties.parroquia}
                      </p>
                    )}

                    <div className="flex items-center justify-between gap-3 text-[11px]">
                      <span className="text-slate-400">Riesgo 3h:</span>
                      <span className="font-extrabold text-sm" style={{ color: strokeColor }}>
                        {probValue}%
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400 mt-1">
                      <span>Población:</span>
                      <span className="font-medium text-slate-200">
                        {sector.properties.poblacion_estimada.toLocaleString()} hab.
                      </span>
                    </div>

                    {pred?.justificacion && (
                      <p className="text-[10px] text-slate-300 mt-1.5 italic border-t border-white/5 pt-1 line-clamp-2">
                        &ldquo;{pred.justificacion}&rdquo;
                      </p>
                    )}
                  </div>
                </Tooltip>
              </Circle>

              {/* Punto Central de Referencia con Pulso */}
              <CircleMarker
                center={[centerLat, centerLng]}
                radius={isSelected ? 6 : isHighRisk ? 5 : 4}
                pathOptions={{
                  color: "#ffffff",
                  weight: 1.5,
                  fillColor: strokeColor,
                  fillOpacity: 1,
                }}
                eventHandlers={{
                  click: () => onSelectSector(sector.properties.id),
                }}
              />
            </React.Fragment>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default QuiborMap;
