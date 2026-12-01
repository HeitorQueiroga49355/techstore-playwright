import { test, expect } from '@playwright/test';

/**
 * Teste propositalmente quebrado para demonstração ao vivo do Trace Viewer.
 *
 * Como usar na oficina:
 *   npx playwright test --grep @demo-falha --trace on
 *   npx playwright show-trace test-results/<pasta-do-teste>/trace.zip
 *
 * Para rodar apenas os testes verdes:
 *   npx playwright test --grep-invert @demo-falha
 */
test('deve validar preço promocional incorreto para demonstrar o Trace Viewer @demo-falha', async ({
  page,
}) => {
  await page.goto('/');

  await page.getByLabel('Buscar produtos').fill('Teclado');

  const cardTeclado = page.getByRole('article').filter({ hasText: 'Teclado Mecânico RGB' });
  await expect(cardTeclado).toBeVisible();

  // Falha proposital: o preço real na TechStore é R$ 349,90, não R$ 99,90.
  // No Trace Viewer conseguimos inspecionar o DOM exato, a requisição /api/products e o diff.
  await expect(cardTeclado.getByText('R$ 99,90')).toBeVisible({ timeout: 2500 });
});
