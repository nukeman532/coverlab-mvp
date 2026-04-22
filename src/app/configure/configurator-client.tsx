"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import { CoverPreview } from "@/components/cover-preview";
import {
  accentColors,
  baseColors,
  defaultDraft,
  extraOptions,
  models,
  personalizationOptions,
  sports,
  styles,
} from "@/lib/catalog";
import { calculateQuote } from "@/lib/pricing";
import type { CoverDraft } from "@/lib/types";

function getActorId() {
  const key = "coverlab-actor-id";
  const current = window.localStorage.getItem(key);
  if (current) {
    return current;
  }

  const created = crypto.randomUUID();
  window.localStorage.setItem(key, created);
  return created;
}

async function trackConfigStart(source: string) {
  await fetch("/api/analytics", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      source,
      actorId: getActorId(),
      stage: "config_started",
    }),
  });
}

function parseDraftFromSearchParams(searchParams: URLSearchParams): CoverDraft {
  const source = searchParams.get("source") === "telegram" ? "telegram" : "web";

  return {
    ...defaultDraft,
    source,
    sportId: searchParams.get("sportId") || defaultDraft.sportId,
    modelId: searchParams.get("modelId") || defaultDraft.modelId,
    styleId: searchParams.get("styleId") || defaultDraft.styleId,
    baseColorId: searchParams.get("baseColorId") || defaultDraft.baseColorId,
    accentColorId:
      searchParams.get("accentColorId") || defaultDraft.accentColorId,
    personalizationId:
      searchParams.get("personalizationId") || defaultDraft.personalizationId,
    personalizationValue:
      searchParams.get("personalizationValue") || defaultDraft.personalizationValue,
    extras: searchParams.get("extras")?.split(",").filter(Boolean) || [],
    customerName: searchParams.get("customerName") || "",
    contact: searchParams.get("contact") || "",
    note: searchParams.get("note") || "",
  };
}

