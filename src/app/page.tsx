import Link from "next/link";

import { AssistantPanel } from "@/components/assistant-panel";
import { CoverPreview } from "@/components/cover-preview";
import { defaultDraft } from "@/lib/catalog";

const heroDraft = {
  ...defaultDraft,
  sportId: "tennis",
  modelId: "duo-case",
  styleId: "retro-club",
  baseColorId: "court-green",
  accentColorId: "sand",
  personalizationId: "name",
  personalizationValue: "NASTYA",
};

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-8">
      <section className="grid-sheen overflow-hidden rounded-[2.3rem] border border-white/45 px-6 py-8 shadow-[0_28px_90px_rgba(24,18,8,0.10)] backdrop-blur lg:px-10 lg:py-12">
        <div className="grid gap-10 xl:grid-cols-[1.05fr_0.95fr] xl:items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.42em] text-stone-500">
              CoverLab MVP
            </p>
            <h1 className="text-balance mt-5 max-w-4xl text-5xl font-semibold leading-[1.02] tracking-tight text-stone-950 md:text-6xl">
              Telegram-бот и fashion-конфигуратор для кастомных спортивных чехлов.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-stone-600">
              Один MVP закрывает бренд-витрину, web UI, авторизацию, RAG,
              speech-to-text, аналитику воронки, dashboard и lead-flow в Telegram.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/configure"
                className="rounded-full bg-stone-950 px-6 py-3 text-sm font-semibold text-white transition hover:translate-y-[-1px]"
              >
                Открыть конфигуратор
              </Link>
              <Link
                href="/login"
                className="rounded-full border border-black/10 bg-white/80 px-6 py-3 text-sm font-semibold text-stone-900 transition hover:border-black/20"
              >
                Admin dashboard
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              {[
                "Telegram bot",
                "Landing",
                "Web UI",
                "Auth",
                "RAG",
                "SQLite DB",
                "Speech-to-text",
                "Analytics funnel",
              ].map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-white/50 bg-white/68 px-4 py-2 text-xs font-medium uppercase tracking-[0.18em] text-stone-600"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>

          <CoverPreview draft={heroDraft} />
        </div>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          {
            title: "Brand-first UX",
            text: "Сначала знакомим с брендом, потом ведем в сборку продукта и предзаказ.",
          },
          {
            title: "Telegram flow",
            text: "Бот умеет презентовать бренд, провести по выбору и передать лид менеджеру.",
          },
          {
            title: "Mockup + price",
            text: "Пользователь видит визуальный preview и ориентировочную стоимость без паузы на менеджера.",
          },
          {
            title: "Admin visibility",
            text: "Есть авторизация, локальная база, dashboard и аналитика воронки для сдачи проекта.",
          },
        ].map((card) => (
          <article
            key={card.title}
            className="rounded-[1.8rem] border border-white/45 bg-white/80 p-5 shadow-[0_18px_54px_rgba(24,18,8,0.08)] backdrop-blur"
          >
            <h2 className="text-xl font-semibold text-stone-950">{card.title}</h2>
            <p className="mt-3 text-sm leading-7 text-stone-600">{card.text}</p>
          </article>
        ))}
      </section>

      <section className="mt-8 grid gap-6 xl:grid-cols-[1fr_1fr]">
        <article className="rounded-[2rem] border border-white/45 bg-white/82 p-6 shadow-[0_20px_60px_rgba(24,18,8,0.08)] backdrop-blur">
          <p className="text-xs uppercase tracking-[0.28em] text-stone-500">
            User Journey
          </p>
          <div className="mt-5 space-y-4">
            {[
              "1. Пользователь заходит на landing или в Telegram-бота.",
              "2. Узнает идею бренда и запускает сборку чехла.",
              "3. Выбирает спорт, модель, стиль, палитру, персонализацию и допы.",
              "4. Видит mockup и ориентир по цене.",
              "5. Оставляет контакты, а заявка летит в БД, dashboard, Telegram менеджера и Google Sheets.",
            ].map((step) => (
              <div
                key={step}
                className="rounded-[1.4rem] border border-black/8 bg-stone-50/70 px-4 py-4 text-sm leading-7 text-stone-700"
              >
                {step}
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-[2rem] border border-white/45 bg-white/82 p-6 shadow-[0_20px_60px_rgba(24,18,8,0.08)] backdrop-blur">
          <p className="text-xs uppercase tracking-[0.28em] text-stone-500">
            What This MVP Includes
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {[
              "Лендинг с CTA",
              "Конфигуратор и mockup",
              "Расчет стоимости",
              "Форма заявки",
              "Telegram webhook",
              "Google Sheets webhook",
              "RAG assistant",
              "Voice input",
              "Admin auth",
              "Dashboard",
            ].map((item) => (
              <div
                key={item}
                className="rounded-[1.2rem] border border-black/8 bg-stone-50/75 px-4 py-3 text-sm font-medium text-stone-800"
              >
                {item}
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="mt-8">
        <AssistantPanel />
      </section>
    </main>
  );
}
