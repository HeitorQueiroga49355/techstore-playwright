const state = {
  user: null,
  products: [],
  cart: [],
  searchQuery: '',
  selectedCategory: 'Todos',
  shippingStatus: '',
  shippingReady: false,
  orders: [],
  lastOrder: null,
};

const CATEGORIES = ['Todos', 'Periféricos', 'Monitores', 'Áudio', 'Vídeo', 'Acessórios'];

function formatCurrency(value) {
  return Number(value).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function saveCartToStorage() {
  try {
    localStorage.setItem('techstore_cart', JSON.stringify(state.cart));
  } catch {
    // Ignora erros de storage em modos restritos
  }
}

function loadCartFromStorage() {
  try {
    const raw = localStorage.getItem('techstore_cart');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) state.cart = parsed;
    }
  } catch {
    state.cart = [];
  }
}

async function syncAuthSession() {
  try {
    const res = await fetch('/api/me');
    if (res.ok) {
      const data = await res.json();
      state.user = data.user;
      localStorage.setItem('techstore_user', JSON.stringify(data.user));
    } else {
      state.user = null;
      localStorage.removeItem('techstore_user');
    }
  } catch {
    state.user = null;
  }
  renderAuthSlots();
}

function renderAuthSlots() {
  const desktopSlot = document.getElementById('desktop-auth-slot');
  const mobileSlot = document.getElementById('mobile-auth-slot');

  if (state.user) {
    const html = `
      <span class="auth-inline">
        <span class="user-pill">${escapeHtml(state.user.name)}</span>
        <button type="button" class="btn btn-ghost btn-sm" data-action="logout">Sair</button>
      </span>
    `;
    desktopSlot.innerHTML = html;
    mobileSlot.innerHTML = html;
  } else {
    const html = `<a href="/login" class="btn btn-primary btn-sm" data-nav="/login">Entrar</a>`;
    desktopSlot.innerHTML = html;
    mobileSlot.innerHTML = html;
  }

  document.querySelectorAll('[data-action="logout"]').forEach((btn) => {
    btn.addEventListener('click', handleLogout);
  });
}

async function handleLogout() {
  await fetch('/api/logout', { method: 'POST' });
  state.user = null;
  state.orders = [];
  localStorage.removeItem('techstore_user');
  renderAuthSlots();
  navigate('/');
}

function updateCartBadge() {
  const totalItems = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const badge = document.getElementById('cart-badge');
  badge.textContent = String(totalItems);
}

function addToCart(productId) {
  const product = state.products.find((p) => p.id === productId);
  if (!product) return;

  const existing = state.cart.find((item) => item.id === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
    });
  }

  saveCartToStorage();
  updateCartBadge();
}

function removeFromCart(productId) {
  state.cart = state.cart.filter((item) => item.id !== productId);
  saveCartToStorage();
  updateCartBadge();
  renderCartContents();
}

function openCart() {
  document.getElementById('cart-feedback').innerHTML = '';
  renderCartContents();
  document.getElementById('cart-backdrop').hidden = false;
}

function closeCart() {
  document.getElementById('cart-backdrop').hidden = true;
}

function renderCartContents() {
  const cartBody = document.getElementById('cart-body');
  const cartTotal = document.getElementById('cart-total');
  const checkoutBtn = document.getElementById('checkout-button');

  if (state.cart.length === 0) {
    cartBody.innerHTML = `<p class="product-desc">Seu carrinho está vazio no momento.</p>`;
    cartTotal.textContent = formatCurrency(0);
    checkoutBtn.disabled = true;
    return;
  }

  const total = state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartTotal.textContent = formatCurrency(total);
  checkoutBtn.disabled = false;

  cartBody.innerHTML = state.cart
    .map(
      (item) => `
      <div class="cart-item">
        <div>
          <strong>${escapeHtml(item.name)}</strong>
          <div class="product-stock">${item.quantity}x ${formatCurrency(item.price)}</div>
        </div>
        <button
          type="button"
          class="btn btn-ghost btn-sm"
          data-remove-item="${escapeHtml(item.id)}"
          aria-label="Remover ${escapeHtml(item.name)}"
        >
          Remover
        </button>
      </div>
    `
    )
    .join('');

  cartBody.querySelectorAll('[data-remove-item]').forEach((btn) => {
    btn.addEventListener('click', () => {
      removeFromCart(btn.getAttribute('data-remove-item'));
    });
  });
}

