import { NextResponse } from "next/server";
import { MockDB } from "@/lib/db/mock-db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { sector_id, subscription } = body;

    if (!sector_id || !subscription || !subscription.endpoint) {
      return NextResponse.json(
        { success: false, error: "Datos de suscripción incompletos" },
        { status: 400 }
      );
    }

    const saved = MockDB.addPushSubscription({
      sector_id,
      endpoint: subscription.endpoint,
      auth_key: subscription.keys?.auth || "",
      p256dh_key: subscription.keys?.p256dh || "",
    });

    return NextResponse.json({
      success: true,
      message: "Suscripción a alertas registrada.",
      subscription: saved,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Error al suscribir" },
      { status: 500 }
    );
  }
}
