import { buildPreviewTitle } from "@/lib/catalog";
import { buildMockupTheme } from "@/lib/mockup";
import type { CoverDraft } from "@/lib/types";

type CoverPreviewProps = {
  draft: CoverDraft;
  compact?: boolean;
};

export function CoverPreview({ draft, compact = false }: CoverPreviewProps) {
  const theme = buildMockupTheme(draft);
  const title = buildPreviewTitle(draft);
  const personalization =
    draft.personalizationId !== "none" && draft.personalizationValue.length > 0
      ? draft.personalizationValue
      : "YOUR GAME";

  return (
    <div
      className={`relative overflow-hidden rounded-[2rem] border border-white/40 bg-white/75 shadow-[0_28px_90px_rgba(20,18,14,0.16)] backdrop-blur ${
        compact ? "p-4" : "p-6"
      }`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.7),transparent_35%)]" />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-stone-500">
            Final Mockup
          </p>
          <h3 className="mt-2 max-w-sm text-lg font-semibold text-stone-900">
            {title}
          </h3>
        </div>
        <div className="rounded-full border border-black/10 bg-white/70 px-3 py-1 text-xs font-medium text-stone-700">
          {draft.source === "telegram" ? "Telegram flow" : "Web flow"}
        </div>
      </div>

      <div className={`${compact ? "mt-4" : "mt-6"} relative h-[320px]`}>
        <div
          className="absolute left-10 top-10 h-[240px] w-[150px] rounded-[38px] border border-white/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
          style={{
            backgroundImage: `${theme.overlay}, ${theme.background}`,
          }}
        />
        <div
          className="absolute left-[122px] top-[74px] h-[160px] w-[52px] rounded-[18px] border border-black/10 shadow-[0_14px_38px_rgba(13,13,13,0.18)]"
          style={{
            background: theme.accent.hex,
          }}
        />
        <div className="absolute left-[58px] top-[130px] rotate-[-90deg] text-[28px] font-black uppercase tracking-[0.22em] text-white/90">
          {personalization.slice(0, 12)}
        </div>
        <div className="absolute bottom-4 left-4 right-4 rounded-[1.4rem] border border-black/10 bg-white/68 p-4 backdrop-blur">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-stone-500">
                Palette
              </p>
              <p className="mt-1 text-sm font-medium text-stone-900">
                {theme.base.label} + {theme.accent.label}
              </p>
            </div>
            <div className="flex gap-2">
              <span
                className="size-8 rounded-full border border-black/10"
                style={{ backgroundColor: theme.base.hex }}
              />
              <span
                className="size-8 rounded-full border border-black/10"
                style={{ backgroundColor: theme.accent.hex }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
