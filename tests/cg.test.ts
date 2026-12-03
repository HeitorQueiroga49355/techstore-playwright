import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('http://localhost:3000/');
  await page.getByRole('textbox', { name: 'CEP para entrega' }).click();
  await page.getByRole('textbox', { name: 'CEP para entrega' }).fill('59900000');
  await page.getByRole('button', { name: 'Calcular frete expresso' }).click();
  await expect(page.getByText('Frete Expresso para')).toBeVisible();
});


// await expect(page.getByText('Frete Expresso para')).toBeVisible();