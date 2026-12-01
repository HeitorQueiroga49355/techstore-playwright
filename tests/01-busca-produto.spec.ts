import { test, expect } from '@playwright/test';

test.describe('Catálogo e busca da TechStore', () => {
  test('deve carregar a página inicial com o catálogo de produtos', async ({ page }) => {
    // Regra de negócio: o cliente precisa ver imediatamente a vitrine e os produtos disponíveis
    await page.goto('/');

    await expect(page).toHaveTitle(/TechStore/);
    await expect(
      page.getByRole('heading', { name: 'Tecnologia que acompanha seu ritmo' })
    ).toBeVisible();
    await expect(page.getByText('Teclado Mecânico RGB')).toBeVisible();
  });

  test('deve filtrar produtos ao buscar por "Teclado"', async ({ page }) => {
    // Regra de negócio: a busca rápida deve destacar apenas os itens compatíveis com o termo digitado
    await page.goto('/');

    await page.getByLabel('Buscar produtos').fill('Teclado');

    await expect(page.getByRole('heading', { name: 'Teclado Mecânico RGB' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Monitor Ultrawide 29"' })).toBeHidden();
  });
});
