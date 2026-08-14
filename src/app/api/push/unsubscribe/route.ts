import { NextResponse } from "next/server";
import { MockDB } from "@/lib/db/mock-db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { endpoint } = body;

    if (!endpoint) {
      return NextResponse.json(
        { success: false, error: "Endpoint requerido" },
        { status: 400 }
      );
    }

    MockDB.removePushSubscription(endpoint);

    return NextResponse.json({
      success: true,
      message: "Suscripción eliminada con éxito.",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Error al desuscribir" },
      { status: 500 }
    );
  }
}
