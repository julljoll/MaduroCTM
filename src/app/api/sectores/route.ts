import { NextResponse } from "next/server";
import { MockDB } from "@/lib/db/mock-db";

export async function GET() {
  try {
    const sectors = MockDB.getSectors();
    const predictions = await MockDB.getAllPredictions();

    const enriched = sectors.map((sector) => {
      const pred = predictions.find((p) => p.sectorId === sector.properties.id);
      return {
        ...sector,
        properties: {
          ...sector.properties,
          prediction: pred || null,
        },
      };
    });

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      sectors: enriched,
      predictions,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Error al obtener sectores" },
      { status: 500 }
    );
  }
}
