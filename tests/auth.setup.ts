import { test as setup, expect } from '@playwright/test';

const authFile = 'playwright/.auth/aluno.json';

/**
 * Projeto de setup: autentica uma única vez antes da suíte e salva cookies + localStorage.
 * Isso evita repetir o fluxo de login em cada teste, reduzindo tempo e fragilidade.
 */
setup('autenticar usuário demo da TechStore', async ({ page }) => {
  await page.goto('/login');

  await page.getByLabel('E-mail').fill('aluno@techstore.dev');
  await page.getByLabel('Senha').fill('playwright123');
  await page.getByRole('button', { name: 'Acessar conta' }).click();

  await expect(page).toHaveURL(/\/conta/);
  await expect(page.getByRole('heading', { name: 'Meus Pedidos' })).toBeVisible();

  await page.context().storageState({ path: authFile });
});
