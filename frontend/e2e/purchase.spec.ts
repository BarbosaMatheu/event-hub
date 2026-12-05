import { expect, test, type Page } from '@playwright/test';
import { PASSWORD, register, uniqueLogin } from './helpers';

// "Barcelona Java Meetup" is free, in the future and has plenty of tickets in the demo data.

async function reserveJavaMeetup(page: Page): Promise<void> {
  await page.goto('/events');
  await page.getByRole('link', { name: /Barcelona Java Meetup/ }).click();
  await expect(page.getByRole('heading', { name: 'Barcelona Java Meetup' })).toBeVisible();
  await page.getByRole('button', { name: 'Reserve tickets' }).click();
  await expect(page).toHaveURL(/\/orders$/);
}

test('a user can reserve tickets and pay for them', async ({ page }) => {
  await register(page, uniqueLogin());

  await reserveJavaMeetup(page);

  const order = page.getByRole('listitem').filter({ hasText: 'Awaiting payment' }).first();
  await expect(order).toContainText('Barcelona Java Meetup');
  await expect(order).toContainText('Tickets held for');

  await order.getByRole('button', { name: 'Pay now' }).click();

  await expect(page.getByText('Payment received')).toBeVisible();
  await expect(page.getByText('Confirmed', { exact: true })).toBeVisible();
});

test('a reservation can be cancelled', async ({ page }) => {
  await register(page, uniqueLogin());
  await reserveJavaMeetup(page);

  const order = page.getByRole('listitem').filter({ hasText: 'Awaiting payment' }).first();
  await order.getByRole('button', { name: 'Cancel', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel order' }).click();

  await expect(page.getByText('Order cancelled.')).toBeVisible();
  await expect(page.getByText('Cancelled', { exact: true })).toBeVisible();
});

test('buying requires an account and returns to the event after signing up', async ({ page }) => {
  await page.goto('/events');
  await page.getByRole('link', { name: /Barcelona Java Meetup/ }).click();
  await page.getByRole('button', { name: /Log in to buy tickets/ }).click();
  await expect(page).toHaveURL(/\/login/);

  await page.getByRole('link', { name: 'Create an account' }).click();
  await page.getByLabel('Login').fill(uniqueLogin());
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByLabel('Confirm password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Create account' }).click();

  // The app remembers where the visitor was going and brings them back to that event.
  await expect(page).toHaveURL(/\/events\/[0-9a-f-]{36}$/);
  await expect(page.getByRole('heading', { name: 'Barcelona Java Meetup' })).toBeVisible();
});

test('the ticket selector respects its limits', async ({ page }) => {
  await page.goto('/events');
  await page.getByRole('link', { name: /Barcelona Java Meetup/ }).click();

  const fewer = page.getByRole('button', { name: 'Fewer tickets' });
  const more = page.getByRole('button', { name: 'More tickets' });
  await expect(fewer).toBeDisabled();

  for (let i = 0; i < 12; i++) {
    if (await more.isEnabled()) await more.click();
  }

  await expect(more).toBeDisabled();
  await expect(page.locator('output#quantity')).toHaveText('10');
});

test('a new user starts with no orders', async ({ page }) => {
  await register(page, uniqueLogin());

  await page.goto('/orders');

  await expect(page.getByRole('heading', { name: 'You have no orders yet' })).toBeVisible();
});