async function handleCheckout() {
  const feedback = document.getElementById('cart-feedback');
  const checkoutBtn = document.getElementById('checkout-button');
  feedback.innerHTML = '';

  if (!state.user) {
    feedback.innerHTML = `
      <div class="alert alert-danger" role="alert">
        Faça login para finalizar sua compra.
      </div>
    `;
    return;
  }

  checkoutBtn.disabled = true;
  checkoutBtn.textContent = 'Processando pagamento...';

  try {
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: state.cart }),
    });

    if (res.status === 500 || res.status === 402 || !res.ok) {
      feedback.innerHTML = `
        <div class="alert alert-danger" role="alert">
          Não foi possível concluir o pagamento no momento. Tente novamente em instantes.
        </div>
      `;
      return;
    }

    const order = await res.json();
    state.lastOrder = order;
    state.cart = [];
    saveCartToStorage();
    updateCartBadge();
    renderCartContents();

    feedback.innerHTML = `
      <div class="alert alert-success" role="status">
        <strong>Pedido confirmado com sucesso!</strong><br />
        Código: <strong>${escapeHtml(order.orderId)}</strong> — Total: ${formatCurrency(order.total)}
        <div style="margin-top: 8px;">
          <button type="button" class="btn btn-outline btn-sm" id="go-orders-btn">Ver meus pedidos</button>
        </div>
      </div>
    `;

    const goOrdersBtn = document.getElementById('go-orders-btn');
    if (goOrdersBtn) {
      goOrdersBtn.addEventListener('click', () => {
        closeCart();
        navigate('/conta');
      });
    }
  } catch {
    feedback.innerHTML = `
      <div class="alert alert-danger" role="alert">
        Não foi possível concluir o pagamento no momento. Tente novamente em instantes.
      </div>
    `;
  } finally {
    checkoutBtn.textContent = 'Finalizar compra';
    checkoutBtn.disabled = state.cart.length === 0;
  }
}

async function fetchProducts() {
  const params = new URLSearchParams();
  if (state.searchQuery.trim()) {
    params.set('q', state.searchQuery.trim());
  }
  if (state.selectedCategory && state.selectedCategory !== 'Todos') {
    params.set('category', state.selectedCategory);
  }

  const queryString = params.toString();
  const url = queryString ? `/api/products?${queryString}` : '/api/products';

  const res = await fetch(url);
  if (res.ok) {
    state.products = await res.json();
  } else {
    state.products = [];
  }
  renderProductsGrid();
}

