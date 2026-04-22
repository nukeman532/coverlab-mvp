import "server-only";

import type { LeadRecord } from "@/lib/types";

export async function pushLeadToGoogleSheets(lead: LeadRecord) {
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;

  if (!webhookUrl) {
    return { delivered: false, reason: "missing_webhook" as const };
  }

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      lead,
    }),
  });

  return {
    delivered: response.ok,
    reason: response.ok ? "ok" : ("http_error" as const),
  };
}
