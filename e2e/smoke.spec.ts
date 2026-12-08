import { expect, test } from '@playwright/test';

test('la app web carga', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#root')).toBeVisible();
});
