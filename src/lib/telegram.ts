import "server-only";

import type { CoverDraft, LeadRecord } from "@/lib/types";
import { buildPreviewUrl } from "@/lib/mockup";
import { buildLeadSummary } from "@/lib/pricing";

const TELEGRAM_API_BASE = "https://api.telegram.org";

type TelegramKeyboard = {
  inline_keyboard: Array<Array<Record<string, string>>>;
};

export async function telegramApi(method: string, payload: Record<string, unknown>) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    return { ok: false, skipped: true };
  }

  const response = await fetch(`${TELEGRAM_API_BASE}/bot${token}/${method}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Telegram API error: ${errorText}`);
  }

  return response.json();
}

export async function sendTelegramMessage(
  chatId: string,
  text: string,
  replyMarkup?: TelegramKeyboard,
) {
  return telegramApi("sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    reply_markup: replyMarkup,
  });
}

export async function answerCallbackQuery(callbackQueryId: string, text?: string) {
  return telegramApi("answerCallbackQuery", {
    callback_query_id: callbackQueryId,
    text,
  });
}

export async function editTelegramMessage(
  chatId: string,
  messageId: number,
  text: string,
  replyMarkup?: TelegramKeyboard,
) {
  return telegramApi("editMessageText", {
    chat_id: chatId,
    message_id: messageId,
    text,
    parse_mode: "HTML",
    reply_markup: replyMarkup,
  });
}

export async function notifyManagerAboutLead(lead: LeadRecord) {
  const managerChatId = process.env.TELEGRAM_MANAGER_CHAT_ID;
  if (!managerChatId) {
    return { delivered: false, reason: "missing_manager_chat" as const };
  }

  const appUrl = process.env.APP_URL || "http://localhost:3000";
  const previewUrl = buildPreviewUrl(appUrl, lead);
  const summary = buildLeadSummary(lead);

  const lines = [
    "<b>Новая заявка на кастомный чехол</b>",
    `ID: <code>${lead.id}</code>`,
    `Канал: ${lead.source}`,
    `Клиент: ${lead.customerName}`,
    `Контакт: ${lead.contact}`,
    `Конфигурация: ${summary.previewTitle}`,
    `Ориентир по цене: ${summary.estimatedPrice.toLocaleString("ru-RU")} ₽`,
    `Mockup: ${previewUrl}`,
  ];

  await sendTelegramMessage(managerChatId, lines.join("\n"));
  return { delivered: true, reason: "ok" as const };
}

export function buildTelegramPreviewLink(draft: Partial<CoverDraft>) {
  const appUrl = process.env.APP_URL || "http://localhost:3000";
  return buildPreviewUrl(appUrl, draft);
}
