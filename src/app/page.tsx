"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { MapWrapper } from "@/components/map/MapWrapper";
import { SectorDetailDrawer } from "@/components/dashboard/SectorDetailDrawer";
import { ReportModal } from "@/components/dashboard/ReportModal";
import { LegendBar } from "@/components/dashboard/LegendBar";
import { InfoModal } from "@/components/dashboard/InfoModal";
import { QUIBOR_SECTORS } from "@/lib/data/quibor-sectors";
import { SectorGeoJSON, PredictionResult } from "@/lib/types";

export default function Home() {
  const [sectors, setSectors] = useState<SectorGeoJSON[]>(QUIBOR_SECTORS);
  const [predictions, setPredictions] = useState<PredictionResult[]>([]);
  const [selectedSectorId, setSelectedSectorId] = useState<string | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const res = await fetch("/api/sectores");
      const data = await res.json();
      if (data.sectors) {
        setSectors(data.sectors);
      }
      if (data.predictions) {
        setPredictions(data.predictions);
      }
    } catch (err) {
      console.error("Error al cargar datos:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // Auto-refresco cada 60 segundos
    const interval = setInterval(loadData, 60000);
    return () => clearInterval(interval);
  }, []);

  const selectedPrediction = selectedSectorId
    ? predictions.find((p) => p.sectorId === selectedSectorId) || null
    : null;

  return (
    <main className="relative w-full h-[100dvh] overflow-hidden bg-slate-950">
      {/* Floating Header */}
      <Header
        onOpenReport={() => setIsReportModalOpen(true)}
        onOpenInfo={() => setIsInfoModalOpen(true)}
      />

      {/* Main Full-Screen Map */}
      <div className="absolute inset-0 w-full h-full z-0">
        <MapWrapper
          sectors={sectors}
          predictions={predictions}
          selectedSectorId={selectedSectorId}
          onSelectSector={(sectorId) => setSelectedSectorId(sectorId)}
        />
      </div>

      {/* Floating Legend / Counter Bar */}
      <LegendBar predictions={predictions} />

      {/* Sector Detail Drawer */}
      <SectorDetailDrawer
        prediction={selectedPrediction}
        onClose={() => setSelectedSectorId(null)}
        onOpenReportForSector={(sectorId) => {
          setSelectedSectorId(sectorId);
          setIsReportModalOpen(true);
        }}
      />

      {/* 1-Tap Citizen Report Modal */}
      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        defaultSectorId={selectedSectorId || undefined}
        onReportSubmitted={() => {
          loadData();
        }}
      />

      {/* Technical Architecture Info Modal */}
      <InfoModal
        isOpen={isInfoModalOpen}
        onClose={() => setIsInfoModalOpen(false)}
      />
    </main>
  );
}
