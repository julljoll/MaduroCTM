import { TelegramUpdate, ReportType } from "../types";
import { telegramClient } from "./telegram-client";
import { MockDB } from "../db/mock-db";
import { QUIBOR_SECTORS, findSectorByCoords } from "../data/quibor-sectors";

const WEB_APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://quibor-electricidad.app";

/**
 * Procesa y responde a cualquier actualización recibida desde el Webhook de Telegram.
 */
export async function handleTelegramUpdate(update: TelegramUpdate): Promise<void> {
  try {
    // 1. Manejo de Mensajes de Texto, Ubicación y Contacto
    if (update.message) {
      await handleIncomingMessage(update.message);
      return;
    }

    // 2. Manejo de Pulsaciones en Botones Interactivos (Inline Keyboards)
    if (update.callback_query) {
      await handleCallbackQuery(update.callback_query);
      return;
    }
  } catch (error: any) {
    console.error("[TelegramHandler] Error procesando update:", error.message || error);
  }
}

/**
 * Manejador principal de mensajes
 */
async function handleIncomingMessage(message: NonNullable<TelegramUpdate["message"]>): Promise<void> {
  const chatId = message.chat.id;
  const text = message.text?.trim();

  // A. Mensaje con Ubicación GPS compartida
  if (message.location) {
    const { latitude, longitude } = message.location;
    const sector = findSectorByCoords(latitude, longitude);

    if (sector) {
      await telegramClient.sendMessage(
        chatId,
        `📍 <b>Ubicación Detectada:</b> ${sector.properties.nombre} (${sector.properties.parroquia || "Quíbor"})\n\n¿Qué deseas reportar en este sector?`,
        {
          reply_markup: {
            inline_keyboard: [
              [
                { text: "🔴 Sin Luz (Corte)", callback_data: `submit_report:${sector.properties.id}:corte_inicio` },
                { text: "🟡 Bajón / Parpadeo", callback_data: `submit_report:${sector.properties.id}:parpadeo` },
              ],
              [
                { text: "🟢 Llegó la Luz", callback_data: `submit_report:${sector.properties.id}:corte_fin` },
                { text: "📊 Ver Predicción 3h", callback_data: `predict_sector:${sector.properties.id}` },
              ],
            ],
          },
        }
      );
    } else {
      await telegramClient.sendMessage(
        chatId,
        "📍 Coordenadas recibidas fuera del área geográfica principal del Municipio Jiménez. Por favor selecciona tu sector manualmente:",
        {
          reply_markup: {
            inline_keyboard: getTopSectorsInlineKeyboard("select_sector_report"),
          },
        }
      );
    }
    return;
  }

  // B. Mensaje con Contacto Telefónico compartido voluntariamente
  if (message.contact) {
    const phone = message.contact.phone_number;
    MockDB.saveUserPhone(chatId, phone);

    await telegramClient.sendMessage(
      chatId,
      `📱 <b>¡Número telefónico guardado con éxito!</b>\n\nTu número <code>${phone}</code> ha sido enlazado a tu perfil para validar la autenticidad de tus reportes comunitarios.\n\n¡Gracias por colaborar con la comunidad de Quíbor!`,
      {
        reply_markup: getMainReplyKeyboard(),
      }
    );
    return;
  }

  if (!text) return;

  // C. Comandos de Texto
  if (text.startsWith("/start")) {
    await sendWelcomeMessage(chatId, message.from?.first_name || "Vecino");
    return;
  }

  if (text.startsWith("/reportar") || text === "⚡ Reportar Estado Eléctrico") {
    await telegramClient.sendMessage(
      chatId,
      `⚡ <b>Reporte Comunitario en 1 Toque</b>\n\nSelecciona el tipo de evento que ocurre en tu sector o envía tu ubicación GPS:`,
      {
        reply_markup: {
          inline_keyboard: [
            [
              { text: "🔴 Sin Luz (Inicio del Corte)", callback_data: "select_type:corte_inicio" },
            ],
            [
              { text: "🟡 Parpadeo / Bajón de Voltaje", callback_data: "select_type:parpadeo" },
            ],
            [
              { text: "🟢 Llegó la Luz (Restablecimiento)", callback_data: "select_type:corte_fin" },
            ],
          ],
        },
      }
    );
    return;
  }

  if (text.startsWith("/estado") || text.startsWith("/prediccion") || text === "📊 Consultar Predicción (3h)") {
    await telegramClient.sendMessage(
      chatId,
      `📊 <b>Predicciones de Cortes (Horizonte 3 Horas)</b>\n\nSelecciona el sector del Municipio Jiménez que deseas consultar:`,
      {
        reply_markup: {
          inline_keyboard: getTopSectorsInlineKeyboard("predict_sector"),
        },
      }
    );
    return;
  }

  if (text.startsWith("/alertas") || text.startsWith("/suscribir") || text === "🔔 Mis Alertas y Suscripciones") {
    const userSubs = MockDB.getUserTelegramSubscriptions(chatId);
    let subText = "🔔 <b>Gestión de Alertas Comunitarias</b>\n\n";

    if (userSubs.length > 0) {
      subText += `Actualmente estás suscrito para recibir alertas proactivas (≥75% de riesgo) en:\n`;
      userSubs.forEach((s) => {
        const sector = QUIBOR_SECTORS.find((sec) => sec.properties.id === s.sector_id);
        subText += `• <b>${sector?.properties.nombre || s.sector_id}</b>\n`;
      });
      subText += `\nSelecciona un sector para añadir o modificar tus alertas:`;
    } else {
      subText += `No tienes alertas activas. Selecciona tu sector para recibir un aviso automático 3 horas antes de un corte previsto:`;
    }

    await telegramClient.sendMessage(chatId, subText, {
      reply_markup: {
        inline_keyboard: getTopSectorsInlineKeyboard("toggle_sub"),
      },
    });
    return;
  }

  if (text === "📱 Compartir Teléfono" || text.startsWith("/contacto")) {
    await telegramClient.sendMessage(
      chatId,
      `📱 <b>Registro Voluntario de Contacto</b>\n\nPuedes compartir tu número telefónico mediante el botón oficial de Telegram para otorgar mayor peso y confianza a tus reportes comunitarios:`,
      {
        reply_markup: {
          keyboard: [
            [{ text: "📲 Enviar mi número telefónico", request_contact: true }],
            [{ text: "📍 Enviar mi ubicación actual", request_location: true }],
            [{ text: "🔙 Volver al Menú Principal" }],
          ],
          resize_keyboard: true,
          one_time_keyboard: true,
        },
      }
    );
    return;
  }

  if (text === "🔙 Volver al Menú Principal") {
    await sendWelcomeMessage(chatId, message.from?.first_name || "Vecino");
    return;
  }

  if (text.startsWith("/ayuda") || text === "ℹ️ Información del Sistema") {
    await telegramClient.sendMessage(
      chatId,
      `⚡ <b>Luz Quíbor v2.0 — Sistema Híbrido de Predicción Eléctrica</b>\n\n` +
      `• <b>¿Qué hace?</b> Anticipa cortes eléctricos con hasta 3 horas de antelación en el Municipio Jiménez (Quíbor, Lara).\n` +
      `• <b>¿Cómo funciona?</b> Combina reportes ciudadanos en 1-Tap con un motor estadístico determinista (EWMA 14d) y ajuste contextual con IA.\n` +
      `• <b>Cobertura:</b> 43 sectores urbanos y caseríos rurales en 8 parroquias.\n\n` +
      `<b>Comandos disponibles:</b>\n` +
      `• /reportar — Registrar corte o bajón de luz.\n` +
      `• /estado — Consultar predicción de cualquier sector.\n` +
      `• /alertas — Activar avisos automáticos a tu chat.\n` +
      `• /contacto — Vincular tu número telefónico de forma segura.\n\n` +
      `🌐 <b>Mapa Interactivo PWA:</b> <a href="${WEB_APP_URL}">${WEB_APP_URL}</a>`,
      {
        reply_markup: getMainReplyKeyboard(),
      }
    );
    return;
  }

  // Respuesta por defecto
  await telegramClient.sendMessage(
    chatId,
    `Hola. No reconocí ese comando. Utiliza el menú inferior o escribe /ayuda para ver las opciones disponibles.`,
    {
      reply_markup: getMainReplyKeyboard(),
    }
  );
}

