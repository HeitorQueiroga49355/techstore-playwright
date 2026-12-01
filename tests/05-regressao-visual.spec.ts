import { test, expect } from '@playwright/test';

/**
 * Exemplo didático de regressão visual com toHaveScreenshot().
 *
 * Atenção importante para equipes em produção:
 * Diferenças sutis de renderização de fontes e anti-aliasing entre macOS, Windows e Linux (CI)
 * podem gerar falsos positivos. Por isso, em times reais costuma-se:
 * 1) Gerar e validar snapshots no mesmo ambiente (ex.: container Docker Linux no CI);
 * 2) Usar tolerância controlada (maxDiffPixelRatio) ou isolar componentes críticos.
 *
 * Para gerar/atualizar o snapshot base localmente:
 *   npx playwright test --grep @visual --update-snapshots --project=chromium
 */
test.describe('Regressão visual @visual', () => {
  test('deve manter a aparência esperada do cabeçalho da TechStore', async ({ page }) => {
    await page.goto('/');

    const cabecalho = page.locator('header');
    await expect(cabecalho).toBeVisible();

    await expect(cabecalho).toHaveScreenshot('cabecalho-techstore.png', {
      maxDiffPixelRatio: 0.05,
    });
  });
});
