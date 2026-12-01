import { test, expect } from '@playwright/test';

test.describe('Locators orientados ao usuário e Auto-Waiting', () => {
  test('deve calcular frete expresso com latência real sem usar sleep', async ({ page }) => {
    // Regra de negócio: o cálculo de frete consulta um serviço externo mais lento (~1200ms).
    // Com Web-First Assertions, o Playwright aguarda automaticamente até o resultado aparecer,
    // eliminando a necessidade de waitForTimeout (que deixa testes lentos e frágeis).
    await page.goto('/');

    await page.getByLabel('CEP para entrega').fill('01310-100');
    await page.getByRole('button', { name: 'Calcular frete expresso' }).click();

    // Feedback imediato de carregamento
    await expect(page.getByText('Calculando frete...')).toBeVisible();

    // Auto-waiting em ação: espera a resposta assíncrona sem nenhum sleep manual
    await expect(
      page.getByText(/Frete Expresso para 01310-100: R\$ 19,90/)
    ).toBeVisible();
  });

  test('deve filtrar produtos por categoria usando locators semânticos', async ({ page }) => {
    // Regra de negócio: navegar por categorias garante que o cliente encontre o departamento certo
    // mesmo que classes CSS ou a estrutura interna do HTML mudem no futuro.
    await page.goto('/');

    await page.getByRole('button', { name: 'Monitores' }).click();

    await expect(page.getByRole('heading', { name: 'Monitor Ultrawide 29"' })).toBeVisible();
    await expect(page.getByText('Teclado Mecânico RGB')).toBeHidden();
  });
});
