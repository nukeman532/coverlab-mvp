export const runtime = "nodejs";

import { z } from "zod";

import { createLead, trackFunnelEvent } from "@/lib/db";
import { pushLeadToGoogleSheets } from "@/lib/google-sheets";
import { notifyManagerAboutLead } from "@/lib/telegram";

const leadSchema = z.object({
  source: z.enum(["web", "telegram"]).default("web"),
  sportId: z.string().min(1),
  modelId: z.string().min(1),
  styleId: z.string().min(1),
  baseColorId: z.string().min(1),
  accentColorId: z.string().min(1),
  personalizationId: z.string().min(1),
  personalizationValue: z.string().default(""),
  extras: z.array(z.string()).default([]),
  customerName: z.string().min(2),
  contact: z.string().min(3),
  note: z.string().default(""),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = leadSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json({ error: "invalid_payload" }, { status: 400 });
    }

    const lead = await createLead(parsed.data);

    await trackFunnelEvent({
      source: parsed.data.source,
      actorId: lead.id,
      stage: "config_completed",
      meta: {
        previewTitle: lead.previewTitle,
      },
    });

    await trackFunnelEvent({
      source: parsed.data.source,
      actorId: lead.id,
      stage: "lead_submitted",
      meta: {
        leadId: lead.id,
      },
    });

    const integrationResults = await Promise.allSettled([
      notifyManagerAboutLead(lead),
      pushLeadToGoogleSheets(lead),
    ]);

    return Response.json({
      ok: true,
      lead,
      integrations: integrationResults.map((result) =>
        result.status === "fulfilled" ? result.value : { delivered: false },
      ),
    });
  } catch {
    return Response.json({ error: "lead_creation_failed" }, { status: 500 });
  }
}
