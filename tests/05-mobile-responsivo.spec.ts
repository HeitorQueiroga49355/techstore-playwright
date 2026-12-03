import { test, expect } from '@playwright/test';

test.describe('Experiência mobile responsiva', () => {
  // Emula viewport de smartphone para garantir comportamento consistente
  // tanto no projeto mobile-safari quanto ao rodar isoladamente em chromium.
  test.use({ viewport: { width: 390, height: 844 } });

  test('deve exibir menu hambúrguer em telas pequenas e permitir navegar para Meus Pedidos', async ({
    page,
  }) => {
    // Regra de negócio: clientes no celular precisam acessar a navegação principal
    // sem quebra de layout e conseguir chegar à área "Meus Pedidos".
    await page.goto('/');

    const botaoMenu = page.getByRole('button', { name: 'Abrir menu' });
    await expect(botaoMenu).toBeVisible();

    await botaoMenu.click();

    const menuMobile = page.getByRole('navigation', { name: 'Menu mobile' });
    await expect(menuMobile).toBeVisible();

    await menuMobile.getByRole('link', { name: 'Meus Pedidos' }).click();

    await expect(page).toHaveURL(/\/conta/);
    await expect(page.getByRole('heading', { name: 'Meus Pedidos' })).toBeVisible();
  });
});
