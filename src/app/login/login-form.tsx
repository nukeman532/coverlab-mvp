"use client";

import { useActionState } from "react";

import { loginAction, type LoginState } from "@/app/actions";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="mt-8 space-y-4">
      <div>
        <label
          htmlFor="email"
          className="text-xs uppercase tracking-[0.24em] text-stone-500"
        >
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          defaultValue="admin@coverlab.ru"
          className="mt-2 w-full rounded-[1.15rem] border border-black/8 bg-white px-4 py-3 text-sm text-stone-900 outline-none ring-0 transition focus:border-stone-950"
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="text-xs uppercase tracking-[0.24em] text-stone-500"
        >
          Пароль
        </label>
        <input
          id="password"
          name="password"
          type="password"
          defaultValue="sportcover2026"
          className="mt-2 w-full rounded-[1.15rem] border border-black/8 bg-white px-4 py-3 text-sm text-stone-900 outline-none ring-0 transition focus:border-stone-950"
        />
      </div>

      {state.message ? (
        <p className="rounded-2xl bg-orange-50 px-4 py-3 text-sm text-orange-900">
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-stone-950 px-5 py-3 text-sm font-semibold text-white transition hover:translate-y-[-1px] disabled:opacity-60"
      >
        {pending ? "Входим..." : "Войти в dashboard"}
      </button>
    </form>
  );
}
