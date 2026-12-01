import { defineConfig, devices } from '@playwright/test';

/**
 * Configuração inicial do Playwright para a TechStore.
 * O bloco webServer garante que a aplicação suba automaticamente antes dos testes.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: 'html',

  use: {
    baseURL: 'http://localhost:3000',
    // Captura o Trace automaticamente caso algum teste precise de retry
    trace: 'on-first-retry',
  },

  // Apenas Chromium ativo nesta etapa para manter o feedback instantâneo no hands-on
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  // Sobe a TechStore automaticamente antes da suíte e reaproveita se já estiver rodando localmente
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000/api/health',
    reuseExistingServer: !process.env.CI,
  },
});
