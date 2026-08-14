"use client";

import React from "react";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import { SectorGeoJSON, PredictionResult } from "@/lib/types";

const QuiborMapDynamic = dynamic(() => import("./QuiborMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[100vh] bg-slate-950 flex flex-col items-center justify-center text-slate-400 gap-3">
      <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
      <p className="text-xs font-semibold tracking-wide">Cargando sectores de Quíbor...</p>
    </div>
  ),
});

interface MapWrapperProps {
  sectors: SectorGeoJSON[];
  predictions: PredictionResult[];
  selectedSectorId: string | null;
  onSelectSector: (sectorId: string) => void;
}

export const MapWrapper: React.FC<MapWrapperProps> = (props) => {
  return <QuiborMapDynamic {...props} />;
};
