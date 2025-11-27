/* ============================
   PRODUCT DATA
============================ */
const PRODUCTS = [
  { id: 1, name: 'Rolex Submariner', price: 8999, img: 'images/01.jpg', width: 800, height: 70 },
  { id: 2, name: 'Omega Seamaster', price: 6999, img: 'images/03.jpg' },
  { id: 3, name: 'Armani Exchange', price: 5999, img: 'images/02.jpg' },
  { id: 4, name: 'Cartier Santos', price: 7999, img: 'images/04.jpg' },
  { id: 5, name: 'Breitling Navitimer', price: 7499, img: 'images/05.jpg' },
  { id: 6, name: 'Patek Philippe Calatrava', price: 12999, img: 'images/06.jpg' },
  { id: 7, name: 'Audemars Piguet Royal Oak', price: 15999, img: 'images/07.jpg' },
  { id: 8, name: 'Hublot Classic Fusion', price: 6999, img: 'images/08.jpg' },
  { id: 9, name: 'IWC Portugieser', price: 6499, img: 'images/09.jpg' },
  { id: 10, name: 'Seiko Presage', price: 499, img: 'images/10.jpg' },
  { id: 11, name: 'Casio G-Shock', price: 129, img: 'images/11.jpg' },
  { id: 12, name: 'Tissot Le Locle', price: 499, img: 'images/12.jpg' }
];

/* ============================
   UTILITIES
============================ */
const $ = s => document.querySelector(s);
const $all = s => document.querySelectorAll(s);

/* ============================
   AUTH STORAGE HELPERS 
============================ */
function loadUsers() {
  try { return JSON.parse(localStorage.getItem('tl_users') || '[]'); }
  catch (e) { return []; }
}

function saveUsers(list) {
  localStorage.setItem('tl_users', JSON.stringify(list));
}

function currentUser() {
  try { return JSON.parse(sessionStorage.getItem('tl_current') || 'null'); }
  catch (e) { return null; }
}

function setCurrentUser(u) {
  sessionStorage.setItem('tl_current', JSON.stringify(u));
}

function clearCurrentUser() {
  sessionStorage.removeItem('tl_current');
}

