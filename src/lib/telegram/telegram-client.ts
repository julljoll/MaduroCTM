import { TelegramSendMessageOptions } from "../types";

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_API_BASE = "https://api.telegram.org";

/**
 * Cliente HTTP ligero y desacoplado para interactuar con la API Oficial de Telegram Bot.
 * No requiere dependencias pesadas adicionales y funciona perfectamente en Edge y Serverless.
 */
export class TelegramClient {
  private token: string | undefined;

  constructor(token?: string) {
    this.token = token || TELEGRAM_BOT_TOKEN;
  }

  public isConfigured(): boolean {
    return Boolean(this.token && this.token.length > 5);
  }

  private getApiUrl(method: string): string {
    return `${TELEGRAM_API_BASE}/bot${this.token}/${method}`;
  }

  /**
   * Envía un mensaje de texto formateado (Markdown o HTML) a un chat o canal.
   */
  async sendMessage(
    chatId: number | string,
    text: string,
    options?: TelegramSendMessageOptions
  ): Promise<{ ok: boolean; result?: any; description?: string }> {
    if (!this.isConfigured()) {
      console.warn(`[TelegramClient] Token no configurado. Mensaje simulado a chat ${chatId}:\n${text}`);
      return { ok: true, description: "Simulado en desarrollo (Token no provisto)" };
    }

    try {
      const body: Record<string, any> = {
        chat_id: chatId,
        text,
        parse_mode: options?.parse_mode || "HTML",
        disable_web_page_preview: true,
      };

      if (options?.reply_markup) {
        body.reply_markup = options.reply_markup;
      }

      const response = await fetch(this.getApiUrl("sendMessage"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      if (!data.ok) {
        console.warn(`[TelegramClient] Error en sendMessage (${chatId}):`, data.description);
      }
      return data;
    } catch (err: any) {
      console.error(`[TelegramClient] Excepción en sendMessage (${chatId}):`, err.message || err);
      return { ok: false, description: err.message };
    }
  }

  /**
   * Responde a una pulsación de botón Inline Keyboard (Callback Query).
   */
  async answerCallbackQuery(
    callbackQueryId: string,
    text?: string,
    showAlert = false
  ): Promise<{ ok: boolean; description?: string }> {
    if (!this.isConfigured()) return { ok: true };

    try {
      const response = await fetch(this.getApiUrl("answerCallbackQuery"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          callback_query_id: callbackQueryId,
          text,
          show_alert: showAlert,
        }),
      });
      return await response.json();
    } catch (err: any) {
      console.error("[TelegramClient] Error en answerCallbackQuery:", err.message);
      return { ok: false, description: err.message };
    }
  }

  /**
   * Configura la URL del Webhook en los servidores de Telegram.
   */
  async setWebhook(url: string, secretToken?: string): Promise<{ ok: boolean; description?: string }> {
    if (!this.isConfigured()) {
      return { ok: false, description: "TELEGRAM_BOT_TOKEN no está configurado." };
    }

    try {
      const body: Record<string, any> = {
        url,
        drop_pending_updates: true,
      };
      if (secretToken) {
        body.secret_token = secretToken;
      }

      const response = await fetch(this.getApiUrl("setWebhook"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return await response.json();
    } catch (err: any) {
      return { ok: false, description: err.message };
    }
  }

  /**
   * Elimina el Webhook actual de Telegram.
   */
  async deleteWebhook(): Promise<{ ok: boolean; description?: string }> {
    if (!this.isConfigured()) return { ok: false, description: "Token no configurado" };
    try {
      const response = await fetch(this.getApiUrl("deleteWebhook"), {
        method: "POST",
      });
      return await response.json();
    } catch (err: any) {
      return { ok: false, description: err.message };
    }
  }

  /**
   * Consulta el estado del bot (getMe).
   */
  async getMe(): Promise<{ ok: boolean; result?: any; description?: string }> {
    if (!this.isConfigured()) return { ok: false, description: "Token no configurado" };
    try {
      const response = await fetch(this.getApiUrl("getMe"));
      return await response.json();
    } catch (err: any) {
      return { ok: false, description: err.message };
    }
  }
}

export const telegramClient = new TelegramClient();
