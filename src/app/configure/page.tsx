import { Suspense } from "react";
import Link from "next/link";

import { ConfiguratorClient } from "@/app/configure/configurator-client";

export default function ConfigurePage() {
  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-10">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.34em] text-stone-500">
            Web UI
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-stone-950">
            Конфигуратор спортивных чехлов
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-stone-600">
            Это основная web-страница продукта: здесь пользователь собирает чехол,
            видит mockup и оставляет заявку.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/"
            className="rounded-full border border-black/10 bg-white/80 px-4 py-3 text-sm font-medium text-stone-900 transition hover:border-black/20"
          >
            Landing
          </Link>
          <Link
            href="/login"
            className="rounded-full border border-black/10 bg-white/80 px-4 py-3 text-sm font-medium text-stone-900 transition hover:border-black/20"
          >
            Admin login
          </Link>
        </div>
      </div>

      <div className="mt-8">
        <Suspense
          fallback={
            <div className="rounded-[1.9rem] border border-white/45 bg-white/80 p-8 text-sm text-stone-600 shadow-[0_18px_54px_rgba(24,18,8,0.08)]">
              Загружаю конфигуратор...
            </div>
          }
        >
          <ConfiguratorClient />
        </Suspense>
      </div>
    </main>
  );
}
