import { webpush } from "./vapid-config";
import { MockDB } from "../db/mock-db";
import { PredictionResult } from "../types";
import { telegramClient } from "../telegram/telegram-client";

const TELEGRAM_CHANNEL_ID = process.env.TELEGRAM_CHANNEL_ID;
const WEB_APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://quibor-electricidad.app";

/**
 * Evalúa las condiciones de alerta (Riesgo ≥ 75% en ≤ 3 horas) y despacha
 * notificaciones simultáneas por Web Push (navegador) y Telegram Bot / Canal.
 */
export async function evaluarNotificaciones(
  prediccion: PredictionResult
): Promise<{ enviadasWebPush: number; enviadasTelegram: number }> {
  if (prediccion.probabilidadFinal < 0.75) {
    return { enviadasWebPush: 0, enviadasTelegram: 0 };
  }

  const windowStart = prediccion.ventanaInicioEstimada
    ? new Date(prediccion.ventanaInicioEstimada).getTime()
    : Date.now() + 2 * 60 * 60 * 1000;

  const horasRestantes = (windowStart - Date.now()) / 3_600_000;

  // Condición de alerta: riesgo alto dentro de las próximas 3 horas
  if (horasRestantes > 0 && horasRestantes <= 3) {
    let enviadasWebPush = 0;
    let enviadasTelegram = 0;
    const probPercent = Math.round(prediccion.probabilidadFinal * 100);

    // 1. Despacho Web Push (Navegador)
    const webSuscriptores = MockDB.getSubscriptionsForSector(prediccion.sectorId);
    const payload = JSON.stringify({
      title: `⚠️ Riesgo Alto de Corte: ${prediccion.sectorNombre}`,
      body: `Probabilidad ${probPercent}% en las próximas 3 horas. Tome previsiones.`,
      icon: "/icons/icon-192x192.svg",
      data: {
        sectorId: prediccion.sectorId,
        url: `/?sector=${prediccion.sectorId}`,
      },
    });

    for (const sub of webSuscriptores) {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: {
              auth: sub.auth_key,
              p256dh: sub.p256dh_key,
            },
          },
          payload
        );
        enviadasWebPush++;
      } catch (err: any) {
        console.warn(`[Push Service] Error enviando a endpoint ${sub.endpoint}:`, err?.message || err);
      }
    }

    // 2. Despacho Telegram a Chats Privados Suscritos
    const tgSuscriptores = MockDB.getTelegramSubscriptionsForSector(prediccion.sectorId);
    const tgMessage =
      `⚠️ <b>ALERTA PROACTIVA: Riesgo Alto de Corte Eléctrico</b>\n\n` +
      `• <b>Sector:</b> ${prediccion.sectorNombre}\n` +
      `• <b>Probabilidad Estimada:</b> <b>${probPercent}%</b>\n` +
      `• <b>Ventana Prevista:</b> Próximas 3 horas\n\n` +
      `💡 <i>"${prediccion.justificacion || "Patrón de alta inestabilidad detectado."}"</i>\n\n` +
      `<b>Recomendaciones:</b> Cargar dispositivos móviles, respaldar baterías y desconectar electrodomésticos sensibles.`;

    const tgReplyMarkup = {
      inline_keyboard: [
        [
          { text: "📊 Ver Curva en Tiempo Real", callback_data: `predict_sector:${prediccion.sectorId}` },
          { text: "🌐 Abrir Mapa PWA", url: `${WEB_APP_URL}/?sector=${prediccion.sectorId}` },
        ],
      ],
    };

    for (const sub of tgSuscriptores) {
      const res = await telegramClient.sendMessage(sub.chat_id, tgMessage, {
        reply_markup: tgReplyMarkup,
      });
      if (res.ok) enviadasTelegram++;
    }

    // 3. Despacho opcional a Canal Comunitario Público
    if (TELEGRAM_CHANNEL_ID) {
      await telegramClient.sendMessage(TELEGRAM_CHANNEL_ID, tgMessage, {
        reply_markup: tgReplyMarkup,
      });
    }

    return { enviadasWebPush, enviadasTelegram };
  }

  return { enviadasWebPush: 0, enviadasTelegram: 0 };
}