/* ============================
   SHA-256 PASSWORD HASH
============================ */
async function sha256(str) {
  const data = new TextEncoder().encode(str);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

/* ============================
   AUTH MODAL HANDLING
============================ */
function openAuth() { $('#modal-auth').style.display = 'flex'; }
function closeAuth() { $('#modal-auth').style.display = 'none'; }

$('#btn-login').addEventListener('click', openAuth);
$('#auth-close').addEventListener('click', closeAuth);

/* ---- Tabs ---- */
$('#tab-login').addEventListener('click', () => {
  $('#tab-login').classList.add('active');
  $('#tab-register').classList.remove('active');
  $('#login-form').style.display = 'block';
  $('#register-form').style.display = 'none';
});

$('#tab-register').addEventListener('click', () => {
  $('#tab-register').classList.add('active');
  $('#tab-login').classList.remove('active');
  $('#login-form').style.display = 'none';
  $('#register-form').style.display = 'block';
});

/* ============================
   REGISTER
============================ */
$('#btn-do-register').addEventListener('click', async () => {
  const name = $('#reg-name').value.trim();
  const email = $('#reg-email').value.trim().toLowerCase();
  const pass = $('#reg-pass').value;

  $('#reg-error').textContent = '';

  if (!name || !email || pass.length < 6) {
    $('#reg-error').textContent = 'Please fill all fields and use password 6+ chars';
    return;
  }

  const users = loadUsers();
  if (users.find(u => u.email === email)) {
    $('#reg-error').textContent = 'User already exists';
    return;
  }

  const ph = await sha256(pass);
  users.push({ name, email, ph, created: Date.now() });

  saveUsers(users);
  setCurrentUser({ name, email });
  closeAuth();
  updateAuthUI();
});

/* ============================
   LOGIN
============================ */
$('#btn-do-login').addEventListener('click', async () => {
  const email = $('#login-email').value.trim().toLowerCase();
  const pass = $('#login-pass').value;

  $('#login-error').textContent = '';

  if (!email || !pass) {
    $('#login-error').textContent = 'Please fill both fields';
    return;
  }

  const users = loadUsers();
  const u = users.find(x => x.email === email);

  if (!u) {
    $('#login-error').textContent = 'User not found';
    return;
  }

  const ph = await sha256(pass);
  if (ph !== u.ph) {
    $('#login-error').textContent = 'Incorrect password';
    return;
  }

  setCurrentUser({ name: u.name, email: u.email });
  closeAuth();
  updateAuthUI();
});

/* ============================
   UPDATE AUTH UI (Show logout)
============================ */
function updateAuthUI() {
  const u = currentUser();

  if (u) {
    $('#btn-login').style.display = 'none';

    const btn = document.createElement('button');
    btn.id = 'btn-logout';
    btn.className = 'icon-btn';
    btn.textContent = 'Logout';

    btn.addEventListener('click', () => {
      clearCurrentUser();
      updateAuthUI();
    });

    document.querySelector('nav .controls').appendChild(btn);
    return;
  }

  $('#btn-login').style.display = 'inline-block';
  const ex = document.getElementById('btn-logout');
  if (ex) ex.remove();
}

/* ============================
   PRODUCT RENDERING
============================ */
const productList = document.getElementById('product-list');

function render(list) {
  productList.innerHTML = list.map(p => `
    <article class="card" data-id="${p.id}">
      <img src="${p.img}" alt="${p.name}" loading="lazy">

      <div class="meta">
        <div class="name">${p.name}</div>
        <div class="price">$${p.price.toLocaleString()}</div>

        <div class="actions">
          <button class="btn primary" data-add="${p.id}">Add to cart</button>
          <button class="btn ghost" data-detail="${p.id}">Details</button>
        </div>
      </div>
    </article>
  `).join('');

  document.getElementById('show-count').textContent = list.length;
}

/* ============================
   SEARCH
============================ */
$('#searchInput').addEventListener('input', e => {
  const q = e.target.value.trim().toLowerCase();
  const filtered = PRODUCTS.filter(p =>
    p.name.toLowerCase().includes(q)
  );
  render(filtered);
});

/* ============================
   CART HELPERS
============================ */
function loadCart() {
  try { return JSON.parse(localStorage.getItem('tl_cart') || '{}'); }
  catch (e) { return {}; }
}

function saveCart(c) {
  localStorage.setItem('tl_cart', JSON.stringify(c));
  updateCartCount();
}

function updateCartCount() {
  const cart = loadCart();
  const total = Object.values(cart).reduce((s, n) => s + n, 0);
  $('#cart-count').textContent = total;
}

/* ============================
   CART EVENTS
============================ */
document.addEventListener('click', e => {
  const t = e.target;

  if (t.matches('[data-add]')) {
    const id = t.getAttribute('data-add');
    const cart = loadCart();
    cart[id] = (cart[id] || 0) + 1;
    saveCart(cart);
  }

  if (t.id === 'btn-cart') openCart();
  if (t.id === 'btn-clear-cart') {
    localStorage.removeItem('tl_cart');
    renderCart();
    updateCartCount();
  }
});

/* ============================
   CART MODAL
============================ */
function openCart() {
  $('#modal-cart').style.display = 'flex';
  renderCart();
}

function closeCart() {
  $('#modal-cart').style.display = 'none';
}

$('#cart-close').addEventListener('click', closeCart);

$('#btn-clear-cart').addEventListener('click', () => {
  localStorage.removeItem('tl_cart');
  renderCart();
  updateCartCount();
});

/* ---- Render Cart ---- */
function renderCart() {
  const cart = loadCart();
  const ids = Object.keys(cart);
  const body = $('#cart-body');

  let html = '';

  if (ids.length === 0) {
    body.innerHTML = '<div class="note">Your cart is empty</div>';
    $('#cart-total').textContent = '$0';
    return;
  }

  let total = 0;
  html += '<div style="display:flex;flex-direction:column;gap:8px">';

  ids.forEach(id => {
    const p = PRODUCTS.find(x => x.id == id);
    if (!p) return;

    const qty = cart[id];
    const subtotal = p.price * qty;

    total += subtotal;

    html += `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:8px;border-bottom:1px solid rgba(255,255,255,0.03)">
        <div>
          <strong>${p.name}</strong>
          <div class="note">Quantity: ${qty}</div>
        </div>

        <div>$${subtotal.toLocaleString()}</div>
      </div>
    `;
  });

  html += '</div>';
  body.innerHTML = html;

  $('#cart-total').textContent = '$' + total.toLocaleString();
}

/* ============================
   CHECKOUT
============================ */
$('#btn-checkout').addEventListener('click', () => {
  const cart = loadCart();

  if (Object.keys(cart).length === 0) {
    alert('Your cart is empty');
    return;
  }

  $('#modal-cart').style.display = 'none';
  $('#modal-checkout').style.display = 'flex';
});

$('#checkout-close').addEventListener('click', () => {
  $('#modal-checkout').style.display = 'none';
});

/* ---- Card Validation ---- */
function validateCardNumber(num) {
  const digits = num.replace(/\s+/g, '');

  if (!/^[0-9]{12,19}$/.test(digits)) return false;

  // Luhn algorithm
  let sum = 0;
  let alt = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i], 10);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }

  return sum % 10 === 0;
}

