(function () {
  var MENU = [[{"name":"فطير مشلتت وسط","price":175},{"name":"فطير مشلتت كبير","price":275}],[{"name":"فطيرة بابا","price":300},{"name":"فطيرة ماما","price":310}],[{"name":"شاي","price":15},{"name":"كولا","price":25}]];
  var CURRENCY = "EGP";
  var SHOP = "فطير بابا";
  var NUMBER = "201034409133";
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
    var url = 'https://wa.me/' + NUMBER + '?text=' + encodeURIComponent(body.join('\n'));
    window.open(url, '_blank');
  });

  refresh();
})();