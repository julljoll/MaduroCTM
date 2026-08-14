import { webpush } from "./vapid-config";
import { MockDB } from "../db/mock-db";
import { PredictionResult } from "../types";

export async function evaluarNotificaciones(prediccion: PredictionResult): Promise<{ enviadas: number }> {
  if (prediccion.probabilidadFinal < 0.75) {
    return { enviadas: 0 };
  }

  const windowStart = prediccion.ventanaInicioEstimada
    ? new Date(prediccion.ventanaInicioEstimada).getTime()
    : Date.now() + 2 * 60 * 60 * 1000;

  const horasRestantes = (windowStart - Date.now()) / 3_600_000;

  // Condición de alerta: riesgo alto dentro de las próximas 3 horas
  if (horasRestantes > 0 && horasRestantes <= 3) {
    const suscriptores = MockDB.getSubscriptionsForSector(prediccion.sectorId);
    let enviadas = 0;

    const payload = JSON.stringify({
      title: `⚠️ Riesgo Alto de Corte: ${prediccion.sectorNombre}`,
      body: `Probabilidad ${Math.round(prediccion.probabilidadFinal * 100)}% en las próximas 3 horas. Tome previsiones.`,
      icon: "/icons/icon-192x192.svg",
      data: {
        sectorId: prediccion.sectorId,
        url: `/?sector=${prediccion.sectorId}`,
      },
    });

    for (const sub of suscriptores) {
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
        enviadas++;
      } catch (err: any) {
        console.warn(`[Push Service] Error enviando a endpoint ${sub.endpoint}:`, err?.message || err);
      }
    }

    return { enviadas };
  }

  return { enviadas: 0 };
}
