import { accentColors, baseColors, findCatalogOption, styles } from "@/lib/catalog";
import type { CoverDraft } from "@/lib/types";

export function buildMockupTheme(draft: CoverDraft) {
  const base = findCatalogOption(baseColors, draft.baseColorId);
  const accent = findCatalogOption(accentColors, draft.accentColorId);
  const style = findCatalogOption(styles, draft.styleId);

  const patterns: Record<string, string> = {
    "arena-minimal":
      "linear-gradient(135deg, rgba(255,255,255,0.2), transparent 40%), radial-gradient(circle at 20% 25%, rgba(255,255,255,0.24), transparent 25%)",
    "retro-club":
      "repeating-linear-gradient(90deg, rgba(255,255,255,0.22), rgba(255,255,255,0.22) 12px, transparent 12px, transparent 32px)",
    "street-performance":
      "linear-gradient(140deg, transparent 0 40%, rgba(0,0,0,0.18) 40% 48%, transparent 48% 100%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.16), transparent 24%)",
  };

  return {
    base,
    accent,
    style,
    background: `linear-gradient(155deg, ${base.hex}, ${accent.hex})`,
    overlay: patterns[style.id] ?? patterns["arena-minimal"],
  };
}

export function buildPreviewUrl(baseUrl: string, draft: Partial<CoverDraft>) {
  const params = new URLSearchParams();

  Object.entries(draft).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      params.set(key, value.join(","));
      return;
    }

    if (typeof value === "string" && value.length > 0) {
      params.set(key, value);
    }
  });

  return `${baseUrl.replace(/\/$/, "")}/configure?${params.toString()}`;
}
