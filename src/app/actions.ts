"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { validateAdminCredentials } from "@/lib/auth";
import { createAdminSession, clearAdminSession } from "@/lib/session";

export type LoginState = {
  message?: string;
};

const loginSchema = z.object({
  email: z.email("Укажи корректный email."),
  password: z.string().min(4, "Пароль слишком короткий."),
});

export async function loginAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      message: parsed.error.issues[0]?.message ?? "Проверь данные формы.",
    };
  }

  const isValid = await validateAdminCredentials(
    parsed.data.email,
    parsed.data.password,
  );

  if (!isValid) {
    return {
      message: "Неверный email или пароль.",
    };
  }

  await createAdminSession(parsed.data.email);
  redirect("/dashboard");
}

export async function logoutAction() {
  await clearAdminSession();
  redirect("/login");
}
