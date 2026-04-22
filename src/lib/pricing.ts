import {
  buildPreviewTitle,
  extraOptions,
  findCatalogOption,
  models,
  personalizationOptions,
  sports,
  styles,
} from "@/lib/catalog";
import type { CoverDraft, QuoteBreakdown } from "@/lib/types";

const BASE_PRICE = 4900;

export function calculateQuote(draft: CoverDraft): QuoteBreakdown {
  const sport = findCatalogOption(sports, draft.sportId);
  const model = findCatalogOption(models, draft.modelId);
  const style = findCatalogOption(styles, draft.styleId);
  const personalization = findCatalogOption(
    personalizationOptions,
    draft.personalizationId,
  );

  const summary = [
    { label: "Базовая стоимость", amount: BASE_PRICE },
    { label: sport.label, amount: sport.price },
    { label: model.label, amount: model.price },
    { label: style.label, amount: style.price },
  ];

  if (personalization.price > 0) {
    summary.push({ label: personalization.label, amount: personalization.price });
  }

  const extrasPrice = draft.extras.reduce((sum, extraId) => {
    const extra = findCatalogOption(extraOptions, extraId);
    summary.push({ label: extra.label, amount: extra.price });
    return sum + extra.price;
  }, 0);

  const optionsPrice =
    sport.price + model.price + style.price + personalization.price;

  return {
    basePrice: BASE_PRICE,
    optionsPrice,
    extrasPrice,
    total: BASE_PRICE + optionsPrice + extrasPrice,
    summary,
  };
}

export function buildLeadSummary(draft: CoverDraft) {
  const quote = calculateQuote(draft);
  const previewTitle = buildPreviewTitle(draft);

  return {
    previewTitle,
    estimatedPrice: quote.total,
    breakdown: quote.summary,
  };
}
