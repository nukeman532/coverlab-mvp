import "server-only";

export function getAdminCredentials() {
  return {
    email: process.env.ADMIN_EMAIL || "admin@coverlab.ru",
    password: process.env.ADMIN_PASSWORD || "sportcover2026",
  };
}

export async function validateAdminCredentials(email: string, password: string) {
  const admin = getAdminCredentials();
  return email === admin.email && password === admin.password;
}
