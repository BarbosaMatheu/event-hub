import { expect, test } from '@playwright/test';

// These rely on the demo catalogue that docker compose loads on first start.

test('the home page lists upcoming events coming from the API', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Coming up' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Barcelona Java Meetup/ })).toBeVisible();
});

test('searching narrows the list and is kept in the URL', async ({ page }) => {
  await page.goto('/events');
  await expect(page.getByRole('link', { name: /Barcelona Java Meetup/ })).toBeVisible();

  await page.getByLabel('Search', { exact: true }).fill('Jazz');

  await expect(page).toHaveURL(/q=Jazz/);
  await expect(page.getByRole('link', { name: /Jazz at the Park/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Barcelona Java Meetup/ })).toHaveCount(0);
});

test('a search with no matches shows a helpful empty state', async ({ page }) => {
  await page.goto('/events?q=zzzz-nothing-matches-this');

  await expect(page.getByRole('heading', { name: 'No events match your search' })).toBeVisible();
});

test('an event page shows its details and availability', async ({ page }) => {
  await page.goto('/events');
  await page.getByRole('link', { name: /Barcelona Java Meetup/ }).click();

  await expect(page.getByRole('heading', { name: 'Barcelona Java Meetup' })).toBeVisible();
  await expect(page.getByText('Tech Hub Barcelona')).toBeVisible();
  await expect(page.getByRole('button', { name: /Log in to buy tickets/ })).toBeVisible();
});

test('unknown routes show the not-found page', async ({ page }) => {
  await page.goto('/this/does/not/exist');

  await expect(page.getByRole('heading', { name: /could not find that page/ })).toBeVisible();
});
