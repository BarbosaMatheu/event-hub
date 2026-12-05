import { expect, test, type Page } from '@playwright/test';
import { ADMIN, futureLocal, loginAs } from './helpers';

const adminTabs = (page: Page) => page.getByRole('navigation', { name: 'Admin sections' });

test('an administrator sees the dashboard', async ({ page }) => {
  await loginAs(page, ADMIN.login, ADMIN.password);

  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Admin' }).click();

  await expect(page.getByText('Revenue')).toBeVisible();
  await expect(page.getByText('Tickets sold', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Best sellers' })).toBeVisible();
});

test('an administrator can create a category and an event that visitors then find', async ({ page }) => {
  const suffix = Date.now().toString(36);
  const category = `E2E Category ${suffix}`;
  const title = `E2E Event ${suffix}`;

  await loginAs(page, ADMIN.login, ADMIN.password);
  await page.goto('/admin/categories');

  await page.getByLabel('New category name').fill(category);
  await page.getByRole('button', { name: 'Add category' }).click();
  await expect(page.getByText(category)).toBeVisible();

  await adminTabs(page).getByRole('link', { name: 'Events' }).click();
  await page.getByRole('button', { name: 'New event' }).click();

  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Title').fill(title);
  await dialog.getByLabel('Location').fill('E2E Hall');
  await dialog.getByLabel('Starts at').fill(futureLocal(30));
  await dialog.getByLabel('Category').selectOption({ label: category });
  await dialog.getByLabel('Capacity').fill('25');
  await dialog.getByLabel('Price').fill('12.50');
  await dialog.getByRole('button', { name: 'Create event' }).click();

  await expect(page.getByText('Event created.')).toBeVisible();

  // After logging out, an anonymous visitor can find the new event.
  await page.getByRole('button', { name: 'Log out' }).click();
  await page.goto(`/events?q=${encodeURIComponent(title)}`);
  await expect(page.getByRole('link', { name: new RegExp(title) })).toBeVisible();
});

test('the event form validates its fields', async ({ page }) => {
  await loginAs(page, ADMIN.login, ADMIN.password);
  await page.goto('/admin/events');

  await page.getByRole('button', { name: 'New event' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Create event' }).click();

  await expect(page.getByText('Title is required')).toBeVisible();
  await expect(page.getByText('Choose a category')).toBeVisible();
});

test('a category that is still used by events cannot be deleted', async ({ page }) => {
  await loginAs(page, ADMIN.login, ADMIN.password);
  await page.goto('/admin/categories');

  // "Technology" is used by seeded events.
  const row = page.getByRole('listitem').filter({ hasText: 'Technology' }).first();
  await row.getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete category' }).click();

  await expect(page.getByText(/still has events/)).toBeVisible();
});

test('the orders screen filters by status', async ({ page }) => {
  await loginAs(page, ADMIN.login, ADMIN.password);
  await page.goto('/admin/orders');

  await page.getByRole('button', { name: 'Confirmed' }).click();

  await expect(page.getByRole('button', { name: 'Confirmed' })).toHaveAttribute('aria-pressed', 'true');
});