/**
 * Manejador de acciones en botones Inline Keyboards (Callback Queries)
 */
async function handleCallbackQuery(cb: NonNullable<TelegramUpdate["callback_query"]>): Promise<void> {
  const data = cb.data;
  const chatId = cb.message?.chat.id;
  if (!data || !chatId) return;

  // A. Selección de tipo de reporte -> Mostrar sectores
  if (data.startsWith("select_type:")) {
    const tipo = data.split(":")[1] as ReportType;
    const tipoLabel = tipo === "corte_inicio" ? "🔴 Sin Luz" : tipo === "parpadeo" ? "🟡 Bajón" : "🟢 Llegó la Luz";

    await telegramClient.answerCallbackQuery(cb.id, `Seleccionaste: ${tipoLabel}`);
    await telegramClient.sendMessage(
      chatId,
      `Seleccionaste: <b>${tipoLabel}</b>\n\n¿En qué sector o caserío de Quíbor te encuentras?`,
      {
        reply_markup: {
          inline_keyboard: getTopSectorsInlineKeyboard(`submit_report_with_type:${tipo}`),
        },
      }
    );
    return;
  }

  // B. Envío efectivo del reporte
  if (data.startsWith("submit_report:") || data.startsWith("submit_report_with_type:")) {
    let sectorId: string;
    let tipo: ReportType;

    if (data.startsWith("submit_report_with_type:")) {
      const parts = data.split(":");
      tipo = parts[1] as ReportType;
      sectorId = parts[2];
    } else {
      const parts = data.split(":");
      sectorId = parts[1];
      tipo = parts[2] as ReportType;
    }

    const sector = QUIBOR_SECTORS.find((s) => s.properties.id === sectorId) || QUIBOR_SECTORS[0];
    const deviceHash = `tg-user-${cb.from.id}`;

    // Rate Limiting (1 reporte cada 10 min)
    const allowed = MockDB.checkRateLimit(deviceHash);
    if (!allowed) {
      await telegramClient.answerCallbackQuery(
        cb.id,
        "⏳ Ya emitiste un reporte recientemente. Por favor espera unos minutos.",
        true
      );
      return;
    }

    const savedPhone = MockDB.getUserPhone(chatId);

    // Registrar reporte
    MockDB.addReport({
      sector_id: sector.properties.id,
      lat: sector.properties.center[0],
      lng: sector.properties.center[1],
      tipo,
      descripcion: `Reporte emitido desde Telegram por @${cb.from.username || cb.from.first_name}`,
      device_hash: deviceHash,
      telegram_chat_id: chatId,
      telefono_contacto: savedPhone,
      fuente_reporte: "telegram_bot",
    });

    const tipoText = tipo === "corte_inicio" ? "🔴 Corte de Luz" : tipo === "parpadeo" ? "🟡 Bajón de Voltaje" : "🟢 Restablecimiento de Luz";

    await telegramClient.answerCallbackQuery(cb.id, "✅ Reporte registrado exitosamente");
    await telegramClient.sendMessage(
      chatId,
      `✅ <b>¡Reporte Recibido con Éxito!</b>\n\n` +
      `• <b>Sector:</b> ${sector.properties.nombre}\n` +
      `• <b>Evento:</b> ${tipoText}\n` +
      `• <b>Fecha y Hora:</b> ${new Date().toLocaleTimeString("es-VE", { hour: "2-digit", minute: "2-digit" })}\n\n` +
      `Tu reporte ha sido integrado al motor estadístico para actualizar el mapa comunitario en tiempo real.`,
      {
        reply_markup: {
          inline_keyboard: [
            [
              { text: "📊 Ver Predicción de este Sector", callback_data: `predict_sector:${sector.properties.id}` },
              { text: "🌐 Ver en el Mapa Web", url: `${WEB_APP_URL}/?sector=${sector.properties.id}` },
            ],
          ],
        },
      }
    );
    return;
  }

  // C. Consulta de predicción a 3 horas
  if (data.startsWith("predict_sector:")) {
    const sectorId = data.split(":")[1];
    const prediction = await MockDB.computeSectorPrediction(sectorId);
    const probPercent = Math.round(prediction.probabilidadFinal * 100);

    const riskBadge =
      prediction.nivelRiesgo === "critical" ? "🔴 CORTE CONFIRMADO" :
      prediction.nivelRiesgo === "high" ? "🟠 RIESGO ALTO (≤3 Horas)" :
      prediction.nivelRiesgo === "moderate" ? "🟡 RIESGO MODERADO" : "🟢 SERVICIO ESTABLE";

    const blocksText = prediction.bloquesHorarios
      .map((b) => `  • <b>${b.horaLabel}:</b> ${Math.round(b.probabilidad * 100)}% riesgo`)
      .join("\n");

    await telegramClient.answerCallbackQuery(cb.id, `Predicción calculada: ${probPercent}%`);
    await telegramClient.sendMessage(
      chatId,
      `📊 <b>Predicción Eléctrica — ${prediction.sectorNombre}</b>\n\n` +
      `• <b>Nivel de Riesgo:</b> ${riskBadge}\n` +
      `• <b>Probabilidad Global:</b> <b>${probPercent}%</b>\n` +
      `• <b>Método:</b> ${prediction.metodo === "hibrido_ia" ? "Híbrido (Estadístico + IA Phi-4-mini)" : "Estadístico Determinista"}\n\n` +
      `📈 <b>Proyección por Hora:</b>\n${blocksText}\n\n` +
      `💡 <b>Análisis Contextual:</b>\n<i>"${prediction.justificacion || "Patrón estable según historial."}"</i>`,
      {
        reply_markup: {
          inline_keyboard: [
            [
              { text: "🔔 Suscribirme a Alertas de este Sector", callback_data: `sub_sector:${prediction.sectorId}` },
            ],
            [
              { text: "⚡ Reportar Falla Aquí", callback_data: `submit_report:${prediction.sectorId}:corte_inicio` },
              { text: "🌐 Abrir en Mapa PWA", url: `${WEB_APP_URL}/?sector=${prediction.sectorId}` },
            ],
          ],
        },
      }
    );
    return;
  }

  // D. Suscripción a alertas de un sector
  if (data.startsWith("sub_sector:") || data.startsWith("toggle_sub:")) {
    const sectorId = data.split(":")[1];
    const sector = QUIBOR_SECTORS.find((s) => s.properties.id === sectorId) || QUIBOR_SECTORS[0];

    MockDB.addTelegramSubscription({
      chat_id: chatId,
      sector_id: sector.properties.id,
      username: cb.from.username,
      first_name: cb.from.first_name,
    });

    await telegramClient.answerCallbackQuery(cb.id, `¡Suscrito a ${sector.properties.nombre}!`);
    await telegramClient.sendMessage(
      chatId,
      `🔔 <b>¡Suscripción Activada!</b>\n\nRecibirás una alerta automática directa en este chat cada vez que la probabilidad de corte en <b>${sector.properties.nombre}</b> supere el <b>75%</b> dentro de las próximas 3 horas.`,
      {
        reply_markup: getMainReplyKeyboard(),
      }
    );
    return;
  }
}

