import { defineConfig, devices } from '@playwright/test';

const authFile = 'playwright/.auth/aluno.json';

/**
 * Configuração com Project Dependencies:
 * 1) O projeto "setup" executa o login uma única vez e grava o storageState.
 * 2) O projeto "chromium" depende do "setup" e já inicia autenticado.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: 'html',

  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },

  projects: [
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
    },
    {
      name: 'chromium',
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: authFile,
      },
    },
  ],

  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000/api/health',
    reuseExistingServer: !process.env.CI,
  },
});
