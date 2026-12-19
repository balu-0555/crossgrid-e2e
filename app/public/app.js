const state = {
  user: null,
  products: [],
  cart: new Map(),
};

const views = {
  login: document.getElementById('login-view'),
  catalog: document.getElementById('catalog-view'),
  cart: document.getElementById('cart-view'),
  checkout: document.getElementById('checkout-view'),
  confirmation: document.getElementById('confirmation-view'),
};

const mainNav = document.getElementById('main-nav');
const userGreeting = document.getElementById('user-greeting');
const cartCountEl = document.getElementById('cart-count');

function showView(name) {
  Object.entries(views).forEach(([key, el]) => {
    el.classList.toggle('hidden', key !== name);
  });
}

function setError(el, message) {
  if (!message) {
    el.textContent = '';
    el.classList.add('hidden');
    return;
  }
  el.textContent = message;
  el.classList.remove('hidden');
}

function getCartTotalCount() {
  let count = 0;
  for (const item of state.cart.values()) {
    count += item.qty;
  }
  return count;
}

function updateCartBadge() {
  cartCountEl.textContent = String(getCartTotalCount());
}

function saveSession() {
  if (state.user) {
    localStorage.setItem('cg_user', JSON.stringify(state.user));
  } else {
    localStorage.removeItem('cg_user');
  }
  localStorage.setItem('cg_cart', JSON.stringify(Array.from(state.cart.entries())));
}

function restoreSession() {
  try {
    const rawUser = localStorage.getItem('cg_user');
    const rawCart = localStorage.getItem('cg_cart');
    if (rawUser) state.user = JSON.parse(rawUser);
    if (rawCart) state.cart = new Map(JSON.parse(rawCart));
  } catch {
    state.user = null;
    state.cart = new Map();
  }
}

async function fetchProducts() {
  const q = document.getElementById('search-input').value;
  const category = document.getElementById('category-filter').value;
  const sort = document.getElementById('sort-select').value;
  const errorEl = document.getElementById('catalog-error');
  const grid = document.getElementById('product-grid');
  const countEl = document.getElementById('catalog-meta');

  setError(errorEl, '');
  const params = new URLSearchParams({ q, category, sort });
  const res = await fetch(`/api/products?${params.toString()}`);
  const data = await res.json();

  if (!res.ok) {
    setError(errorEl, data.error || 'Failed to load products.');
    grid.innerHTML = '';
    countEl.textContent = '0 products found';
    return;
  }

  state.products = data.items;
  countEl.textContent = `${data.total} ${data.total === 1 ? 'product' : 'products'} found`;
  grid.innerHTML = '';

  if (data.items.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'muted';
    empty.dataset.testid = 'no-results';
    empty.textContent = 'No products match your search criteria.';
    grid.appendChild(empty);
    return;
  }

  for (const product of data.items) {
    const card = document.createElement('article');
    card.className = 'product-card';
    card.dataset.testid = `product-${product.id}`;

    card.innerHTML = `
      <div>
        <span class="product-category">${product.category}</span>
        <h2>${product.name}</h2>
        <p>${product.description}</p>
      </div>
      <div class="product-footer">
        <span class="price">$${product.price.toFixed(2)}</span>
        <button type="button" class="btn btn-primary" data-add-id="${product.id}">Add to cart</button>
      </div>
    `;

    card.querySelector('[data-add-id]').addEventListener('click', () => {
      const existing = state.cart.get(product.id);
      if (existing) {
        if (existing.qty < 10) existing.qty += 1;
      } else {
        state.cart.set(product.id, { product, qty: 1 });
      }
      updateCartBadge();
      saveSession();
    });

    grid.appendChild(card);
  }
}

