import { spawn } from 'node:child_process';
import { chromium } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const LIMITE_MS = 3000;

const VERDE = '\x1b[32m';
const VERMELHO = '\x1b[31m';
const AMARELO = '\x1b[33m';
const RESET = '\x1b[0m';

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
  throw new Error('Não foi possível iniciar a TechStore para o monitoramento sintético.');
}

async function main() {
  const serverProcess = await ensureServer();
  let browser;

  const inicio = performance.now();
  try {
    browser = await chromium.launch();
    const page = await browser.newPage();

    // 1. Verifica disponibilidade e tempo de renderização da Home
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await page.getByRole('heading', { name: 'Tecnologia que acompanha seu ritmo' }).waitFor();

    // 2. Verifica se a busca crítica de catálogo responde corretamente
    await page.getByLabel('Buscar produtos').fill('Teclado');
    await page.getByRole('heading', { name: 'Teclado Mecânico RGB' }).waitFor();

    const tempoMs = Math.round(performance.now() - inicio);
    const dentroDoSla = tempoMs < LIMITE_MS;

    if (dentroDoSla) {
      console.log(
        `${VERDE}[OK]${RESET} TechStore saudável! Home + busca responderam em ${VERDE}${tempoMs}ms${RESET} (SLA < ${LIMITE_MS}ms).`
      );
    } else {
      console.log(
        `${AMARELO}[ALERTA]${RESET} TechStore respondeu acima do SLA: ${AMARELO}${tempoMs}ms${RESET} (limite: ${LIMITE_MS}ms).`
      );
      process.exitCode = 1;
    }
  } catch (err) {
    const tempoMs = Math.round(performance.now() - inicio);
    console.error(
      `${VERMELHO}[ALERTA]${RESET} Falha no monitoramento sintético após ${tempoMs}ms: ${err.message}`
    );
    process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    if (serverProcess) serverProcess.kill();
  }
}

main();
