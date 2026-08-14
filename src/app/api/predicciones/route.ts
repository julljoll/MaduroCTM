import { NextResponse } from "next/server";
import { MockDB } from "@/lib/db/mock-db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const sectorId = searchParams.get("sectorId");

    if (sectorId) {
      const pred = await MockDB.computeSectorPrediction(sectorId);
      return NextResponse.json({ success: true, prediction: pred });
    }

    const predictions = await MockDB.getAllPredictions();
    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      predictions,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Error al calcular predicciones" },
      { status: 500 }
    );
  }
}
