import { NextResponse } from "next/server";
import { MockDB } from "@/lib/db/mock-db";
import { evaluarNotificaciones } from "@/lib/notifications/push-service";

export async function POST(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const sectorId = searchParams.get("sectorId") || "sec-la-ceiba";

    // Forzar predicción de alto riesgo para prueba
    const pred = await MockDB.computeSectorPrediction(sectorId);
    pred.probabilidadFinal = 0.82;
    pred.nivelRiesgo = "high";

    const res = await evaluarNotificaciones(pred);

    return NextResponse.json({
      success: true,
      message: `Evaluación push ejecutada. Notificaciones enviadas: ${res.enviadas}`,
      details: res,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Error al probar push" },
      { status: 500 }
    );
  }
}
