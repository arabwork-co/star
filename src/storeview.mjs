// Store documents -> a real shop page.
// renderStorePage() returns one self-contained HTML file (playground preview).
// buildStoreFiles() returns index.html + style.css + store.js (for `satr build --web`).

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function toWhatsAppNumber(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0') && digits.length === 11) return `20${digits.slice(1)}`;
  if (digits.startsWith('00')) return digits.slice(2);
  return digits;
}

export function formatPrice(value, currency) {
  const rounded = Math.round(value * 100) / 100;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
  return `${text} ${currency || 'EGP'}`;
}

export function storeCss() {
  return `:root{--ink:#17130f;--muted:#6d6559;--line:#e6dfd2;--accent:#b4470c;--bg:#faf7f1}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Cairo","Segoe UI",Tahoma,system-ui,sans-serif;padding-bottom:96px}
header{background:linear-gradient(160deg,#1d1712,#2f2318 62%,#4a2f18);color:#fdf6ec;padding:26px 20px 22px}
.brand{font-size:26px;font-weight:800;letter-spacing:-.3px;line-height:1.3}
.addr{margin-top:6px;font-size:13px;color:#d9c9b4}
.badge{display:inline-block;margin-top:12px;font-size:11.5px;font-weight:700;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.22);border-radius:999px;padding:4px 11px}
main{padding:18px 16px 10px;max-width:640px;margin:0 auto}
.menu-section{margin-bottom:26px}
.menu-section h2{font-size:15px;margin:0 0 10px;color:var(--accent);font-weight:800;letter-spacing:.2px}
.items{display:flex;flex-direction:column;gap:8px}
.item{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;text-align:right;font-family:inherit;font-size:15px;color:var(--ink);background:#fff;border:1px solid var(--line);border-radius:14px;padding:13px 14px;cursor:pointer;transition:border-color .15s ease,transform .12s ease}
.item:hover{border-color:#d8c8b0}
.item:active{transform:scale(.99)}
.item-main{display:flex;flex-direction:column;gap:3px}
.item-name{font-weight:700}
.item-price{font-size:13px;color:var(--muted);font-variant-numeric:tabular-nums}
.add{width:30px;height:30px;border-radius:50%;background:#f6e3d7;color:var(--accent);display:grid;place-items:center;font-size:19px;font-weight:700;flex:none}
.cartbar{position:fixed;inset-inline:0;bottom:0;padding:12px 16px 16px;background:linear-gradient(to top,rgba(250,247,241,.98),rgba(250,247,241,.86));border-top:1px solid var(--line);backdrop-filter:blur(8px);z-index:20}
.cartinner{max-width:640px;margin:0 auto;display:flex;align-items:center;gap:12px}
.cartinfo{flex:1;font-size:13px;color:var(--muted)}
.carttotal{font-size:17px;font-weight:800;color:var(--ink);font-variant-numeric:tabular-nums}
.order{border:0;font-family:inherit;font-size:15px;font-weight:800;color:#fff;background:#1f6f4f;border-radius:14px;padding:13px 18px;cursor:pointer;display:flex;align-items:center;gap:8px;box-shadow:0 10px 22px rgba(31,111,79,.22)}
.order:disabled{background:#cfc7b9;box-shadow:none;cursor:default}
.sheet{position:fixed;inset:0;background:rgba(20,16,12,.42);display:none;align-items:flex-end;z-index:30}
.sheet.open{display:flex}
.sheet-card{background:#fff;width:100%;max-width:640px;margin:0 auto;border-radius:20px 20px 0 0;padding:18px 16px 22px;max-height:82vh;overflow:auto}
.sheet-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
.sheet-head h3{margin:0;font-size:16px}
.close{border:0;background:#f1ece2;border-radius:50%;width:30px;height:30px;font-size:16px;cursor:pointer;color:#6d6559}
.line{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid #f2ece1}
.line:last-of-type{border-bottom:0}
.qty{display:flex;align-items:center;gap:8px}
.qty button{width:26px;height:26px;border-radius:8px;border:1px solid var(--line);background:#fff;font-size:15px;cursor:pointer;color:var(--ink)}
.sum{display:flex;justify-content:space-between;margin-top:14px;font-weight:800;font-size:16px}
.emptycart{color:var(--muted);font-size:14px;padding:18px 0;text-align:center}
footer.shop{padding:18px 16px 8px;text-align:center;color:#a2988a;font-size:11.5px}`;
}