/**
 * Teclado principal persistente en la barra de entrada de Telegram
 */
function getMainReplyKeyboard() {
  return {
    keyboard: [
      [{ text: "⚡ Reportar Estado Eléctrico" }, { text: "📊 Consultar Predicción (3h)" }],
      [{ text: "🔔 Mis Alertas y Suscripciones" }, { text: "📱 Compartir Teléfono" }],
      [{ text: "ℹ️ Información del Sistema" }],
    ],
    resize_keyboard: true,
  };
}

/**
 * Mensaje inicial de bienvenida
 */
async function sendWelcomeMessage(chatId: number | string, firstName: string): Promise<void> {
  await telegramClient.sendMessage(
    chatId,
    `👋 <b>¡Bienvenido a Luz Quíbor v2.0, ${firstName}!</b>\n\n` +
    `Este bot comunitario te permite <b>anticipar cortes eléctricos con 3 horas de antelación</b> y reportar fallas en tiempo real en las 8 parroquias del Municipio Jiménez (Quíbor, Lara).\n\n` +
    `<b>¿Qué deseas hacer hoy?</b>\n` +
    `• Toca <b>"⚡ Reportar"</b> si se fue la luz o hay bajones.\n` +
    `• Toca <b>"📊 Consultar Predicción"</b> para conocer la probabilidad de corte en tu zona.\n` +
    `• Toca <b>"🔔 Alertas"</b> para recibir avisos proactivos antes de un corte.\n` +
    `• Puedes enviar tu <b>Ubicación GPS</b> en cualquier momento para auto-detectar tu sector.`,
    {
      reply_markup: getMainReplyKeyboard(),
    }
  );
}

