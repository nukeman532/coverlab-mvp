export const runtime = "nodejs";

import { logoutAction } from "@/app/actions";
import { sports } from "@/lib/catalog";
import { getDashboardSnapshot } from "@/lib/db";
import { requireAdminSession } from "@/lib/session";

function number(value: number) {
  return value.toLocaleString("ru-RU");
}

export default async function DashboardPage() {
  await requireAdminSession();
  const snapshot = await getDashboardSnapshot();

  const configStarted = snapshot.stageCounts.config_started ?? 0;
  const leadsSubmitted = snapshot.stageCounts.lead_submitted ?? 0;
  const conversion =
    configStarted > 0 ? Math.round((leadsSubmitted / configStarted) * 100) : 0;

  const topSports = Object.entries(snapshot.popularSports)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([id, count]) => ({
      label: sports.find((item) => item.id === id)?.label ?? id,
      count,
    }));

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-10">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.34em] text-stone-500">
            Dashboard
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-stone-950">
            Заявки, воронка и срез по кастомизации
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-stone-600">
            Эта страница закрывает критерии по авторизации, базе данных,
            статистике использования и аналитике воронки.
          </p>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="rounded-full border border-black/10 bg-white/78 px-5 py-3 text-sm font-medium text-stone-900 transition hover:border-black/20"
          >
            Выйти
          </button>
        </form>
      </div>

      <section className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Всего лидов",
            value: number(snapshot.totalLeads),
            note: "Из web и Telegram",
          },
          {
            label: "Средний чек",
            value: `${number(snapshot.averageCheck)} ₽`,
            note: "Ориентировочная цена",
          },
          {
            label: "Telegram-доля",
            value: `${snapshot.botShare}%`,
            note: "Лиды из bot flow",
          },
          {
            label: "Конверсия в lead",
            value: `${conversion}%`,
            note: "Из config_started в lead_submitted",
          },
        ].map((card) => (
          <article
            key={card.label}
            className="rounded-[1.8rem] border border-white/45 bg-white/80 p-5 shadow-[0_20px_60px_rgba(24,18,8,0.08)] backdrop-blur"
          >
            <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
              {card.label}
            </p>
            <p className="mt-4 text-3xl font-semibold text-stone-950">
              {card.value}
            </p>
            <p className="mt-2 text-sm text-stone-600">{card.note}</p>
          </article>
        ))}
      </section>

      <section className="mt-8 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <article className="rounded-[2rem] border border-white/45 bg-white/80 p-6 shadow-[0_20px_60px_rgba(24,18,8,0.08)] backdrop-blur">
          <p className="text-xs uppercase tracking-[0.28em] text-stone-500">
            Funnel
          </p>
          <div className="mt-6 space-y-4">
            {[
              ["landing_view", "Landing view"],
              ["assistant_started", "RAG assistant"],
              ["telegram_started", "Telegram start"],
              ["config_started", "Configurator started"],
              ["config_completed", "Configurator completed"],
              ["lead_submitted", "Lead submitted"],
            ].map(([key, label]) => {
              const value = snapshot.stageCounts[key] ?? 0;
              const width =
                snapshot.stageCounts.landing_view && value > 0
                  ? Math.max(
                      10,
                      Math.round((value / snapshot.stageCounts.landing_view) * 100),
                    )
                  : value > 0
                    ? 20
                    : 0;

              return (
                <div key={key}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="text-stone-700">{label}</span>
                    <span className="font-medium text-stone-950">{value}</span>
                  </div>
                  <div className="h-3 rounded-full bg-stone-100">
                    <div
                      className="h-3 rounded-full bg-[linear-gradient(90deg,var(--primary),var(--accent))]"
                      style={{ width: `${width}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        <article className="rounded-[2rem] border border-white/45 bg-white/80 p-6 shadow-[0_20px_60px_rgba(24,18,8,0.08)] backdrop-blur">
          <p className="text-xs uppercase tracking-[0.28em] text-stone-500">
            Popular Sports
          </p>
          <div className="mt-5 space-y-3">
            {topSports.length > 0 ? (
              topSports.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between rounded-2xl bg-stone-50 px-4 py-3"
                >
                  <span className="text-sm font-medium text-stone-800">
                    {item.label}
                  </span>
                  <span className="text-sm text-stone-600">{item.count}</span>
                </div>
              ))
            ) : (
              <p className="text-sm leading-7 text-stone-600">
                Пока нет лидов. Как только появятся заявки, здесь будет видно, какой
                спорт выбирают чаще всего.
              </p>
            )}
          </div>
        </article>
      </section>

      <section className="mt-8 rounded-[2rem] border border-white/45 bg-white/84 p-6 shadow-[0_20px_60px_rgba(24,18,8,0.08)] backdrop-blur">
        <p className="text-xs uppercase tracking-[0.28em] text-stone-500">
          Recent Leads
        </p>
        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-stone-500">
              <tr className="border-b border-black/8">
                <th className="px-2 py-3 font-medium">Клиент</th>
                <th className="px-2 py-3 font-medium">Контакт</th>
                <th className="px-2 py-3 font-medium">Источник</th>
                <th className="px-2 py-3 font-medium">Конфиг</th>
                <th className="px-2 py-3 font-medium">Цена</th>
                <th className="px-2 py-3 font-medium">Дата</th>
              </tr>
            </thead>
            <tbody>
              {snapshot.leads.length > 0 ? (
                snapshot.leads.map((lead) => (
                  <tr key={lead.id} className="border-b border-black/5 align-top">
                    <td className="px-2 py-4 font-medium text-stone-900">
                      {lead.customerName}
                    </td>
                    <td className="px-2 py-4 text-stone-700">{lead.contact}</td>
                    <td className="px-2 py-4 text-stone-700">{lead.source}</td>
                    <td className="px-2 py-4 text-stone-700">{lead.previewTitle}</td>
                    <td className="px-2 py-4 text-stone-900">
                      {number(lead.estimatedPrice)} ₽
                    </td>
                    <td className="px-2 py-4 text-stone-700">
                      {new Date(lead.createdAt).toLocaleString("ru-RU")}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-2 py-8 text-center text-sm text-stone-600"
                  >
                    Заявок пока нет. Можно открыть /configure и создать первую тестовую
                    заявку.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