export function storeScript(store) {
  const menu = JSON.stringify(store.sections.map((section) => section.items.map((item) => ({ name: item.name, price: item.price }))));
  return `(function () {
  var MENU = ${menu};
  var CURRENCY = ${JSON.stringify(store.currency || 'EGP')};
  var SHOP = ${JSON.stringify(store.name)};
  var NUMBER = ${JSON.stringify(toWhatsAppNumber(store.whatsapp || store.phone))};
  var cart = new Map();

  function fmt(n) {
    var r = Math.round(n * 100) / 100;
    return (Number.isInteger(r) ? String(r) : r.toFixed(2)) + ' ' + CURRENCY;
  }

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function itemOf(key) {
    var parts = key.split(':');
    return MENU[Number(parts[0])][Number(parts[1])];
  }

  function refresh() {
    var count = 0;
    var total = 0;
    var lines = [];
    cart.forEach(function (qty, key) {
      if (qty <= 0) return;
      var item = itemOf(key);
      count += qty;
      total += item.price * qty;
      lines.push({ key: key, name: item.name, price: item.price, qty: qty });
    });

    document.getElementById('cart-count').textContent = count ? count + ' صنف في السلة' : 'السلة فاضية';
    document.getElementById('cart-total').textContent = fmt(total);
    document.getElementById('sheet-total').textContent = fmt(total);

    var order = document.getElementById('order');
    order.disabled = count === 0;
    order.dataset.total = String(total);
    order.dataset.lines = JSON.stringify(lines);

    var box = document.getElementById('cart-lines');
    if (!lines.length) {
      box.innerHTML = '<div class="emptycart">لسه مضفتش حاجة. اضغط + على أي صنف.</div>';
      return;
    }
    box.innerHTML = lines.map(function (line) {
      return '<div class="line"><div>' + escapeHtml(line.name) +
        '<div style="font-size:12px;color:#6d6559">' + fmt(line.price) + ' × ' + line.qty + '</div></div>' +
        '<div class="qty"><button data-dec="' + line.key + '">−</button><span>' + line.qty + '</span>' +
        '<button data-inc="' + line.key + '">+</button></div></div>';
    }).join('');
  }

  document.querySelectorAll('.item').forEach(function (button) {
    button.addEventListener('click', function () {
      var key = button.dataset.section + ':' + button.dataset.item;
      cart.set(key, (cart.get(key) || 0) + 1);
      refresh();
    });
  });

  document.getElementById('cart-lines').addEventListener('click', function (event) {
    var inc = event.target.closest('[data-inc]');
    var dec = event.target.closest('[data-dec]');
    if (inc) { cart.set(inc.dataset.inc, (cart.get(inc.dataset.inc) || 0) + 1); refresh(); }
    if (dec) { cart.set(dec.dataset.dec, Math.max(0, (cart.get(dec.dataset.dec) || 0) - 1)); refresh(); }
  });

  document.getElementById('close').addEventListener('click', function () {
    document.getElementById('sheet').classList.remove('open');
  });

  document.getElementById('cart-count').addEventListener('click', function () {
    document.getElementById('sheet').classList.add('open');
  });

  document.getElementById('order').addEventListener('click', function () {
    var order = document.getElementById('order');
    var lines = JSON.parse(order.dataset.lines || '[]');
    var total = Number(order.dataset.total || 0);
    var body = ['طلب جديد من «' + SHOP + '»', '----------------'];
    lines.forEach(function (line) {
      body.push(line.qty + ' × ' + line.name + ' = ' + fmt(line.price * line.qty));
    });
    body.push('----------------');
    body.push('الإجمالي: ' + fmt(total));
    var url = 'https://wa.me/' + NUMBER + '?text=' + encodeURIComponent(body.join('\\n'));
    window.open(url, '_blank');
  });

  refresh();
})();`;
}

export function storeBody(store) {
  const currency = store.currency || 'EGP';
  const number = toWhatsAppNumber(store.whatsapp || store.phone);
  const sections = store.sections.map((section, sectionIndex) => {
    const items = section.items.map((item, itemIndex) => `
      <button class="item" type="button" data-section="${sectionIndex}" data-item="${itemIndex}">
        <span class="item-main">
          <span class="item-name">${escapeHtml(item.name)}</span>
          <span class="item-price">${escapeHtml(formatPrice(item.price, currency))}</span>
        </span>
        <span class="add">+</span>
      </button>`).join('');
    return `<section class="menu-section">
      <h2>${escapeHtml(section.name)}</h2>
      <div class="items">${items}</div>
    </section>`;
  }).join('');

  return `<header>
  <div class="brand">${escapeHtml(store.name)}</div>
  ${store.address ? `<div class="addr">${escapeHtml(store.address)}</div>` : ''}
  <div class="badge">${number ? 'الطلب أونلاين على واتساب' : 'الطلب من الفرع'}</div>
</header>
<main>${sections}</main>
<div class="cartbar">
  <div class="cartinner">
    <div class="cartinfo">
      <div id="cart-count">السلة فاضية</div>
      <div class="carttotal" id="cart-total">0 ${escapeHtml(currency)}</div>
    </div>
    <button class="order" id="order" type="button" disabled><span>اطلب على واتساب</span></button>
  </div>
</div>
<div class="sheet" id="sheet">
  <div class="sheet-card">
    <div class="sheet-head">
      <h3>طلبك</h3>
      <button class="close" id="close" type="button">×</button>
    </div>
    <div id="cart-lines"></div>
    <div class="sum"><span>الإجمالي</span><span id="sheet-total">0</span></div>
  </div>
</div>
<footer class="shop">${escapeHtml(store.name)} · الطلب على واتساب</footer>`;
}

export function buildStoreFiles(store) {
  const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(store.name)}</title>
<link rel="stylesheet" href="./style.css">
</head>
<body>
${storeBody(store)}
<script src="./store.js"></script>
</body>
</html>
`;
  return { 'index.html': html, 'style.css': storeCss(), 'store.js': storeScript(store) };
}

export function renderStorePage(store) {
  if (!store) return emptyStorePage();
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(store.name)}</title>
<style>
${storeCss()}
</style>
</head>
<body>
${storeBody(store)}
<script>
${storeScript(store)}
</script>
</body>
</html>`;
}

export function emptyStorePage() {
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
  <style>
    body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f6f2ea;
      font-family:"Cairo","Segoe UI",Tahoma,sans-serif;color:#6d6559;text-align:center;padding:24px}
    div{max-width:320px;line-height:1.9}
    strong{display:block;color:#17130f;font-size:18px;margin-bottom:6px}
    code{direction:ltr;display:inline-block;background:#efe8db;border-radius:6px;padding:2px 8px}
  </style></head><body><div><strong>No store yet</strong>
  Add a store block in the code to see the shop page here.<br>
  <code>store "Feteer Baba"</code></div></body></html>`;
}
