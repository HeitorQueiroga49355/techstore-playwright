const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

const DEMO_USER = {
  id: 'usr-001',
  name: 'Aluno TechStore',
  email: 'aluno@techstore.dev',
};

const SESSION_COOKIE_NAME = 'techstore_session';
const SESSION_TOKEN = 'sessao_valida_techstore_aluno';

function createInitialProducts() {
  return [
    {
      id: 'prod-1',
      name: 'Teclado Mecânico RGB',
      price: 349.9,
      category: 'Periféricos',
      stock: 15,
      badge: 'Mais vendido',
      description: 'Switches táteis silenciosos, layout ABNT2 e iluminação configurável.',
    },
    {
      id: 'prod-2',
      name: 'Mouse Sem Fio Pro',
      price: 229.9,
      category: 'Periféricos',
      stock: 22,
      badge: 'Destaque',
      description: 'Sensor óptico de alta precisão com bateria recarregável USB-C.',
    },
    {
      id: 'prod-3',
      name: 'Monitor Ultrawide 29"',
      price: 1499.0,
      category: 'Monitores',
      stock: 8,
      badge: 'Oferta',
      description: 'Painel IPS Full HD ultrawide ideal para produtividade e multitarefa.',
    },
    {
      id: 'prod-4',
      name: 'Headset Gamer Studio',
      price: 399.9,
      category: 'Áudio',
      stock: 12,
      badge: 'Novo',
      description: 'Som estéreo imersivo com microfone com cancelamento de ruído.',
    },
    {
      id: 'prod-5',
      name: 'Webcam Full HD',
      price: 279.9,
      category: 'Vídeo',
      stock: 18,
      badge: 'Em estoque',
      description: 'Resolução 1080p a 60fps com ajuste automático de iluminação.',
    },
    {
      id: 'prod-6',
      name: 'Hub USB-C 7 em 1',
      price: 189.9,
      category: 'Acessórios',
      stock: 30,
      badge: 'Essencial',
      description: 'HDMI 4K, Power Delivery 100W, leitor de cartão SD e 3 portas USB 3.0.',
    },
  ];
}

let products = createInitialProducts();
let orders = [];
let nextOrderNumber = 1001;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(body);
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const cookies = {};
  for (const part of header.split(';')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim();
    cookies[key] = decodeURIComponent(value);
  }
  return cookies;
}

function isAuthenticated(req) {
  const cookies = parseCookies(req);
  return cookies[SESSION_COOKIE_NAME] === SESSION_TOKEN;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) {
        reject(new Error('Payload muito grande'));
      }
    });
    req.on('end', () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('JSON inválido'));
      }
    });
    req.on('error', reject);
  });
}

function serveStaticFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Arquivo não encontrado');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
}