function renderProductsGrid() {
  const container = document.getElementById('products-container');
  if (!container) return;

  if (!Array.isArray(state.products) || state.products.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p><strong>Nenhum produto encontrado.</strong></p>
        <p>Tente ajustar o termo de busca ou selecionar outra categoria.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="products-grid">
      ${state.products
        .map(
          (product) => `
          <article class="product-card" data-product-id="${escapeHtml(product.id)}">
            <div>
              <div class="product-top">
                <span class="product-category">${escapeHtml(product.category)}</span>
                <span class="product-badge">${escapeHtml(product.badge)}</span>
              </div>
              <h3>${escapeHtml(product.name)}</h3>
              <p class="product-desc">${escapeHtml(product.description || '')}</p>
            </div>
            <div>
              <div class="product-meta">
                <span class="product-price">${formatCurrency(product.price)}</span>
                <span class="product-stock">${product.stock} em estoque</span>
              </div>
              <button
                type="button"
                class="btn btn-primary btn-full"
                data-add-cart="${escapeHtml(product.id)}"
              >
                Adicionar ao carrinho
              </button>
            </div>
          </article>
        `
        )
        .join('')}
    </div>
  `;

  container.querySelectorAll('[data-add-cart]').forEach((btn) => {
    btn.addEventListener('click', () => {
      addToCart(btn.getAttribute('data-add-cart'));
    });
  });
}

async function renderCatalogView() {
  const root = document.getElementById('app-root');
  root.innerHTML = `
    <section class="hero">
      <h1>Tecnologia que acompanha seu ritmo</h1>
      <p>Periféricos, monitores e acessórios selecionados com entrega rápida para todo o Brasil.</p>
    </section>

    <section class="controls-grid" aria-label="Busca e cálculo de frete">
      <div class="panel">
        <label for="busca-produtos" class="field-label">Buscar produtos</label>
        <input
          id="busca-produtos"
          type="search"
          class="input"
          placeholder="Ex.: Teclado, Mouse, Monitor..."
          value="${escapeHtml(state.searchQuery)}"
        />
      </div>

      <div class="panel">
        <div class="shipping-row">
          <div class="shipping-input-wrap">
            <label for="cep-frete" class="field-label">CEP para entrega</label>
            <input
              id="cep-frete"
              type="text"
              class="input"
              placeholder="01310-100"
              value="01310-100"
            />
          </div>
          <button type="button" id="calc-shipping-btn" class="btn btn-outline">
            Calcular frete expresso
          </button>
        </div>
        <div id="shipping-result" class="shipping-status" role="status" aria-live="polite"></div>
      </div>
    </section>

    <section class="categories-bar" aria-label="Filtrar por categoria">
      ${CATEGORIES.map(
        (cat) => `
        <button
          type="button"
          class="chip ${state.selectedCategory === cat ? 'active' : ''}"
          data-category="${escapeHtml(cat)}"
        >
          ${escapeHtml(cat)}
        </button>
      `
      ).join('')}
    </section>

    <section aria-label="Catálogo de produtos">
      <div id="products-container">
        <p class="product-desc">Carregando catálogo...</p>
      </div>
    </section>
  `;

  const searchInput = document.getElementById('busca-produtos');
  let searchDebounce = null;
  searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => {
      fetchProducts();
    }, 120);
  });

  document.querySelectorAll('[data-category]').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.selectedCategory = chip.getAttribute('data-category');
      document.querySelectorAll('[data-category]').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      fetchProducts();
    });
  });

  const shippingBtn = document.getElementById('calc-shipping-btn');
  const shippingResult = document.getElementById('shipping-result');
  shippingBtn.addEventListener('click', async () => {
    const cep = document.getElementById('cep-frete').value.trim() || '01310-100';
    shippingBtn.disabled = true;
    shippingResult.classList.remove('ready');
    shippingResult.textContent = 'Calculando frete...';

    try {
      const res = await fetch(`/api/shipping?cep=${encodeURIComponent(cep)}`);
      const data = await res.json();
      shippingResult.classList.add('ready');
      shippingResult.textContent = data.message;
    } catch {
      shippingResult.textContent = 'Não foi possível calcular o frete agora.';
    } finally {
      shippingBtn.disabled = false;
    }
  });

  await fetchProducts();
}

function renderLoginView() {
  const root = document.getElementById('app-root');
  root.innerHTML = `
    <section class="auth-card">
      <h1>Acessar sua conta</h1>
      <p class="auth-subtitle">Entre para finalizar compras e acompanhar seus pedidos na TechStore.</p>

      <div id="login-error"></div>

      <form id="login-form">
        <div class="form-group">
          <label for="login-email" class="field-label">E-mail</label>
          <input id="login-email" name="email" type="email" class="input" required autocomplete="email" />
        </div>

        <div class="form-group">
          <label for="login-senha" class="field-label">Senha</label>
          <input id="login-senha" name="password" type="password" class="input" required autocomplete="current-password" />
        </div>

        <button type="submit" class="btn btn-primary btn-full">Acessar conta</button>
      </form>

      <div class="demo-credentials">
        <strong>Credenciais demo da oficina:</strong><br />
        E-mail: <code>aluno@techstore.dev</code><br />
        Senha: <code>playwright123</code>
      </div>
    </section>
  `;

  const form = document.getElementById('login-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-senha').value;
    const errorBox = document.getElementById('login-error');
    errorBox.innerHTML = '';

    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      errorBox.innerHTML = `
        <div class="alert alert-danger" role="alert">
          ${escapeHtml(data.error || 'Falha ao autenticar.')}
        </div>
      `;
      return;
    }

    const data = await res.json();
    state.user = data.user;
    localStorage.setItem('techstore_user', JSON.stringify(data.user));
    renderAuthSlots();
    navigate('/conta');
  });
}

async function renderAccountView() {
  const root = document.getElementById('app-root');

  if (!state.user) {
    root.innerHTML = `
      <section class="panel">
        <h1>Meus Pedidos</h1>
        <p class="product-desc">Faça login para visualizar seu histórico de compras na TechStore.</p>
        <div style="margin-top: 14px;">
          <a href="/login" class="btn btn-primary" data-nav="/login">Ir para o login</a>
        </div>
      </section>
    `;
    return;
  }

  root.innerHTML = `
    <section>
      <h1>Meus Pedidos</h1>
      <p class="product-desc">Olá, <strong>${escapeHtml(state.user.name)}</strong> (${escapeHtml(state.user.email)}).</p>
      <div id="orders-container" class="orders-list">
        <p class="product-desc">Carregando pedidos...</p>
      </div>
    </section>
  `;

  const res = await fetch('/api/orders');
  const container = document.getElementById('orders-container');
  if (!res.ok) {
    container.innerHTML = `<div class="alert alert-danger" role="alert">Não foi possível carregar seus pedidos.</div>`;
    return;
  }

  state.orders = await res.json();
  if (state.orders.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p><strong>Você ainda não realizou nenhum pedido.</strong></p>
        <p>Explore o catálogo e adicione produtos ao carrinho para concluir sua primeira compra.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = state.orders
    .map(
      (order) => `
      <article class="order-card">
        <div class="order-header">
          <strong>Pedido ${escapeHtml(order.orderId)}</strong>
          <span class="product-badge">${escapeHtml(order.status)}</span>
        </div>
        <div class="product-desc">
          Itens: ${order.items.map((i) => `${i.quantity}x ${escapeHtml(i.name)}`).join(', ')}
        </div>
        <div style="margin-top: 8px;">
          <strong>Total: ${formatCurrency(order.total)}</strong>
        </div>
      </article>
    `
    )
    .join('');
}

function setActiveNav(pathname) {
  document.querySelectorAll('.nav-link').forEach((link) => {
    const target = link.getAttribute('data-nav');
    link.classList.toggle('active', target === pathname);
  });
}

function closeMobileMenu() {
  const mobileNav = document.getElementById('mobile-nav');
  const menuBtn = document.getElementById('mobile-menu-button');
  mobileNav.hidden = true;
  menuBtn.setAttribute('aria-expanded', 'false');
}

async function renderCurrentRoute() {
  const pathname = window.location.pathname;
  setActiveNav(pathname);
  closeMobileMenu();

  if (pathname === '/login') {
    renderLoginView();
    return;
  }

  if (pathname === '/conta') {
    await renderAccountView();
    return;
  }

  await renderCatalogView();
}

function navigate(pathname) {
  if (window.location.pathname !== pathname) {
    window.history.pushState({}, '', pathname);
  }
  renderCurrentRoute();
}

document.addEventListener('click', (e) => {
  const navTarget = e.target.closest('[data-nav]');
  if (navTarget) {
    e.preventDefault();
    navigate(navTarget.getAttribute('data-nav'));
  }
});

window.addEventListener('popstate', () => {
  renderCurrentRoute();
});

document.addEventListener('DOMContentLoaded', async () => {
  loadCartFromStorage();
  updateCartBadge();

  document.getElementById('cart-button').addEventListener('click', openCart);
  document.getElementById('close-cart-button').addEventListener('click', closeCart);
  document.getElementById('checkout-button').addEventListener('click', handleCheckout);
  document.getElementById('cart-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'cart-backdrop') closeCart();
  });

  const menuBtn = document.getElementById('mobile-menu-button');
  const mobileNav = document.getElementById('mobile-nav');
  menuBtn.addEventListener('click', () => {
    const isHidden = mobileNav.hidden;
    mobileNav.hidden = !isHidden;
    menuBtn.setAttribute('aria-expanded', String(isHidden));
  });

  await syncAuthSession();
  await renderCurrentRoute();
});
