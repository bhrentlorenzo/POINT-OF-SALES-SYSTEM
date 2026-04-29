// ============================
//   CANTEEN POS — JAVASCRIPT
//   script.js
// ============================

// ---- MENU DATA ----
const MENU = [
  { id: 'burger',  name: 'Burger',  price: 60, emoji: '🍔' },
  { id: 'fries',   name: 'Fries',   price: 50, emoji: '🍟' },
  { id: 'fishbol', name: 'Fishbol', price: 20, emoji: '🐟' },
  { id: 'kikiam',  name: 'Kikiam',  price: 25, emoji: '🌯' },
];

let orders = [];

// ============================
//   CLOCK
// ============================
function updateClock() {
  const now = new Date();
  document.getElementById('clock').textContent =
    now.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  document.getElementById('date-display').textContent =
    now.toLocaleDateString('en-PH', { weekday: 'long', month: 'short', day: 'numeric' });
}

updateClock();
setInterval(updateClock, 1000);

// ============================
//   BUILD MENU GRID & DROPDOWN
// ============================
function buildMenu() {
  const grid = document.getElementById('menuGrid');
  const sel = document.getElementById('choiceSelect');

  MENU.forEach(item => {
    // --- Grid card ---
    const card = document.createElement('div');
    card.className = 'menu-card';
    card.id = 'card-' + item.id;
    card.innerHTML = `
      <span class="food-emoji">${item.emoji}</span>
      <div class="food-name">${item.name}</div>
      <div class="food-price">₱${item.price}</div>
    `;
    card.onclick = () => {
      document.getElementById('choiceSelect').value = item.id;
      document.querySelectorAll('.menu-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      document.getElementById('qtyInput').focus();
    };
    grid.appendChild(card);

    // --- Dropdown option ---
    const opt = document.createElement('option');
    opt.value = item.id;
    opt.textContent = `${item.name} — ₱${item.price}`;
    sel.appendChild(opt);
  });

  // Sync card highlight when dropdown changes manually
  sel.addEventListener('change', () => {
    document.querySelectorAll('.menu-card').forEach(c => c.classList.remove('selected'));
    const card = document.getElementById('card-' + sel.value);
    if (card) card.classList.add('selected');
  });

  // Highlight the first card by default
  grid.children[0].classList.add('selected');
}

// ============================
//   ADD NEW FOOD TO MENU
// ============================
function addNewFood() {
  const nameInput  = document.getElementById('newFoodName');
  const emojiInput = document.getElementById('newFoodEmoji');
  const priceInput = document.getElementById('newFoodPrice');

  const name  = nameInput.value.trim();
  const emoji = emojiInput.value.trim() || '🍽️';
  const price = parseInt(priceInput.value);

  if (!name) {
    showToast('Please enter a food name!');
    nameInput.focus();
    return;
  }
  if (!price || price < 1) {
    showToast('Please enter a valid price!');
    priceInput.focus();
    return;
  }

  // Check for duplicate names
  const duplicate = MENU.find(m => m.name.toLowerCase() === name.toLowerCase());
  if (duplicate) {
    showToast(`"${name}" is already in the menu!`);
    return;
  }

  // Create a unique ID from the name
  const id = name.toLowerCase().replace(/\s+/g, '_') + '_' + Date.now();

  // Add to MENU array
  MENU.push({ id, name, price, emoji });

  // Rebuild the menu grid and dropdown
  rebuildMenu();

  // Clear inputs
  nameInput.value  = '';
  emojiInput.value = '';
  priceInput.value = '';
  nameInput.focus();

  showToast(`✓ "${name}" added to the menu!`);
}

// ============================
//   REBUILD MENU (after adding new food)
// ============================
function rebuildMenu() {
  const grid = document.getElementById('menuGrid');
  const sel  = document.getElementById('choiceSelect');

  // Save currently selected value
  const currentVal = sel.value;

  // Clear both
  grid.innerHTML = '';
  sel.innerHTML  = '';

  buildMenu();

  // Restore selection if still valid
  if (currentVal && MENU.find(m => m.id === currentVal)) {
    sel.value = currentVal;
    const card = document.getElementById('card-' + currentVal);
    if (card) {
      document.querySelectorAll('.menu-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
    }
  }
}

// ============================
//   ADD ITEM TO ORDER
// ============================
function addItem() {
  const itemId = document.getElementById('choiceSelect').value;
  const qty = parseInt(document.getElementById('qtyInput').value);

  if (!itemId) {
    showToast('Please select an item!');
    return;
  }
  if (!qty || qty < 1) {
    showToast('Enter a valid quantity!');
    return;
  }

  const food = MENU.find(m => m.id === itemId);
  const existing = orders.find(o => o.id === itemId);

  if (existing) {
    existing.qty += qty;
    showToast(`Updated ${food.name} ×${existing.qty}`);
  } else {
    orders.push({ ...food, qty });
    showToast(`Added ${food.name} ×${qty}`);
  }

  document.getElementById('qtyInput').value = 1;
  renderOrder();
}

// ============================
//   RENDER ORDER LIST
// ============================
function renderOrder() {
  const list = document.getElementById('orderList');
  const emptyState = document.getElementById('emptyState');
  const totalsSection = document.getElementById('totalsSection');

  list.innerHTML = '';

  if (orders.length === 0) {
    list.appendChild(emptyState);
    totalsSection.style.display = 'none';
    document.getElementById('orderCount').textContent = '0';
    document.getElementById('changeDisplay').className = 'change-display';
    return;
  }

  totalsSection.style.display = 'flex';

  let total = 0;
  let totalItems = 0;

  orders.forEach((o, i) => {
    const sub = o.price * o.qty;
    total += sub;
    totalItems += o.qty;

    const el = document.createElement('div');
    el.className = 'order-item';
    el.innerHTML = `
      <span class="order-emoji">${o.emoji}</span>
      <div class="order-info">
        <div class="order-name">${o.name}</div>
        <div class="order-detail">₱${o.price} × ${o.qty}</div>
      </div>
      <span class="order-subtotal">₱${sub}</span>
      <button class="btn-remove" onclick="removeItem(${i})" title="Remove">✕</button>
    `;
    list.appendChild(el);
  });

  document.getElementById('orderCount').textContent = orders.length;
  document.getElementById('itemCount').textContent = totalItems + ' item' + (totalItems !== 1 ? 's' : '');
  document.getElementById('grandTotal').textContent = '₱' + total;
}

// ============================
//   REMOVE ITEM
// ============================
function removeItem(index) {
  const name = orders[index].name;
  orders.splice(index, 1);
  renderOrder();
  showToast(`Removed ${name}`);
}

// ============================
//   PROCESS PAYMENT
// ============================
function processPayment() {
  if (orders.length === 0) {
    showToast('No items in order!');
    return;
  }

  const cash = parseFloat(document.getElementById('cashInput').value);
  const total = orders.reduce((sum, o) => sum + o.price * o.qty, 0);
  const display = document.getElementById('changeDisplay');

  if (isNaN(cash) || cash <= 0) {
    display.textContent = '⚠ Enter cash amount';
    display.className = 'change-display show err';
    return;
  }

  if (cash < total) {
    const short = total - cash;
    display.textContent = `⚠ Short by ₱${short.toFixed(2)}`;
    display.className = 'change-display show err';
    return;
  }

  const change = cash - total;
  display.textContent = `✓ Change: ₱${change.toFixed(2)}`;
  display.className = 'change-display show ok';
  showToast(`Payment accepted! Change ₱${change.toFixed(2)}`);

  // Auto-clear after successful payment
  setTimeout(() => {
    orders = [];
    document.getElementById('cashInput').value = '';
    renderOrder();
  }, 2500);
}

// ============================
//   CLEAR ORDER
// ============================
function clearOrder() {
  if (orders.length === 0) return;
  orders = [];
  document.getElementById('cashInput').value = '';
  renderOrder();
  showToast('Order cleared');
}

// ============================
//   TOAST NOTIFICATION
// ============================
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}

// ============================
//   KEYBOARD SHORTCUTS
// ============================
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('newFoodPrice').addEventListener('keydown', e => {
    if (e.key === 'Enter') addNewFood();
  });
  document.getElementById('qtyInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') addItem();
  });
  document.getElementById('cashInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') processPayment();
  });
});

// ============================
//   INIT
// ============================
buildMenu();
renderOrder();
