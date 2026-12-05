import { expect, type Page } from '@playwright/test';

/** The bootstrap administrator that docker compose creates (local demo defaults). */
export const ADMIN = {
  login: process.env.E2E_ADMIN_LOGIN ?? 'admin',
  password: process.env.E2E_ADMIN_PASSWORD ?? 'Admin@12345',
};

export const PASSWORD = 'Password123!';

/** A login that is unique per call, so parallel tests and re-runs never collide. */
export function uniqueLogin(prefix = 'e2e'): string {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/** "YYYY-MM-DDTHH:mm" for an <input type="datetime-local">, `days` days from now. */
export function futureLocal(days: number): string {
  const date = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export async function register(page: Page, login: string, password: string = PASSWORD): Promise<void> {
  await page.goto('/register');
  await page.getByLabel('Login').fill(login);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByLabel('Confirm password').fill(password);
  await page.getByRole('button', { name: 'Create account' }).click();
  // Registration logs the user in: the navbar now offers "Log out".
  await expect(page.getByRole('button', { name: 'Log out' })).toBeVisible();
}

export async function loginAs(page: Page, login: string, password: string): Promise<void> {
  await page.goto('/login');
  await page.getByLabel('Login').fill(login);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('button', { name: 'Log out' })).toBeVisible();
}
