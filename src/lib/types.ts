export type SourceChannel = "web" | "telegram";

export type CatalogOption = {
  id: string;
  label: string;
  description: string;
  price: number;
  emoji?: string;
};

export type ColorOption = CatalogOption & {
  hex: string;
  contrastHex: string;
};

export type CoverDraft = {
  source: SourceChannel;
  sportId: string;
  modelId: string;
  styleId: string;
  baseColorId: string;
  accentColorId: string;
  personalizationId: string;
  personalizationValue: string;
  extras: string[];
  customerName: string;
  contact: string;
  note: string;
};

export type QuoteBreakdown = {
  basePrice: number;
  optionsPrice: number;
  extrasPrice: number;
  total: number;
  summary: Array<{
    label: string;
    amount: number;
  }>;
};

export type LeadRecord = CoverDraft & {
  id: string;
  estimatedPrice: number;
  previewTitle: string;
  createdAt: string;
};

export type FunnelStage =
  | "landing_view"
  | "assistant_started"
  | "telegram_started"
  | "config_started"
  | "config_completed"
  | "lead_submitted";

export type BotSessionState =
  | "idle"
  | "faq"
  | "sport"
  | "model"
  | "style"
  | "baseColor"
  | "accentColor"
  | "personalization"
  | "personalizationValue"
  | "extras"
  | "contact";

export type BotSessionRecord = {
  chatId: string;
  step: BotSessionState;
  payload: Partial<CoverDraft>;
  updatedAt: string;
};

export type AssistantSnippet = {
  id: string;
  title: string;
  tags: string[];
  content: string;
};

export type AssistantResult = {
  answer: string;
  snippets: AssistantSnippet[];
  model: string | null;
};
