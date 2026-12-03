import { test, expect } from '@playwright/test';

test.describe('Teste híbrido: preparação de dados via API + validação na UI', () => {
  test.afterEach(async ({ request }) => {
    // Boa prática: restaura o estado em memória da TechStore ao final do teste
    // para manter a suíte isolada e determinística.
    const resetResponse = await request.post('/api/reset');
    expect(resetResponse.ok()).toBeTruthy();
  });

  test('deve criar produto promocional via API e validar sua exibição imediata na vitrine', async ({
    request,
    page,
  }) => {
    // Regra de negócio: em vez de preencher formulários lentos de cadastro antes de testar a vitrine,
    // criamos o massa de teste via API em milissegundos e focamos a UI no que realmente importa validar.
    const respostaApi = await request.post('/api/products', {
      data: {
        name: 'SSD NVMe 2TB Edição Relâmpago',
        price: 599.9,
        category: 'Acessórios',
        stock: 5,
        badge: 'Relâmpago',
        description: 'Leitura de 7000MB/s criado via APIRequestContext durante o teste.',
      },
    });

    expect(respostaApi.status()).toBe(201);

    await page.goto('/');

    const cardNovoProduto = page
      .getByRole('article')
      .filter({ hasText: 'SSD NVMe 2TB Edição Relâmpago' });

    await expect(cardNovoProduto).toBeVisible();
    await expect(cardNovoProduto.getByText('R$ 599,90')).toBeVisible();
    await expect(cardNovoProduto.getByText('Relâmpago', { exact: true })).toBeVisible();
  });
});
