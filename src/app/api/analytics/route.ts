export const runtime = "nodejs";

import { z } from "zod";

import { trackFunnelEvent } from "@/lib/db";

const analyticsSchema = z.object({
  source: z.enum(["web", "telegram"]),
  actorId: z.string().min(1),
  stage: z.enum([
    "landing_view",
    "assistant_started",
    "telegram_started",
    "config_started",
    "config_completed",
    "lead_submitted",
  ]),
  meta: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = analyticsSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json({ error: "invalid_payload" }, { status: 400 });
  }

  await trackFunnelEvent(parsed.data);
  return Response.json({ ok: true });
}
