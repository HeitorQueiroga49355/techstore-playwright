import { Page, Locator } from '@playwright/test';

/**
 * Page Object enxuto da TechStore.
 * Centraliza as ações mais frequentes do catálogo e do carrinho para manter os testes
 * legíveis como regras de negócio.
 */
export class LojaPage {
  readonly page: Page;
  readonly campoBusca: Locator;
  readonly botaoCarrinho: Locator;
  readonly dialogoCarrinho: Locator;
  readonly botaoFinalizarCompra: Locator;

  constructor(page: Page) {
    this.page = page;
    this.campoBusca = page.getByLabel('Buscar produtos');
    this.botaoCarrinho = page.getByRole('button', { name: 'Abrir carrinho' });
    this.dialogoCarrinho = page.getByRole('dialog', { name: 'Carrinho de compras' });
    this.botaoFinalizarCompra = this.dialogoCarrinho.getByRole('button', {
      name: 'Finalizar compra',
    });
  }

  async acessarHome() {
    await this.page.goto('/');
  }

  async buscarProduto(termo: string) {
    await this.campoBusca.fill(termo);
  }

  cardDoProduto(nomeProduto: string): Locator {
    return this.page.getByRole('article').filter({ hasText: nomeProduto });
  }

  async adicionarProdutoAoCarrinho(nomeProduto: string) {
    await this.cardDoProduto(nomeProduto)
      .getByRole('button', { name: 'Adicionar ao carrinho' })
      .click();
  }

  async abrirCarrinho() {
    await this.botaoCarrinho.click();
  }

  async finalizarCompra() {
    await this.botaoFinalizarCompra.click();
  }
}
