import { NextResponse } from "next/server";
import { MockDB } from "@/lib/db/mock-db";
import { findSectorByCoords, QUIBOR_BOUNDING_BOX } from "@/lib/data/quibor-sectors";
import { evaluarNotificaciones } from "@/lib/notifications/push-service";
import { parseMapsUrlOrCoords } from "@/lib/utils/parse-maps-url";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sectorId = searchParams.get("sectorId") || undefined;
  const reports = MockDB.getRecentReports(sectorId, 120);

  return NextResponse.json({
    success: true,
    total: reports.length,
    reports,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    let { lat, lng, tipo, descripcion, device_hash, maps_url, metodo_ubicacion } = body;

    // Si viene maps_url y no vienen coordenadas o queremos validar la URL
    if (maps_url && (!lat || !lng)) {
      const parsed = parseMapsUrlOrCoords(maps_url);
      if (parsed) {
        lat = parsed.lat;
        lng = parsed.lng;
        metodo_ubicacion = "maps_url";
      }
    }

    // Validación 1: Campos obligatorios
    if (!lat || !lng || !tipo || !device_hash) {
      return NextResponse.json(
        { success: false, error: "Faltan campos requeridos (lat, lng, tipo, device_hash)" },
        { status: 400 }
      );
    }

    // Validación 2: Tipo de reporte válido
    if (!["corte_inicio", "corte_fin", "parpadeo"].includes(tipo)) {
      return NextResponse.json(
        { success: false, error: "Tipo de reporte inválido" },
        { status: 400 }
      );
    }

    // Validación 3: Geográfica (Municipio Jiménez / Quíbor)
    if (
      lat < QUIBOR_BOUNDING_BOX.minLat ||
      lat > QUIBOR_BOUNDING_BOX.maxLat ||
      lng < QUIBOR_BOUNDING_BOX.minLng ||
      lng > QUIBOR_BOUNDING_BOX.maxLng
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Ubicación fuera de los límites del Municipio Jiménez (Quíbor).",
        },
        { status: 400 }
      );
    }

    // Validación 4: Antifraude - Rate limiting (1 reporte por dispositivo cada 10 min)
    const allowed = MockDB.checkRateLimit(device_hash);
    if (!allowed) {
      return NextResponse.json(
        {
          success: false,
          error: "Has enviado un reporte recientemente. Por favor espera 10 minutos para enviar otro.",
        },
        { status: 429 }
      );
    }

    // Cruce geoespacial automático: encontrar sector
    const sector = findSectorByCoords(lat, lng) || MockDB.getSectors()[0]; // Fallback al centro si cae en borde

    // Inserción de reporte
    const savedReport = MockDB.addReport({
      sector_id: sector.properties.id,
      lat,
      lng,
      tipo,
      descripcion,
      device_hash,
      maps_url,
      metodo_ubicacion: metodo_ubicacion || (maps_url ? "maps_url" : "gps_auto"),
    });

    // Recalcular predicción para el sector afectado
    const updatedPrediction = await MockDB.computeSectorPrediction(sector.properties.id);

    // Evaluar si se debe disparar una notificación push
    evaluarNotificaciones(updatedPrediction).catch((e) =>
      console.warn("Error en evaluarNotificaciones:", e)
    );

    return NextResponse.json(
      {
        success: true,
        message: "Reporte comunitario registrado exitosamente.",
        report: savedReport,
        sector: sector.properties,
        updatedPrediction,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Error al procesar reporte" },
      { status: 500 }
    );
  }
}
