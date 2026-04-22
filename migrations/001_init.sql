CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  source TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  contact TEXT NOT NULL,
  sport_id TEXT NOT NULL,
  model_id TEXT NOT NULL,
  style_id TEXT NOT NULL,
  base_color_id TEXT NOT NULL,
  accent_color_id TEXT NOT NULL,
  personalization_id TEXT NOT NULL,
  personalization_value TEXT NOT NULL,
  extras JSONB NOT NULL DEFAULT '[]'::jsonb,
  note TEXT NOT NULL DEFAULT '',
  estimated_price INTEGER NOT NULL,
  preview_title TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS leads_created_at_idx ON leads (created_at DESC);

CREATE TABLE IF NOT EXISTS funnel_events (
  id TEXT PRIMARY KEY,
  source TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  stage TEXT NOT NULL,
  meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS funnel_events_created_at_idx ON funnel_events (created_at DESC);
CREATE INDEX IF NOT EXISTS funnel_events_stage_idx ON funnel_events (stage);
