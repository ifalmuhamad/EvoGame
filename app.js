// ============================================================
// LOGIKA APLIKASI EVOGAME ID
// ============================================================
const PAKAI_GAMBAR_LOKAL = true;
const HISTORY_KEY = 'evogame_orders_v5';
const state = { game: null, product: null, isStoreOpen: false, popupMinimized: false };

const $ = (id) => document.getElementById(id);
const formatRp = (n) => 'Rp ' + Number(n).toLocaleString('id-ID');
const getGameImage = (g) => (PAKAI_GAMBAR_LOKAL && g.iconLokal ? g.iconLokal : g.fallbackIcon);

// ---------- WAKTU WIB & KUNCI REALTIME ----------
function getWibParts() {
  const now = new Date();
  try {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    });
    const m = {};
    fmt.formatToParts(now).forEach((p) => (m[p.type] = p.value));
    const h = parseInt(m.hour, 10) % 24;
    const mi = parseInt(m.minute, 10) || 0;
    const s = parseInt(m.second, 10) || 0;
    return {
      totalSeconds: h * 3600 + mi * 60 + s,
      hhmmss: `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}:${String(s).padStart(2, '0')}`,
    };
  } catch {
    const w = new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 7 * 3600000);
    const h = w.getHours(), mi = w.getMinutes(), s = w.getSeconds();
    return {
      totalSeconds: h * 3600 + mi * 60 + s,
      hhmmss: `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}:${String(s).padStart(2, '0')}`,
    };
  }
}

const isWithinShift = (wib) =>
  wib.totalSeconds >= ADMIN.startHour * 3600 && wib.totalSeconds < ADMIN.endHour * 3600;

function formatCountdown(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function syncRealtimeState() {
  const wib = getWibParts();
  const open = isWithinShift(wib);
  state.isStoreOpen = open;

  if ($('wib-clock')) $('wib-clock').textContent = `WIB ${wib.hhmmss}`;

  if ($('store-status-pill') && $('store-status-text')) {
    $('store-status-pill').className = 'store-status-pill ' + (open ? 'open' : 'closed');
    $('store-status-text').textContent = open ? 'ADMIN ONLINE' : 'ADMIN OFFLINE';
  }

  if ($('admin-status-pill')) {
    $('admin-status-pill').textContent = open ? 'ONLINE' : 'OFFLINE';
    $('admin-status-pill').className = 'status-pill ' + (open ? 'online' : 'offline');
  }

  if ($('kasir-panel')) $('kasir-panel').classList.toggle('is-locked', !open);
  if ($('btn-checkout')) $('btn-checkout').disabled = !open;
  if ($('checkout-lock-overlay')) $('checkout-lock-overlay').hidden = open;

  const wrap = $('floating-lock-wrapper');
  if (!wrap) return;

  if (!open) {
    wrap.hidden = false;
    let diff = ADMIN.startHour * 3600 - wib.totalSeconds;
    if (diff < 0) diff += 86400;
    const txt = formatCountdown(diff);
    if ($('lock-countdown')) $('lock-countdown').textContent = txt;
    if ($('lock-pill-countdown')) $('lock-pill-countdown').textContent = txt;
    if ($('floating-lock-card')) $('floating-lock-card').hidden = state.popupMinimized;
    if ($('floating-lock-pill')) $('floating-lock-pill').hidden = !state.popupMinimized;
  } else {
    wrap.hidden = true;
  }
}

// ---------- WHATSAPP ----------
function generateOrderCode(slug) {
  const map = { roblox: 'RB', 'mobile-legends': 'ML', 'free-fire': 'FF', 'pubg-mobile': 'PUBG' };
  return `${map[slug] || 'EVO'}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

function buildOrderMessage(d) {
  const lines = [
    'Halo Admin, saya mau order:',
    '',
    `Kode Order: ${d.orderCode}`,
    `Game: ${d.gameName}`,
    `Nominal: ${d.productName}`,
    `Akun/ID: ${d.accountInfo}`,
    'Metode Bayar: QRIS',
    `Harga Paket: ${formatRp(d.itemPrice)}`,
    `Biaya Layanan: ${formatRp(ADMIN_FEE)}`,
    `Total Bayar: ${formatRp(d.total)}`,
  ];
  if (d.buyerName) lines.push(`Nama: ${d.buyerName}`);
  if (d.notes) lines.push(`Catatan: ${d.notes}`);
  lines.push('', 'Mohon dibantu proses ya. Terima kasih.');
  return lines.join('\n');
}

const buildWaUrl = (phone, msg) =>
  `https://wa.me/${phone.replace(/\D/g, '').replace(/^0/, '62')}?text=${encodeURIComponent(msg)}`;

// ---------- RENDER KATALOG ----------
function renderGameTabs() {
  const c = $('game-tabs');
  if (!c) return;
  c.innerHTML = '';
  GAMES.forEach((g) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'game-tab' + (state.game?.slug === g.slug ? ' active' : '');
    btn.innerHTML = `
      <span class="game-tab-icon"><img src="${getGameImage(g)}" alt="${g.name}"></span>
      <span class="game-tab-info"><strong>${g.name}</strong><span>${g.subtitle}</span></span>`;
    const img = btn.querySelector('img');
    img?.addEventListener('error', () => {
      if (img.dataset.fb) return;
      img.dataset.fb = '1';
      img.src = g.fallbackIcon;
    });
    btn.addEventListener('click', () => selectGame(g));
    c.appendChild(btn);
  });
}

function selectGame(g) {
  state.game = g;
  state.product = null;
  renderGameTabs();
  renderProducts();
  renderAccountInputs();
  if ($('panel-products')) $('panel-products').hidden = false;
  if ($('panel-account')) $('panel-account').hidden = false;
  updateSummary();
}

function renderProducts() {
  if (!state.game) return;
  if ($('selected-game-tag')) $('selected-game-tag').textContent = state.game.name;
  if ($('game-description')) $('game-description').textContent = state.game.description;
  const grid = $('product-grid');
  if (!grid) return;
  grid.innerHTML = '';
  state.game.products.forEach((p) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'product-card' + (state.product?.id === p.id ? ' active' : '');
    btn.innerHTML = `<strong>${p.name}</strong><span>${formatRp(p.price)}</span>`;
    btn.addEventListener('click', () => {
      state.product = p;
      renderProducts();
      updateSummary();
    });
    grid.appendChild(btn);
  });
}

