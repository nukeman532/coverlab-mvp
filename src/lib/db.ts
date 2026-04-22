import "server-only";

import { randomUUID } from "node:crypto";
import postgres from "postgres";

import { buildPreviewTitle } from "@/lib/catalog";
import { calculateQuote } from "@/lib/pricing";
import type {
  CoverDraft,
  FunnelStage,
  LeadRecord,
  SourceChannel,
} from "@/lib/types";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

const sql = postgres(connectionString, {
  ssl: "require",
  max: 5,
  idle_timeout: 20,
});

type LeadRow = {
  id: string;
  source: SourceChannel;
  customer_name: string;
  contact: string;
  sport_id: string;
  model_id: string;
  style_id: string;
  base_color_id: string;
  accent_color_id: string;
  personalization_id: string;
  personalization_value: string;
  extras: string[];
  note: string;
  estimated_price: number;
  preview_title: string;
  created_at: Date;
};

function mapLeadRow(row: LeadRow): LeadRecord {
  return {
    id: row.id,
    source: row.source,
    customerName: row.customer_name,
    contact: row.contact,
    sportId: row.sport_id,
    modelId: row.model_id,
    styleId: row.style_id,
    baseColorId: row.base_color_id,
    accentColorId: row.accent_color_id,
    personalizationId: row.personalization_id,
    personalizationValue: row.personalization_value,
    extras: row.extras ?? [],
    note: row.note,
    estimatedPrice: row.estimated_price,
    previewTitle: row.preview_title,
    createdAt: row.created_at.toISOString(),
  };
}

export async function createLead(draft: CoverDraft): Promise<LeadRecord> {
  const id = `lead_${randomUUID()}`;
  const quote = calculateQuote(draft);
  const previewTitle = buildPreviewTitle(draft);

  const [row] = await sql<LeadRow[]>`
    INSERT INTO leads (
      id, source, customer_name, contact,
      sport_id, model_id, style_id,
      base_color_id, accent_color_id,
      personalization_id, personalization_value,
      extras, note, estimated_price, preview_title
    ) VALUES (
      ${id}, ${draft.source}, ${draft.customerName}, ${draft.contact},
      ${draft.sportId}, ${draft.modelId}, ${draft.styleId},
      ${draft.baseColorId}, ${draft.accentColorId},
      ${draft.personalizationId}, ${draft.personalizationValue},
      ${JSON.stringify(draft.extras)}::jsonb, ${draft.note}, ${quote.total}, ${previewTitle}
    )
    RETURNING *
  `;

  return mapLeadRow(row);
}

export async function listLeads(limit = 20): Promise<LeadRecord[]> {
  const rows = await sql<LeadRow[]>`
    SELECT * FROM leads ORDER BY created_at DESC LIMIT ${limit}
  `;
  return rows.map(mapLeadRow);
}

export async function trackFunnelEvent(args: {
  source: SourceChannel;
  actorId: string;
  stage: FunnelStage;
  meta?: Record<string, unknown>;
}): Promise<void> {
  const metaJson = JSON.stringify(args.meta ?? {});
  await sql`
    INSERT INTO funnel_events (id, source, actor_id, stage, meta)
    VALUES (
      ${randomUUID()}, ${args.source}, ${args.actorId}, ${args.stage},
      ${metaJson}::jsonb
    )
  `;
}

type EventRow = {
  source: SourceChannel;
  stage: FunnelStage;
  actor_id: string;
  created_at: Date;
};

export async function getDashboardSnapshot() {
  const leads = await listLeads(100);
  const events = await sql<EventRow[]>`
    SELECT source, stage, actor_id, created_at
    FROM funnel_events
    ORDER BY created_at DESC
  `;

  const stageCounts = events.reduce<Record<string, number>>((acc, event) => {
    acc[event.stage] = (acc[event.stage] ?? 0) + 1;
    return acc;
  }, {});

  const totalRevenue = leads.reduce((sum, lead) => sum + lead.estimatedPrice, 0);
  const averageCheck = leads.length > 0 ? Math.round(totalRevenue / leads.length) : 0;
  const botLeads = leads.filter((lead) => lead.source === "telegram").length;

  const popularSports = leads.reduce<Record<string, number>>((acc, lead) => {
    acc[lead.sportId] = (acc[lead.sportId] ?? 0) + 1;
    return acc;
  }, {});

  return {
    leads,
    stageCounts,
    totalLeads: leads.length,
    totalRevenue,
    averageCheck,
    botShare: leads.length > 0 ? Math.round((botLeads / leads.length) * 100) : 0,
    popularSports,
  };
}
