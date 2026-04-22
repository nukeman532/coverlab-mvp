import Link from "next/link";

import { LoginForm } from "@/app/login/login-form";

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center px-6 py-16">
      <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p className="text-xs uppercase tracking-[0.38em] text-stone-500">
            CoverLab Admin
          </p>
          <h1 className="mt-4 max-w-xl text-5xl font-semibold tracking-tight text-stone-950">
            Доступ к панели заявок, воронке и активности Telegram-бота.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-stone-600">
            Авторизация нужна для критерия курса и для нормального admin-flow:
            заявки, популярные комбинации, конверсии и тест Telegram-сценария
            собраны в одном месте.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 text-sm text-stone-600">
            <span className="rounded-full border border-black/8 bg-white/70 px-4 py-2">
              Demo creds: admin@coverlab.ru / sportcover2026
            </span>
            <Link
              href="/"
              className="rounded-full border border-black/8 bg-white/70 px-4 py-2 transition hover:border-black/16"
            >
              Назад на landing
            </Link>
          </div>
        </div>

        <div className="rounded-[2rem] border border-white/45 bg-white/82 p-8 shadow-[0_24px_80px_rgba(24,18,8,0.12)] backdrop-blur">
          <p className="text-xs uppercase tracking-[0.28em] text-stone-500">
            Sign in
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-stone-950">
            Только для admin-кабинета
          </h2>
          <p className="mt-3 text-sm leading-7 text-stone-600">
            После логина откроется dashboard с лидами, аналитикой и экспортным
            контуром для менеджера.
          </p>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
