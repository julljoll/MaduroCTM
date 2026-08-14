import { NextRequest, NextResponse } from "next/server";
import { TelegramUpdate } from "@/lib/types";
import { handleTelegramUpdate } from "@/lib/telegram/telegram-handlers";
import { telegramClient } from "@/lib/telegram/telegram-client";

export const dynamic = "force-dynamic";

const TELEGRAM_WEBHOOK_SECRET = process.env.TELEGRAM_WEBHOOK_SECRET;

/**
 * POST /api/telegram/webhook
 * Recibe eventos en tiempo real desde los servidores de Telegram.
 */
export async function POST(req: NextRequest) {
  try {
    // 1. Verificación de Seguridad Opcional (Secret Token)
    if (TELEGRAM_WEBHOOK_SECRET) {
      const incomingSecret = req.headers.get("x-telegram-bot-api-secret-token");
      if (incomingSecret !== TELEGRAM_WEBHOOK_SECRET) {
        console.warn("[Telegram Webhook] Token secreto inválido o ausente.");
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    const body: TelegramUpdate = await req.json();

    if (!body || (!body.message && !body.callback_query)) {
      return NextResponse.json({ ok: true, note: "No action required" });
    }

    // 2. Procesar la actualización
    await handleTelegramUpdate(body);

    return NextResponse.json({ ok: true });
  } catch (error: any) {
    console.error("[Telegram Webhook Error]:", error.message || error);
    // Telegram reintentará si devolvemos error 500, por lo que devolvemos 200 para evitar loops infinitos
    return NextResponse.json({ ok: true, error: error.message });
  }
}

/**
 * GET /api/telegram/webhook
 * Endpoint de diagnóstico y estado del Bot de Telegram.
 */
export async function GET(req: NextRequest) {
  const isConfigured = telegramClient.isConfigured();
  let botInfo: any = null;

  if (isConfigured) {
    const meRes = await telegramClient.getMe();
    if (meRes.ok) {
      botInfo = meRes.result;
    }
  }

  return NextResponse.json({
    status: "online",
    bot_configured: isConfigured,
    bot_username: botInfo?.username || "No configurado (Modo desarrollo / standalone)",
    bot_name: botInfo?.first_name || "Luz Quíbor Bot",
    webhook_secret_enabled: Boolean(TELEGRAM_WEBHOOK_SECRET),
    instrucciones: "Para configurar el webhook en producción, ejecuta: POST https://api.telegram.org/bot<TOKEN>/setWebhook?url=<TU_DOMINIO>/api/telegram/webhook",
  });
}