function renderAccountInputs() {
  if (!state.game) return;
  if ($('wrap-roblox')) $('wrap-roblox').hidden = !state.game.needRoblox;
  if ($('wrap-player-id')) $('wrap-player-id').hidden = !state.game.needPlayerId;
  if ($('wrap-zone-id')) $('wrap-zone-id').hidden = !state.game.needZoneId;
  if ($('roblox-input')) $('roblox-input').value = '';
  if ($('player-id-input')) $('player-id-input').value = '';
  if ($('zone-id-input')) $('zone-id-input').value = '';
}

function updateSummary() {
  const g = state.game, p = state.product;
  if ($('sum-game')) $('sum-game').textContent = g ? g.name : 'Belum dipilih';
  if ($('sum-item')) $('sum-item').textContent = p ? p.name : '-';
  if ($('sum-fee')) $('sum-fee').textContent = `+${formatRp(ADMIN_FEE)}`;

  const parts = [];
  if (g?.needRoblox && $('roblox-input')?.value.trim()) parts.push($('roblox-input').value.trim());
  if (g?.needPlayerId && $('player-id-input')?.value.trim()) parts.push($('player-id-input').value.trim());
  if (g?.needZoneId && $('zone-id-input')?.value.trim()) parts.push('Zone ' + $('zone-id-input').value.trim());
  if ($('sum-account')) $('sum-account').textContent = parts.length ? parts.join(' • ') : '-';

  const price = p ? p.price : 0;
  if ($('sum-price')) $('sum-price').textContent = formatRp(price);
  if ($('sum-total')) $('sum-total').textContent = formatRp(p ? price + ADMIN_FEE : 0);
}

// ---------- RIWAYAT ----------
function loadHistory() {
  try {
    const x = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    return Array.isArray(x) ? x : [];
  } catch {
    return [];
  }
}

function saveHistory(list) {
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list)); } catch {}
}

function renderHistory() {
  const list = loadHistory();
  if ($('history-tag')) $('history-tag').textContent = `${list.length} Transaksi`;
  const emptyEl = $('history-empty'), trackEl = $('history-list');
  if (!emptyEl || !trackEl) return;

  if (!list.length) {
    emptyEl.hidden = false;
    trackEl.hidden = true;
    trackEl.innerHTML = '';
    return;
  }

  emptyEl.hidden = true;
  trackEl.hidden = false;
  trackEl.innerHTML = '';

  list.forEach((item) => {
    const gameObj = GAMES.find((g) => g.slug === item.gameSlug);
    const fb = gameObj ? gameObj.fallbackIcon : '';
    const card = document.createElement('div');
    card.className = 'history-card';
    card.innerHTML = `
      <div class="history-top">
        <span class="history-code">${item.orderCode}</span>
        <span class="history-badge">Menunggu Admin</span>
      </div>
      <div class="history-body">
        <img src="${item.gameImage || fb}" alt="${item.gameName}">
        <span>${item.gameName} — ${item.productName}</span>
      </div>
      <div class="history-meta">Total: <strong>${formatRp(item.total)}</strong></div>
      <div class="history-meta">${item.dateLabel}</div>
      <div class="history-actions">
        <a href="${item.waUrl}" target="_blank" rel="noopener noreferrer">Chat Admin</a>
        <button type="button" class="btn-copy-code">Salin Kode</button>
        <button type="button" class="btn-delete-item">Hapus</button>
      </div>`;

    const img = card.querySelector('img');
    if (img && fb) {
      img.addEventListener('error', () => {
        if (img.dataset.fb) return;
        img.dataset.fb = '1';
        img.src = fb;
      });
    }

    card.querySelector('.btn-copy-code')?.addEventListener('click', async (e) => {
      try {
        await navigator.clipboard.writeText(item.orderCode);
        e.target.textContent = 'Tersalin!';
        setTimeout(() => (e.target.textContent = 'Salin Kode'), 1200);
      } catch {}
    });

    card.querySelector('.btn-delete-item')?.addEventListener('click', () => {
      saveHistory(loadHistory().filter((x) => x.orderCode !== item.orderCode));
      renderHistory();
    });

    trackEl.appendChild(card);
  });
}

