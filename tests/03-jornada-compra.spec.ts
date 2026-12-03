import { test, expect } from '@playwright/test';
import { LojaPage } from './pages/LojaPage';

test.describe('Jornada E2E autenticada com storageState', () => {
  test('usuário autenticado deve adicionar produto ao carrinho e concluir checkout', async ({
    page,
  }) => {
    // Regra de negócio: cliente logado consegue escolher um produto e finalizar o pedido ponta a ponta
    const loja = new LojaPage(page);
    await loja.acessarHome();

    await loja.adicionarProdutoAoCarrinho('Mouse Sem Fio Pro');
    await expect(loja.botaoCarrinho).toContainText('1');

    await loja.abrirCarrinho();
    await expect(loja.dialogoCarrinho).toBeVisible();
    await expect(loja.dialogoCarrinho.getByText('Mouse Sem Fio Pro')).toBeVisible();

    await loja.finalizarCompra();

    await expect(loja.dialogoCarrinho.getByText('Pedido confirmado com sucesso!')).toBeVisible();
    await expect(loja.dialogoCarrinho.getByText(/Código:\s*TS-/)).toBeVisible();
  });

  test('usuário autenticado deve acessar Meus Pedidos diretamente sem novo login', async ({
    page,
  }) => {
    // Regra de negócio: graças ao storageState salvo no projeto "setup",
    // a sessão já nasce autenticada e podemos ir direto para a área logada (/conta)
    await page.goto('/conta');

    await expect(page.getByRole('heading', { name: 'Meus Pedidos' })).toBeVisible();
    await expect(page.getByText('Olá, Aluno TechStore')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Acessar conta' })).toBeHidden();
  });
});