/**
 * Genera un teclado con los sectores más consultados y botón para ver caseríos
 */
function getTopSectorsInlineKeyboard(actionPrefix: string) {
  const topSectors = [
    { name: "Quíbor Centro", id: "sec-centro" },
    { name: "La Ceiba I / II", id: "sec-la-ceiba" },
    { name: "San José", id: "sec-san-jose" },
    { name: "Primero de Mayo", id: "sec-primero-mayo" },
    { name: "Cuara Centro", id: "sec-cuara" },
    { name: "Cubiro Lomas", id: "sec-cubiro" },
    { name: "Tintorero", id: "sec-tintorero" },
    { name: "Guadalupe", id: "sec-guadalupe" },
    { name: "San Miguel", id: "sec-san-miguel" },
    { name: "El Molino", id: "sec-el-molino" },
  ];

  const rows: { text: string; callback_data: string }[][] = [];
  for (let i = 0; i < topSectors.length; i += 2) {
    const row = [{ text: topSectors[i].name, callback_data: `${actionPrefix}:${topSectors[i].id}` }];
    if (i + 1 < topSectors.length) {
      row.push({ text: topSectors[i + 1].name, callback_data: `${actionPrefix}:${topSectors[i + 1].id}` });
    }
    rows.push(row);
  }

  return rows;
}