async function handleApi(req, res, urlObj) {
  const { pathname, searchParams } = urlObj;

  if (req.method === 'GET' && pathname === '/api/health') {
    return sendJson(res, 200, { status: 'ok', app: 'TechStore' });
  }

  if (req.method === 'GET' && pathname === '/api/products') {
    const query = (searchParams.get('q') || '').trim().toLowerCase();
    const category = (searchParams.get('category') || '').trim().toLowerCase();

    const filtered = products.filter((item) => {
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.description || '').toLowerCase().includes(query);
      const matchesCategory =
        !category || category === 'todos' || item.category.toLowerCase() === category;
      return matchesQuery && matchesCategory;
    });

    return sendJson(res, 200, filtered);
  }

  if (req.method === 'POST' && pathname === '/api/products') {
    try {
      const body = await readJsonBody(req);
      if (!body.name || typeof body.price !== 'number') {
        return sendJson(res, 400, {
          error: 'Informe ao menos name (string) e price (number).',
        });
      }

      const newProduct = {
        id: `prod-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        name: String(body.name).trim(),
        price: Number(body.price),
        category: String(body.category || 'Promoção').trim(),
        stock: Number.isFinite(body.stock) ? Number(body.stock) : 10,
        badge: String(body.badge || 'Lançamento').trim(),
        description: String(
          body.description || 'Produto cadastrado via API para testes automatizados.'
        ).trim(),
      };

      products = [newProduct, ...products];
      return sendJson(res, 201, newProduct);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === 'GET' && pathname === '/api/shipping') {
    const cepRaw = (searchParams.get('cep') || '01310-100').replace(/\D/g, '');
    const formattedCep =
      cepRaw.length === 8 ? `${cepRaw.slice(0, 5)}-${cepRaw.slice(5)}` : '01310-100';

    // Latência proposital de ~1200ms para demonstrar o Auto-Waiting do Playwright sem sleep
    setTimeout(() => {
      sendJson(res, 200, {
        cep: formattedCep,
        service: 'Frete Expresso',
        price: 19.9,
        estimatedDays: 2,
        message: `Frete Expresso para ${formattedCep}: R$ 19,90 — Entrega em até 2 dias úteis`,
      });
    }, 1200);
    return;
  }

  if (req.method === 'POST' && pathname === '/api/login') {
    try {
      const body = await readJsonBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');

      if (email === DEMO_USER.email && password === 'playwright123') {
        return sendJson(
          res,
          200,
          { user: DEMO_USER },
          {
            'Set-Cookie': `${SESSION_COOKIE_NAME}=${SESSION_TOKEN}; Path=/; HttpOnly; SameSite=Lax`,
          }
        );
      }

      return sendJson(res, 401, {
        error: 'E-mail ou senha inválidos. Use aluno@techstore.dev / playwright123.',
      });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === 'POST' && pathname === '/api/logout') {
    return sendJson(
      res,
      200,
      { ok: true },
      {
        'Set-Cookie': `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`,
      }
    );
  }

  if (req.method === 'GET' && pathname === '/api/me') {
    if (!isAuthenticated(req)) {
      return sendJson(res, 401, { authenticated: false });
    }
    return sendJson(res, 200, { authenticated: true, user: DEMO_USER });
  }

  if (req.method === 'GET' && pathname === '/api/orders') {
    if (!isAuthenticated(req)) {
      return sendJson(res, 401, { error: 'Faça login para visualizar seus pedidos.' });
    }
    return sendJson(res, 200, orders);
  }

  if (req.method === 'POST' && pathname === '/api/checkout') {
    if (!isAuthenticated(req)) {
      return sendJson(res, 401, {
        error: 'Você precisa estar autenticado para finalizar a compra.',
      });
    }

    try {
      const body = await readJsonBody(req);
      const items = Array.isArray(body.items) ? body.items : [];

      if (items.length === 0) {
        return sendJson(res, 400, { error: 'Seu carrinho está vazio.' });
      }

      const total = items.reduce((acc, item) => {
        const product = products.find((p) => p.id === item.id);
        const unitPrice = product ? product.price : Number(item.price) || 0;
        const qty = Number(item.quantity) || 1;
        return acc + unitPrice * qty;
      }, 0);

      const order = {
        orderId: `TS-${nextOrderNumber++}`,
        status: 'confirmado',
        total: Number(total.toFixed(2)),
        items: items.map((item) => ({
          id: item.id,
          name: item.name,
          quantity: Number(item.quantity) || 1,
          price: Number(item.price) || 0,
        })),
        createdAt: new Date().toISOString(),
      };

      orders = [order, ...orders];
      return sendJson(res, 201, order);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === 'POST' && pathname === '/api/reset') {
    products = createInitialProducts();
    orders = [];
    nextOrderNumber = 1001;
    return sendJson(res, 200, {
      status: 'reset',
      productsCount: products.length,
    });
  }

  return sendJson(res, 404, { error: 'Endpoint não encontrado.' });
}

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (urlObj.pathname.startsWith('/api/')) {
    handleApi(req, res, urlObj);
    return;
  }

  // Rotas de página da SPA (suporta navegação direta em /login e /conta)
  if (
    urlObj.pathname === '/' ||
    urlObj.pathname === '/login' ||
    urlObj.pathname === '/conta'
  ) {
    serveStaticFile(res, path.join(PUBLIC_DIR, 'index.html'));
    return;
  }

  // Arquivos estáticos em app/public
  const safePath = path.normalize(urlObj.pathname).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(PUBLIC_DIR, safePath);

  if (filePath.startsWith(PUBLIC_DIR) && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    serveStaticFile(res, filePath);
    return;
  }

  serveStaticFile(res, path.join(PUBLIC_DIR, 'index.html'));
});

server.listen(PORT, () => {
  console.log(`TechStore rodando em http://localhost:${PORT}`);
});