function renderCart() {
  const emptyEl = document.getElementById('cart-empty');
  const contentEl = document.getElementById('cart-content');
  const listEl = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');

  if (state.cart.size === 0) {
    emptyEl.classList.remove('hidden');
    contentEl.classList.add('hidden');
    return;
  }

  emptyEl.classList.add('hidden');
  contentEl.classList.remove('hidden');
  listEl.innerHTML = '';

  let total = 0;
  for (const [id, entry] of state.cart.entries()) {
    const subtotal = entry.product.price * entry.qty;
    total += subtotal;

    const row = document.createElement('div');
    row.className = 'cart-item';
    row.dataset.testid = `cart-item-${id}`;
    row.innerHTML = `
      <div>
        <strong>${entry.product.name}</strong>
        <div class="muted">$${entry.product.price.toFixed(2)} each</div>
      </div>
      <div class="cart-controls">
        <button type="button" class="btn btn-secondary" aria-label="Decrease quantity of ${entry.product.name}" data-dec="${id}">-</button>
        <span data-testid="qty-${id}">${entry.qty}</span>
        <button type="button" class="btn btn-secondary" aria-label="Increase quantity of ${entry.product.name}" data-inc="${id}">+</button>
        <button type="button" class="btn btn-danger" aria-label="Remove ${entry.product.name}" data-remove="${id}">Remove</button>
      </div>
    `;

    row.querySelector('[data-dec]').addEventListener('click', () => {
      if (entry.qty > 1) {
        entry.qty -= 1;
      } else {
        state.cart.delete(id);
      }
      updateCartBadge();
      saveSession();
      renderCart();
    });

    row.querySelector('[data-inc]').addEventListener('click', () => {
      if (entry.qty < 10) entry.qty += 1;
      updateCartBadge();
      saveSession();
      renderCart();
    });

    row.querySelector('[data-remove]').addEventListener('click', () => {
      state.cart.delete(id);
      updateCartBadge();
      saveSession();
      renderCart();
    });

    listEl.appendChild(row);
  }

  totalEl.textContent = `$${total.toFixed(2)}`;
}

document.getElementById('login-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const errorEl = document.getElementById('login-error');
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  setError(errorEl, '');

  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();

  if (!res.ok) {
    setError(errorEl, data.error || 'Unable to sign in.');
    return;
  }

  state.user = data.user;
  saveSession();
  userGreeting.textContent = `Hi, ${state.user.name}`;
  mainNav.classList.remove('hidden');
  showView('catalog');
  await fetchProducts();
});

document.getElementById('logout-btn').addEventListener('click', () => {
  state.user = null;
  state.cart.clear();
  saveSession();
  updateCartBadge();
  mainNav.classList.add('hidden');
  document.getElementById('login-form').reset();
  setError(document.getElementById('login-error'), '');
  showView('login');
});

document.getElementById('search-input').addEventListener('input', fetchProducts);
document.getElementById('category-filter').addEventListener('change', fetchProducts);
document.getElementById('sort-select').addEventListener('change', fetchProducts);
document.getElementById('clear-filters-btn').addEventListener('click', () => {
  document.getElementById('search-input').value = '';
  document.getElementById('category-filter').value = 'All';
  document.getElementById('sort-select').value = 'featured';
  fetchProducts();
});

document.getElementById('nav-catalog').addEventListener('click', () => {
  showView('catalog');
  fetchProducts();
});
document.getElementById('nav-cart').addEventListener('click', () => {
  renderCart();
  showView('cart');
});
document.getElementById('continue-shopping-btn').addEventListener('click', () => showView('catalog'));
document.getElementById('empty-back-btn').addEventListener('click', () => showView('catalog'));
document.getElementById('proceed-checkout-btn').addEventListener('click', () => {
  setError(document.getElementById('checkout-error'), '');
  showView('checkout');
});
document.getElementById('back-to-cart-btn').addEventListener('click', () => {
  renderCart();
  showView('cart');
});
document.getElementById('back-to-catalog-btn').addEventListener('click', () => {
  showView('catalog');
  fetchProducts();
});

document.getElementById('checkout-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const errorEl = document.getElementById('checkout-error');
  setError(errorEl, '');

  const payload = {
    fullName: document.getElementById('checkout-name').value,
    email: document.getElementById('checkout-email').value,
    postalCode: document.getElementById('checkout-postal').value,
    items: Array.from(state.cart.values()).map((e) => ({ id: e.product.id, qty: e.qty })),
  };

  const res = await fetch('/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();

  if (!res.ok) {
    setError(errorEl, data.error || 'Checkout failed.');
    return;
  }

  document.getElementById('order-id').textContent = data.orderId;
  state.cart.clear();
  updateCartBadge();
  saveSession();
  document.getElementById('checkout-form').reset();
  showView('confirmation');
});

restoreSession();
updateCartBadge();
if (state.user) {
  userGreeting.textContent = `Hi, ${state.user.name}`;
  mainNav.classList.remove('hidden');
  showView('catalog');
  fetchProducts();
} else {
  showView('login');
}