export function ConfiguratorClient() {
  const searchParams = useSearchParams();
  const [draft, setDraft] = useState<CoverDraft>(() =>
    parseDraftFromSearchParams(searchParams),
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<{
    id: string;
    estimatedPrice: number;
    previewTitle: string;
  } | null>(null);

  useEffect(() => {
    void trackConfigStart(draft.source);
  }, [draft.source]);

  const quote = calculateQuote(draft);

  async function submitLead() {
    if (!draft.customerName.trim() || !draft.contact.trim()) {
      setError("Нужны имя и контакт, чтобы отправить заявку менеджеру.");
      return;
    }

    setPending(true);
    setError("");

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...draft,
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "lead_error");
      }

      setSuccess({
        id: payload.lead.id,
        estimatedPrice: payload.lead.estimatedPrice,
        previewTitle: payload.lead.previewTitle,
      });
    } catch {
      setError(
        "Не удалось отправить заявку. Проверь обязательные поля и повтори еще раз.",
      );
    } finally {
      setPending(false);
    }
  }

  function updateDraft(patch: Partial<CoverDraft>) {
    setDraft((current) => ({
      ...current,
      ...patch,
    }));
  }

  function toggleExtra(extraId: string) {
    setDraft((current) => ({
      ...current,
      extras: current.extras.includes(extraId)
        ? current.extras.filter((item) => item !== extraId)
        : [...current.extras, extraId],
    }));
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
      <section className="space-y-5">
        {[
          {
            title: "1. Вид спорта",
            value: draft.sportId,
            onSelect: (value: string) => updateDraft({ sportId: value }),
            options: sports,
          },
          {
            title: "2. Модель",
            value: draft.modelId,
            onSelect: (value: string) => updateDraft({ modelId: value }),
            options: models,
          },
          {
            title: "3. Стиль",
            value: draft.styleId,
            onSelect: (value: string) => updateDraft({ styleId: value }),
            options: styles,
          },
        ].map((group) => (
          <article
            key={group.title}
            className="rounded-[1.9rem] border border-white/45 bg-white/80 p-5 shadow-[0_18px_54px_rgba(24,18,8,0.08)] backdrop-blur"
          >
            <h2 className="text-lg font-semibold text-stone-950">{group.title}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {group.options.map((option) => {
                const active = group.value === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => group.onSelect(option.id)}
                    className={`rounded-[1.4rem] border p-4 text-left transition ${
                      active
                        ? "border-stone-950 bg-stone-950 text-white shadow-[0_20px_44px_rgba(15,15,15,0.16)]"
                        : "border-black/8 bg-stone-50/80 hover:border-black/14"
                    }`}
                  >
                    <p className="text-sm font-semibold">
                      {option.emoji ? `${option.emoji} ` : ""}
                      {option.label}
                    </p>
                    <p
                      className={`mt-2 text-sm leading-6 ${
                        active ? "text-stone-300" : "text-stone-600"
                      }`}
                    >
                      {option.description}
                    </p>
                    <p
                      className={`mt-3 text-xs uppercase tracking-[0.2em] ${
                        active ? "text-[var(--accent)]" : "text-stone-500"
                      }`}
                    >
                      +{option.price} ₽
                    </p>
                  </button>
                );
              })}
            </div>
          </article>
        ))}

        <article className="rounded-[1.9rem] border border-white/45 bg-white/80 p-5 shadow-[0_18px_54px_rgba(24,18,8,0.08)] backdrop-blur">
          <h2 className="text-lg font-semibold text-stone-950">4. Палитра</h2>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                Base color
              </p>
              <div className="mt-3 grid gap-3">
                {baseColors.map((color) => {
                  const active = draft.baseColorId === color.id;
                  return (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => updateDraft({ baseColorId: color.id })}
                      className={`flex items-center gap-3 rounded-[1.2rem] border px-4 py-3 text-left transition ${
                        active
                          ? "border-stone-950 bg-stone-950 text-white"
                          : "border-black/8 bg-stone-50/80"
                      }`}
                    >
                      <span
                        className="size-8 rounded-full border border-black/10"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span>
                        <span className="block text-sm font-semibold">
                          {color.label}
                        </span>
                        <span
                          className={`text-xs ${
                            active ? "text-stone-300" : "text-stone-500"
                          }`}
                        >
                          {color.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                Accent color
              </p>
              <div className="mt-3 grid gap-3">
                {accentColors.map((color) => {
                  const active = draft.accentColorId === color.id;
                  return (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => updateDraft({ accentColorId: color.id })}
                      className={`flex items-center gap-3 rounded-[1.2rem] border px-4 py-3 text-left transition ${
                        active
                          ? "border-stone-950 bg-stone-950 text-white"
                          : "border-black/8 bg-stone-50/80"
                      }`}
                    >
                      <span
                        className="size-8 rounded-full border border-black/10"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span>
                        <span className="block text-sm font-semibold">
                          {color.label}
                        </span>
                        <span
                          className={`text-xs ${
                            active ? "text-stone-300" : "text-stone-500"
                          }`}
                        >
                          {color.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </article>

        <article className="rounded-[1.9rem] border border-white/45 bg-white/80 p-5 shadow-[0_18px_54px_rgba(24,18,8,0.08)] backdrop-blur">
          <h2 className="text-lg font-semibold text-stone-950">
            5. Персонализация и допы
          </h2>
          <div className="mt-4 grid gap-3">
            {personalizationOptions.map((option) => {
              const active = draft.personalizationId === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => updateDraft({ personalizationId: option.id })}
                  className={`rounded-[1.2rem] border px-4 py-3 text-left transition ${
                    active
                      ? "border-stone-950 bg-stone-950 text-white"
                      : "border-black/8 bg-stone-50/80"
                  }`}
                >
                  <p className="text-sm font-semibold">{option.label}</p>
                  <p
                    className={`mt-1 text-xs leading-6 ${
                      active ? "text-stone-300" : "text-stone-500"
                    }`}
                  >
                    {option.description}
                  </p>
                </button>
              );
            })}
          </div>

          {draft.personalizationId !== "none" ? (
            <div className="mt-4">
              <label className="text-xs uppercase tracking-[0.24em] text-stone-500">
                Что нанести на чехол
              </label>
              <input
                value={draft.personalizationValue}
                onChange={(event) =>
                  updateDraft({ personalizationValue: event.target.value })
                }
                placeholder="Например: NASTYA 07"
                className="mt-2 w-full rounded-[1.2rem] border border-black/8 bg-stone-50/80 px-4 py-3 text-sm outline-none focus:border-black/20"
              />
            </div>
          ) : null}

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {extraOptions.map((extra) => {
              const active = draft.extras.includes(extra.id);
              return (
                <button
                  key={extra.id}
                  type="button"
                  onClick={() => toggleExtra(extra.id)}
                  className={`rounded-[1.2rem] border px-4 py-3 text-left transition ${
                    active
                      ? "border-[var(--primary)] bg-[rgba(190,84,54,0.10)]"
                      : "border-black/8 bg-stone-50/80"
                  }`}
                >
                  <p className="text-sm font-semibold text-stone-900">
                    {extra.label}
                  </p>
                  <p className="mt-1 text-xs leading-6 text-stone-500">
                    {extra.description}
                  </p>
                  <p className="mt-3 text-xs uppercase tracking-[0.2em] text-stone-500">
                    +{extra.price} ₽
                  </p>
                </button>
              );
            })}
          </div>
        </article>
      </section>

      <aside className="space-y-5 xl:sticky xl:top-6 xl:self-start">
        <CoverPreview draft={draft} />

        <section className="rounded-[1.9rem] border border-white/45 bg-white/82 p-5 shadow-[0_18px_54px_rgba(24,18,8,0.08)] backdrop-blur">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                Ориентировочная цена
              </p>
              <p className="mt-2 text-3xl font-semibold text-stone-950">
                {quote.total.toLocaleString("ru-RU")} ₽
              </p>
            </div>
            <span className="rounded-full bg-stone-950 px-3 py-1 text-xs font-medium text-white">
              MVP quote
            </span>
          </div>
          <div className="mt-5 space-y-3 text-sm">
            {quote.summary.map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-4">
                <span className="text-stone-600">{item.label}</span>
                <span className="font-medium text-stone-900">
                  +{item.amount.toLocaleString("ru-RU")} ₽
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[1.9rem] border border-white/45 bg-white/82 p-5 shadow-[0_18px_54px_rgba(24,18,8,0.08)] backdrop-blur">
          <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
            Предзаказ
          </p>
          <div className="mt-4 space-y-3">
            <input
              value={draft.customerName}
              onChange={(event) =>
                updateDraft({ customerName: event.target.value })
              }
              placeholder="Имя"
              className="w-full rounded-[1.2rem] border border-black/8 bg-stone-50/80 px-4 py-3 text-sm outline-none focus:border-black/20"
            />
            <input
              value={draft.contact}
              onChange={(event) => updateDraft({ contact: event.target.value })}
              placeholder="@telegram, email или телефон"
              className="w-full rounded-[1.2rem] border border-black/8 bg-stone-50/80 px-4 py-3 text-sm outline-none focus:border-black/20"
            />
            <textarea
              value={draft.note}
              onChange={(event) => updateDraft({ note: event.target.value })}
              placeholder="Комментарий: срок, любимый стиль, референс коллекции"
              className="h-28 w-full resize-none rounded-[1.2rem] border border-black/8 bg-stone-50/80 px-4 py-3 text-sm outline-none focus:border-black/20"
            />
          </div>

          {error ? (
            <p className="mt-4 rounded-2xl bg-orange-50 px-4 py-3 text-sm text-orange-900">
              {error}
            </p>
          ) : null}

          {success ? (
            <div className="mt-4 rounded-[1.4rem] bg-emerald-50 px-4 py-4 text-sm text-emerald-900">
              <p className="font-semibold">Заявка отправлена.</p>
              <p className="mt-2">ID: {success.id}</p>
              <p className="mt-1">{success.previewTitle}</p>
              <p className="mt-1">
                Ориентир по цене: {success.estimatedPrice.toLocaleString("ru-RU")} ₽
              </p>
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => void submitLead()}
            disabled={pending}
            className="mt-5 w-full rounded-full bg-[linear-gradient(135deg,var(--primary),var(--accent))] px-5 py-3 text-sm font-semibold text-stone-950 transition hover:translate-y-[-1px] disabled:opacity-60"
          >
            {pending ? "Отправляю..." : "Оставить заявку"}
          </button>
          <p className="mt-3 text-xs leading-6 text-stone-500">
            После отправки заявка попадет в БД, dashboard, Telegram менеджера и
            может быть проброшена в Google Sheets.
          </p>
        </section>
      </aside>
    </div>
  );
}
