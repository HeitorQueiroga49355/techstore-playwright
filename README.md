# TechStore — Oficina Prática de Automação com Playwright

Repositório completo, autossuficiente e didático para uma **oficina presencial de 2 horas sobre Playwright**.

A aplicação demo (**TechStore**) roda 100% localmente com Node.js puro (sem banco de dados externo, Docker ou dependência de internet durante as demos), e o Playwright sobe o servidor automaticamente via `webServer`.

## Pré-requisitos

- **Node.js 18+** (recomendado 20+)
- **Git**

## Instalação rápida (branches `01` a `06`)

```bash
npm install
npx playwright install chromium
```

> Para testar também Firefox, WebKit e Mobile Safari na branch `05` ou `06`, rode `npx playwright install`.

---

## Guia Completo de Comandos

| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Sobe a **TechStore** manualmente em `http://localhost:3000` |
| `npm run test:e2e` | Executa a suíte do Playwright |
| `npx playwright test --project=chromium --grep-invert "@demo-falha\|@visual"` | Executa todos os testes verdes no Chromium (padrão rápido / CI) |
| `npm run test:ui` | Abre o **UI Mode** interativo do Playwright |
| `npx playwright test --grep @demo-falha --trace on` | Executa a demo de falha proposital gerando `trace.zip` |
| `npm run test:report` | Abre o último relatório HTML gerado |
| `npx playwright test --grep @visual --update-snapshots --project=chromium` | Gera/atualiza o snapshot de regressão visual |
| `npm run extra:pdf` | Exporta o catálogo da TechStore em PDF (`artifacts/catalogo-techstore.pdf`) |
| `npm run extra:monitor` | Executa monitoramento sintético com medição de SLA (< 3s) |

### Credenciais demo da TechStore
- **E-mail:** `aluno@techstore.dev`
- **Senha:** `playwright123`

---

## Mapa das 7 Branches da Oficina

| # | Branch | Foco na Apresentação | Principais Arquivos |
| :-: | :--- | :--- | :--- |
| 1 | `main` | Ponto de partida (sem Playwright) | `app/server.js`, `app/public/*` |
| 2 | `01-setup-primeiro-teste` | Setup + Primeiro Teste (Hands-on) | `playwright.config.ts`, `tests/01-busca-produto.spec.ts` |
| 3 | `02-locators-resiliencia` | Auto-Waiting, Locators Semânticos e Trace Viewer | `tests/02-resiliencia-autowait.spec.ts`, `tests/02-demo-falha-trace.spec.ts` |
| 4 | `03-fluxo-e2e-auth` | Jornada E2E + `storageState` + Page Object | `tests/auth.setup.ts`, `tests/pages/LojaPage.ts`, `tests/03-jornada-compra.spec.ts` |
| 5 | `04-mock-rede-e-api` | `page.route` + Testes Híbridos (API + UI) | `tests/04-mocking-cenarios-erro.spec.ts`, `tests/04-teste-hibrido-api-ui.spec.ts` |
| 6 | `05-cross-browser-mobile-e-extras` | Multi-Browser, Mobile, Visual e Além de Testes | `tests/05-mobile-responsivo.spec.ts`, `tests/05-regressao-visual.spec.ts`, `scripts/*` |
| 7 | `06-ci-cd-final` | Produção e CI/CD no GitHub Actions | `.github/workflows/playwright.yml`, `playwright.config.ts` |

Para alternar entre etapas:

```bash
git checkout <nome-da-branch>
```
