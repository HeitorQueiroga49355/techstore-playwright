# TechStore — Oficina Prática de Automação com Playwright

Repositório didático e autossuficiente criado para uma **oficina presencial de 2 horas sobre Playwright**.

A aplicação demo (**TechStore**) roda 100% localmente com Node.js puro (sem banco de dados externo, Docker ou internet durante as demonstrações) e serve como base para as **7 branches progressivas** da apresentação.

## Pré-requisitos

- **Node.js 18+** (recomendado 20+)
- **Git**

## Rodando a TechStore localmente

```bash
npm run dev
```

Acesse: [http://localhost:3000](http://localhost:3000)

### Credenciais demo de acesso
- **E-mail:** `aluno@techstore.dev`
- **Senha:** `playwright123`

### Endpoints úteis da aplicação
- `GET /api/health` — verificação de saúde (`{ status: "ok" }`)
- `GET /api/products?q=...` — catálogo e busca de produtos
- `POST /api/products` — criação de produto temporário em memória (usado nos testes híbridos)
- `GET /api/shipping?cep=...` — simulação de frete expresso com latência realista (~1200ms)
- `POST /api/login` / `POST /api/checkout` / `GET /api/orders` — fluxo autenticado de compra
- `POST /api/reset` — restaura o catálogo e os pedidos para o estado inicial

---

## Mapa das 7 Branches da Oficina

Cada branch representa um marco pronto da apresentação:

| Branch | Etapa da Oficina | O que adiciona |
| :--- | :--- | :--- |
| `main` | Ponto de partida | Apenas a aplicação **TechStore** pronta (sem Playwright instalado) |
| `01-setup-primeiro-teste` | Setup + Primeiro Teste | Instalação do Playwright, `playwright.config.ts` com `webServer` e primeiro teste de busca |
| `02-locators-resiliencia` | Resiliência e Debugging | Locators orientados ao usuário, auto-waiting com frete lento e demo de falha com Trace Viewer (`@demo-falha`) |
| `03-fluxo-e2e-auth` | E2E + Autenticação | `storageState` com `auth.setup.ts`, Page Object simples (`LojaPage`) e jornada de compra |
| `04-mock-rede-e-api` | Rede + Testes Híbridos | Mocking de erro 500 e estado vazio com `page.route` + criação de dados via API (`request`) |
| `05-cross-browser-mobile-e-extras` | Multi-Browser e Extras | Chromium, Firefox, WebKit, Mobile Safari, regressão visual (`@visual`), geração de PDF e monitoramento sintético |
| `06-ci-cd-final` | Produção e CI/CD | Workflow completo no GitHub Actions com upload de relatórios e configuração otimizada para CI |

Para navegar entre as etapas durante a oficina:

```bash
git checkout 01-setup-primeiro-teste
```