/* ---- Pay Button ---- */
$('#btn-pay').addEventListener('click', () => {
  const name = $('#card-name').value.trim();
  const num  = $('#card-number').value.trim();
  const exp  = $('#card-exp').value.trim();
  const cvv  = $('#card-cvv').value.trim();

  const payErr = $('#pay-error');
  payErr.textContent = '';

  if (!name || !num || !exp || !cvv) {
    payErr.textContent = 'Please fill all card fields';
    return;
  }

  if (!validateCardNumber(num)) {
    payErr.textContent = 'Invalid card number (demo validation)';
    return;
  }

  // Simulate processing
  $('#modal-checkout').style.display = 'none';

  setTimeout(() => {
    localStorage.removeItem('tl_cart');
    updateCartCount();
    $('#modal-success').style.display = 'flex';
  }, 900);
});

$('#success-ok').addEventListener('click', () => {
  $('#modal-success').style.display = 'none';
});

/* ============================
   SLIDER
============================ */
const slides = document.getElementById('slides');
const totalSlides = slides.children.length;

let idx = 0;

function showSlide(i) {
  idx = (i + totalSlides) % totalSlides;
  slides.style.transform = `translateX(${-idx * 100}%)`;
}

document.getElementById('next').addEventListener('click', () => showSlide(idx + 1));
document.getElementById('prev').addEventListener('click', () => showSlide(idx - 1));

setInterval(() => showSlide(idx + 1), 5000);

/* ============================
   PRODUCT DETAILS
============================ */
document.addEventListener('click', e => {
  if (e.target.matches('[data-detail]')) {
    const id = e.target.getAttribute('data-detail');
    const p = PRODUCTS.find(x => x.id == id);

    alert(
      `${p.name}\n\n$${p.price}\n\nThis is a demo product detail.`
    );
  }
});

/* ============================
   INIT
============================ */
render(PRODUCTS);
updateCartCount();
updateAuthUI();

/* ============================
   CLOSE MODALS ON BACKDROP CLICK
============================ */
$all('.modal-backdrop').forEach(m => {
  m.addEventListener('click', e => {
    if (e.target === m) m.style.display = 'none';
  });
});