// ---------- CHECKOUT ----------
function handleCheckout() {
  const errEl = $('checkout-error'), okBox = $('checkout-success');
  if (errEl) errEl.textContent = '';
  if (okBox) okBox.hidden = true;

  syncRealtimeState();
  if (!state.isStoreOpen) {
    state.popupMinimized = false;
    syncRealtimeState();
    if (errEl) errEl.textContent = 'Pembayaran dikunci: Admin hanya online pukul 14.00 - 22.00 WIB.';
    return;
  }
  if (!state.game) return void (errEl && (errEl.textContent = 'Silakan pilih game terlebih dahulu.'));
  if (!state.product) return void (errEl && (errEl.textContent = 'Silakan pilih nominal terlebih dahulu.'));

  const g = state.game, p = state.product;
  let acc = '';

  if (g.needRoblox) {
    const v = ($('roblox-input')?.value || '').trim();
    if (v.length < 3) return void (errEl && (errEl.textContent = 'Username Roblox / Email minimal 3 karakter.'));
    acc = v;
  }
  if (g.needPlayerId) {
    const v = ($('player-id-input')?.value || '').trim();
    if (!/^[0-9]{6,15}$/.test(v)) return void (errEl && (errEl.textContent = 'User ID harus 6–15 digit angka.'));
    acc = v;
  }
  if (g.needZoneId) {
    const v = ($('zone-id-input')?.value || '').trim();
    if (!/^[0-9]{1,6}$/.test(v)) return void (errEl && (errEl.textContent = 'Zone ID harus 1–6 digit angka.'));
    acc += ` (Zone: ${v})`;
  }

  const buyerName = ($('buyer-name-input')?.value || '').trim();
  const notes = ($('notes-input')?.value || '').trim();
  const orderCode = generateOrderCode(g.slug);
  const total = p.price + ADMIN_FEE;

  const waUrl = buildWaUrl(ADMIN.wa, buildOrderMessage({
    orderCode,
    gameName: g.name,
    productName: p.name,
    accountInfo: acc,
    itemPrice: p.price,
    total,
    buyerName: buyerName || undefined,
    notes: notes || undefined,
  }));

  const history = loadHistory();
  history.unshift({
    orderCode,
    gameSlug: g.slug,
    gameName: g.name,
    gameImage: getGameImage(g),
    productName: p.name,
    accountInfo: acc,
    total,
    waUrl,
    dateLabel: new Date().toLocaleString('id-ID'),
  });
  saveHistory(history.slice(0, 30));
  renderHistory();

  if (okBox) okBox.hidden = false;
  if ($('success-wa-link')) $('success-wa-link').href = waUrl;
  window.open(waUrl, '_blank');
}

// ---------- INIT ----------
document.addEventListener('DOMContentLoaded', () => {
  document.title = `${STORE_NAME} — Top Up Game`;
  if ($('year-now')) $('year-now').textContent = new Date().getFullYear();
  if ($('admin-name-display')) $('admin-name-display').textContent = ADMIN.name;
  if ($('admin-shift-display')) $('admin-shift-display').textContent = `Shift: ${ADMIN.shiftLabel}`;
  if ($('admin-single-tag')) $('admin-single-tag').textContent = ADMIN.shiftLabel;

  renderGameTabs();
  renderHistory();
  updateSummary();
  syncRealtimeState();
  setInterval(syncRealtimeState, 1000);

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) syncRealtimeState();
  });

  $('popup-minimize-btn')?.addEventListener('click', () => {
    state.popupMinimized = true;
    syncRealtimeState();
  });

  $('floating-lock-pill')?.addEventListener('click', () => {
    state.popupMinimized = false;
    syncRealtimeState();
  });

  ['player-id-input', 'zone-id-input'].forEach((id) => {
    $(id)?.addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(/\D/g, '');
      updateSummary();
    });
  });

  ['roblox-input', 'buyer-name-input', 'notes-input'].forEach((id) => {
    $(id)?.addEventListener('input', updateSummary);
  });

  $('btn-checkout')?.addEventListener('click', handleCheckout);
});