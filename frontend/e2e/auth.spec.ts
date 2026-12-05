import { expect, test } from '@playwright/test';
import { loginAs, PASSWORD, register, uniqueLogin } from './helpers';

test('protected pages send anonymous visitors to the login page', async ({ page }) => {
  await page.goto('/orders');

  await expect(page).toHaveURL(/\/login/);
});

test('registering logs the user in and logging out ends the session', async ({ page }) => {
  await register(page, uniqueLogin());

  await page.getByRole('button', { name: 'Log out' }).click();

  await expect(page.getByRole('link', { name: 'Log in' })).toBeVisible();
  await page.goto('/orders');
  await expect(page).toHaveURL(/\/login/);
});

test('the session survives a page reload', async ({ page }) => {
  await register(page, uniqueLogin());

  await page.reload();

  await expect(page.getByRole('button', { name: 'Log out' })).toBeVisible();
});

test('a wrong password shows a generic error', async ({ page }) => {
  const login = uniqueLogin();
  await register(page, login);
  await page.getByRole('button', { name: 'Log out' }).click();

  await page.goto('/login');
  await page.getByLabel('Login').fill(login);
  await page.getByLabel('Password', { exact: true }).fill('Wrong-password-1');
  await page.getByRole('button', { name: 'Log in' }).click();

  await expect(page.getByRole('alert').first()).toContainText('Invalid login or password');
});

test('the registration form validates before calling the server', async ({ page }) => {
  await page.goto('/register');
  await page.getByLabel('Login').fill('ab');
  await page.getByLabel('Password', { exact: true }).fill('short');
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page.getByText(/between 3 and 50 characters/)).toBeVisible();
  await expect(page.getByText(/at least 8 characters/).first()).toBeVisible();
});

test('registering an existing login is refused', async ({ page }) => {
  const login = uniqueLogin();
  await register(page, login);
  await page.getByRole('button', { name: 'Log out' }).click();

  await page.goto('/register');
  await page.getByLabel('Login').fill(login);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByLabel('Confirm password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page.getByText(/already in use/)).toBeVisible();
});

test('regular users cannot open the admin area', async ({ page }) => {
  await register(page, uniqueLogin());

  await page.goto('/admin');

  await expect(page.getByRole('heading', { name: /have access/ })).toBeVisible();
});

test('a user can log in again with the credentials they registered', async ({ page }) => {
  const login = uniqueLogin();
  await register(page, login);
  await page.getByRole('button', { name: 'Log out' }).click();

  await loginAs(page, login, PASSWORD);
});
