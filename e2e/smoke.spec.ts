import { test, expect } from '@playwright/test';

test('launches the Sankalp home dashboard', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /tap to begin/i }).click();
  await expect(page.getByRole('heading', { name: /today at a glance/i })).toBeVisible();
  await expect(page.getByRole('navigation', { name: /primary/i })).toBeVisible();
  await page.getByRole('button', { name: 'Planner', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Your planner' })).toBeVisible();
  await expect(page.getByRole('button', { name: /quick-add a task/i })).toBeVisible();
  await page.getByRole('button', { name: 'Reports', exact: true }).click();
  await expect(page.getByRole('heading', { name: /your reports/i })).toBeVisible();
  await expect(page.getByText(/self-reflection/i)).toBeVisible();
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await expect(page.getByText(/backup and restore/i)).toBeVisible();
  await expect(page.getByText(/browser storage is not guaranteed permanent/i)).toBeVisible();
});
