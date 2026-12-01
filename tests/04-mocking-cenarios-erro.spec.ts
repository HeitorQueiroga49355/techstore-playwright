import { test, expect } from '@playwright/test';
import { LojaPage } from './pages/LojaPage';

test.describe('Controle de rede e simulação de falhas com page.route', () => {
  test('deve exibir alerta amigável quando o gateway de pagamento retornar erro 500', async ({
    page,
  }) => {
    // Regra de negócio: se o serviço de pagamento cair, o usuário deve receber uma orientação clara
    // em vez de uma tela travada ou erro técnico genérico. Com page.route testamos isso sem derrubar o servidor.
    await page.route('**/api/checkout', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Erro simulado no gateway de pagamento' }),
      });
    });

    const loja = new LojaPage(page);
    await loja.acessarHome();
    await loja.adicionarProdutoAoCarrinho('Headset Gamer Studio');
    await loja.abrirCarrinho();
    await loja.finalizarCompra();

    await expect(page.getByRole('alert')).toHaveText(
      'Não foi possível concluir o pagamento no momento. Tente novamente em instantes.'
    );
  });

  test('deve exibir estado vazio quando a API de catálogo retornar lista vazia', async ({
    page,
  }) => {
    // Regra de negócio: quando não houver produtos disponíveis, a vitrine deve comunicar o estado vazio
    // de forma clara para o cliente.
    await page.route('**/api/products*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });

    await page.goto('/');

    await expect(page.getByText('Nenhum produto encontrado.')).toBeVisible();
  });
});
