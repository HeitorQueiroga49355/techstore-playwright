import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const OUTPUT_PATH = path.resolve('artifacts/catalogo-techstore.pdf');

async function isServerUp() {
  try {
    const res = await fetch(`${BASE_URL}/api/health`);
    return res.ok;
  } catch {
    return false;
  }
}

async function ensureServer() {
  if (await isServerUp()) {
    return null;
  }

  const child = spawn(process.execPath, ['app/server.js'], {
    stdio: 'ignore',
    env: { ...process.env },
  });

  for (let i = 0; i < 30; i++) {
    if (await isServerUp()) return child;
    await new Promise((r) => setTimeout(r, 150));
  }

  child.kill();
  throw new Error('Não foi possível iniciar a TechStore automaticamente.');
}

async function main() {
  const serverProcess = await ensureServer();
  let browser;

  try {
    fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });

    browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

    await page.goto(BASE_URL, { waitUntil: 'load' });
    await page.getByText('Teclado Mecânico RGB').waitFor({ state: 'visible' });

    await page.pdf({
      path: OUTPUT_PATH,
      format: 'A4',
      printBackground: true,
      margin: { top: '16px', right: '16px', bottom: '16px', left: '16px' },
    });

    console.log(`✅ Catálogo em PDF gerado com sucesso em: ${OUTPUT_PATH}`);
  } finally {
    if (browser) await browser.close();
    if (serverProcess) serverProcess.kill();
  }
}

main().catch((err) => {
  console.error('❌ Erro ao gerar catálogo em PDF:', err.message);
  process.exit(1);
});
