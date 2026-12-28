// Page documents -> one self-contained index.html (styles + behaviour inlined).
import { compile } from './compiler.mjs';

const SHADOWS = {
  soft: '0 10px 30px rgba(30, 22, 12, 0.08)',
  strong: '0 18px 44px rgba(30, 22, 12, 0.18)',
  none: 'none',
};

const escapeHtml = (text) => String(text)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const escapeAttr = escapeHtml;

function styleDecls(props, type) {
  const out = [];
  if (type === 'spacer') {
    const height = props.size != null ? props.size : 16;
    out.push(`height:${height}px`);
    return out;
  }
  if (props.size != null) out.push(`font-size:${props.size}px`);
  if (props.color) out.push(`color:${props.color}`);
  if (props.background) out.push(`background:${props.background}`);
  if (props.weight != null) out.push(`font-weight:${props.weight}`);
  if (props.align) out.push(`text-align:${props.align}`);
  if (props.padding != null) out.push(`padding:${props.padding}px`);
  if (props.radius != null) out.push(`border-radius:${props.radius}px`);
  if (props.width != null) out.push(`width:${typeof props.width === 'number' ? `${props.width}px` : props.width}`);
  if (props.border != null) out.push(`border:${props.border}px solid #e6dfd2`);
  if (props.shadow) out.push(`box-shadow:${SHADOWS[props.shadow] || 'none'}`);
  return out;
}

const BASE_CSS = `*,*::before,*::after{box-sizing:border-box}
[hidden]{display:none !important}
html,body{margin:0;padding:0}
body{line-height:1.75;-webkit-font-smoothing:antialiased}
.page{max-width:820px;margin:0 auto;padding:0 20px 48px}
header.hero{padding:30px 0 20px}
h1,h2,h3,p{margin:0}
.title{font-weight:800;line-height:1.25;letter-spacing:-.4px;margin-bottom:8px}
.text{color:#6b5b4b;margin-bottom:10px}
.button{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;font-family:inherit;font-size:15px;font-weight:800;color:#fff;background:#b4470c;border-radius:12px;padding:13px 22px;cursor:pointer;margin:10px 0 4px;text-decoration:none}
.button:hover{filter:brightness(.94)}
.section{margin:26px 0}
.section h2{font-size:15px;font-weight:800;color:#b4470c;margin:0 0 10px}
.item{color:#2b1b12;display:flex;align-items:center;justify-content:space-between;gap:14px;background:#fff;border:1px solid #e6dfd2;border-radius:14px;padding:13px 15px;margin-bottom:8px}
.item-name{font-weight:700;font-size:15px}
.item-price{font-weight:800;font-size:14px;color:#8a6a3f;white-space:nowrap}
.row{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}
.column{display:flex;flex-direction:column;gap:10px;margin:14px 0}
.card{color:#2b1b12;flex:1 1 120px;background:#fff;border:1px solid #e6dfd2;border-radius:14px;padding:14px 16px;text-align:center}
.card strong{display:block;font-size:24px;font-weight:800;line-height:1.2}
.card span{display:block;font-size:12.5px;color:#6b5b4b;margin-top:4px}
.image{display:block;max-width:100%;border-radius:12px;margin:12px 0}
.link{color:#b4470c;font-weight:700;text-decoration:none;display:inline-block;margin:8px 0}
.link:hover{text-decoration:underline}
.divider{border:0;border-top:1px solid #e6dfd2;margin:20px 0}
.satr-form{background:#fff;border:1px solid #e6dfd2;border-radius:16px;padding:16px;margin:18px 0;color:#2b1b12}
.satr-form h2{font-size:16px;font-weight:800;color:#b4470c;margin:0 0 10px}
.field{display:block;margin-bottom:10px}
.field span{display:block;font-size:12.5px;font-weight:700;color:#6b5b4b;margin-bottom:4px}
.field input,.field textarea{width:100%;font-family:inherit;font-size:15px;padding:11px 12px;border:1px solid #e0d8c9;border-radius:10px;background:#fffdf8;color:#2b1b12}
.field input:focus,.field textarea:focus{outline:2px solid #c6a35b;outline-offset:1px}
.satr-send{width:100%;margin-top:4px}
.satr-msg{margin:10px 0 0;font-size:13.5px;font-weight:800;color:#2f7d4f}
.satr-msg.bad{color:#b4470c}
.satr-list{background:#fff;border:1px solid #e6dfd2;border-radius:16px;padding:6px 14px;margin:14px 0}
.satr-row{display:flex;align-items:center;gap:10px;padding:11px 0;border-bottom:1px dashed #ece3d2}
.satr-row:last-child{border-bottom:0}
.satr-row-main{font-weight:700;font-size:15px;flex:1 1 auto}
.satr-row-meta{font-weight:800;font-size:14px;color:#8a6a3f;white-space:nowrap}
.satr-del{border:0;background:#f4ece0;color:#b4470c;font-family:inherit;font-weight:800;font-size:12.5px;padding:7px 11px;border-radius:9px;cursor:pointer}
.satr-del:hover{background:#efe1cf}
.satr-empty{margin:14px 0;font-size:14px;color:#6b5b4b}
.satr-search{width:100%;font-family:inherit;font-size:14px;padding:10px 12px;margin:10px 0 4px;border:1px solid #e0d8c9;border-radius:10px;background:#fffdf8;color:#2b1b12}
.satr-search:focus{outline:2px solid #c6a35b;outline-offset:1px}
.satr-nomatch{margin:14px 0;font-size:14px;color:#8a7f70}
.satr-select{width:100%;font-family:inherit;font-size:15px;padding:11px 12px;border:1px solid #e0d8c9;border-radius:10px;background:#fffdf8;color:#2b1b12;appearance:none;background-image:linear-gradient(45deg,transparent 50%,#8a7f70 50%),linear-gradient(135deg,#8a7f70 50%,transparent 50%);background-position:calc(0% + 18px) calc(50% + 2px),calc(0% + 23px) calc(50% + 2px);background-size:5px 5px,5px 5px;background-repeat:no-repeat}
[dir="rtl"] .satr-select{background-position:calc(0% + 18px) calc(50% + 2px),calc(0% + 23px) calc(50% + 2px)}
.satr-select:focus{outline:2px solid #c6a35b;outline-offset:1px}
.satr-output{margin:14px 0;padding:12px 14px;background:#241c16;color:#f6f2ea;border-radius:12px;font-size:13.5px;line-height:1.7;white-space:pre-wrap;word-break:break-word;min-height:44px;max-height:240px;overflow:auto;direction:rtl;text-align:right}
.satr-console{position:fixed;inset-inline:0;bottom:0;max-height:132px;overflow:auto;background:rgba(36,28,22,.96);color:#f6f2ea;font-size:13px;line-height:1.7;padding:10px 16px;white-space:pre-wrap;direction:rtl;text-align:right;z-index:60}
.satr-edit{border:0;background:transparent;color:#1F3D2B;font-family:inherit;font-weight:700;font-size:13px;cursor:pointer;padding:6px 8px;border-radius:8px}
.satr-edit:hover{background:#eef3ee}
.satr-msg.edit{color:#8a5a00}
.satr-totalbox{display:flex;align-items:center;justify-content:space-between;background:#2b1b12;color:#fff;border-radius:14px;padding:13px 16px;margin:14px 0;font-weight:800;font-size:15px}
.satr-totalbox b{font-size:18px;color:#e8c98a}
.satr-install{position:fixed;inset-inline:12px;bottom:12px;display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #e6dfd2;border-radius:14px;padding:10px 12px;box-shadow:0 12px 34px rgba(20,16,10,.18);z-index:40;max-width:520px;margin:0 auto}
.satr-install[hidden]{display:none}
.satr-install-txt{display:flex;flex-direction:column;gap:2px;flex:1 1 auto;min-width:0}
.satr-install-txt b{font-size:14px;font-weight:800;color:#2b1b12}
.satr-install-txt span{font-size:12px;color:#6b5b4b;line-height:1.5}
.satr-install-btn{border:0;background:#1F3D2B;color:#fff;font-family:inherit;font-weight:800;font-size:13.5px;padding:9px 16px;border-radius:10px;cursor:pointer;white-space:nowrap}
.satr-install-btn[hidden]{display:none}
.satr-install-x{border:0;background:transparent;color:#8a7f70;font-size:20px;line-height:1;cursor:pointer;padding:2px 4px}`;

export function formatTotal(value, style) {
  var rounded = Math.round(Number(value) * 100) / 100;
  var parts = String(style || 'thousands').toLowerCase().split(/\s+/);
  var text = parts.indexOf('plain') !== -1
    ? String(rounded)
    : rounded.toLocaleString('en-US', { maximumFractionDigits: 2 });
  if (parts.indexOf('arabic') !== -1) {
    text = text.replace(/[0-9]/g, function (d) { return String.fromCharCode(0x0660 + Number(d)); })
      .replace(/\./g, '\u066B')
      .replace(/,/g, '\u066C');
  }
  return text;
}

const NL = String.fromCharCode(10);
const NUMBER_RE = /^-?\d+(\.\d+)?$/;

function renderElement(element, styles) {
  const className = `e${styles.length}`;
  const decls = styleDecls(element.props, element.type);
  const rule = decls.length ? `.${className}{${decls.join(';')}}` : '';
  styles.push(rule);

  const label = element.label;
  const data = label ? ` data-satr="${escapeAttr(label)}"` : '';
  const children = () => element.children.map((child) => renderElement(child, styles)).join('\n');

  switch (element.type) {
    case 'header':
      return `<header class="hero ${className}"${data}>\n${children()}\n</header>`;
    case 'section':
      return `<section class="section ${className}"${data}>\n${label ? `<h2>${escapeHtml(label)}</h2>` : ''}\n${children()}\n</section>`;
    case 'row':
      return `<div class="row ${className}"${data}>\n${children()}\n</div>`;
    case 'column':
      return `<div class="column ${className}"${data}>\n${children()}\n</div>`;
    case 'title':
      return `<h1 class="title ${className}"${data}>${escapeHtml(label)}</h1>`;
    case 'text':
      return `<p class="text ${className}"${data}>${escapeHtml(label)}</p>`;
    case 'button': {
      const wa = element.props.whatsapp ? ` data-wa="${escapeAttr(element.props.whatsapp)}"` : '';
      return `<button class="button ${className}" type="button"${data}${wa}>${escapeHtml(label)}</button>`;
    }
    case 'item': {
      const price = element.price != null
        ? (element.props.format ? formatTotal(element.price, element.props.format) : String(element.price))
        : '';
      return `<div class="item ${className}"${data}><span class="item-name">${escapeHtml(label)}</span><span class="item-price">${escapeHtml(price)}</span></div>`;
    }
    case 'form': {
      const send = element.children.find((child) => child.type === 'send') || { label: 'ابعت', props: {} };
      const fields = element.children.filter((child) => child.type === 'input' || child.type === 'select').map((field) => {
        if (field.type === 'select') {
          const req = field.props.required ? ' data-required="1"' : '';
          const placeholder = field.props.placeholder
            ? `<option value="">${escapeHtml(field.props.placeholder)}</option>`
            : '';
          const options = field.children.map((option) => {
            const value = option.props.value != null ? option.props.value : option.label;
            return `<option value="${escapeAttr(value)}">${escapeHtml(option.label)}</option>`;
          }).join('');
          return `<label class="field"><span>${escapeHtml(field.label)}</span><select class="satr-select" data-field="${escapeAttr(field.props.name)}" data-label="${escapeAttr(field.label)}" data-select="1"${req}>${placeholder}${options}</select></label>`;
        }
        const type = field.props.type || 'text';
        const ph = field.props.placeholder ? ` placeholder="${escapeAttr(field.props.placeholder)}"` : '';
        const req = field.props.required ? ' data-required="1"' : '';
        const input = type === 'textarea'
          ? `<textarea data-field="${escapeAttr(field.props.name)}" data-label="${escapeAttr(field.label)}"${req} rows="2"${ph}></textarea>`
          : type === 'number'
            ? `<input data-field="${escapeAttr(field.props.name)}" data-label="${escapeAttr(field.label)}" data-numeric="1" type="text" inputmode="decimal"${req}${ph}>`
            : `<input data-field="${escapeAttr(field.props.name)}" data-label="${escapeAttr(field.label)}" type="${escapeAttr(type)}"${req}${ph}>`;
        return `<label class="field"><span>${escapeHtml(field.label)}</span>${input}</label>`;
      }).join('\n');
      const to = send.props.to ? ` data-to="${escapeAttr(send.props.to)}"` : '';
      const done = send.props.done ? ` data-done="${escapeAttr(send.props.done)}"` : '';
      const keep = element.props.keep ? ' data-keep="1"' : '';
      return `<form class="satr-form ${className}"${data} data-send-label="${escapeAttr(send.label)}"${to}${done}${keep}>\n<h2>${escapeHtml(label)}</h2>\n${fields}\n<button class="button satr-send" type="submit">${escapeHtml(send.label)}</button>\n<p class="satr-msg" hidden></p>\n</form>`;
    }
    case 'list': {
      const del = element.props.delete ? ` data-delete="${escapeAttr(element.props.delete)}"` : '';
      const edit = element.props.edit ? ` data-edit="${escapeAttr(element.props.edit)}"` : '';
      const confirm = element.props.confirm ? ` data-confirm="${escapeAttr(element.props.confirm)}"` : '';
      const empty = element.props.empty ? `<p class="satr-empty" hidden>${escapeHtml(element.props.empty)}</p>` : '';
      const search = element.props.search ? ` data-search="${escapeAttr(element.props.search)}"` : '';
      const meta = element.props.meta ? ` data-meta="${escapeAttr(element.props.meta)}"` : '';
      const searchBox = element.props.search
        ? `<input class="satr-search" type="search" placeholder="${escapeAttr(element.props.placeholder || 'دوّر…')}" aria-label="بحث">`
        : '';
      const noMatch = element.props.search ? '<p class="satr-nomatch" hidden>مفيش نتايج مطابقة</p>' : '';
      return `<div class="satr-list ${className}" data-list="${escapeAttr(label)}"${del}${edit}${confirm}${search}${meta}>\n${searchBox}\n<div class="satr-rows"></div>\n${empty}\n${noMatch}\n</div>`;
    }
    case 'total': {
      const fieldName = element.props.field || 'amount';
      const text = element.props.text != null ? String(element.props.text) : 'الإجمالي';
      const format = element.props.format ? ` data-format="${escapeAttr(element.props.format)}"` : '';
      const times = element.props.times ? ` data-total-times="${escapeAttr(element.props.times)}"` : '';
      return `<div class="satr-totalbox ${className}" data-total="${escapeAttr(label)}" data-total-field="${escapeAttr(fieldName)}"${times}${format}><span>${escapeHtml(text)}</span><b class="satr-total-value">0</b></div>`;
    }
    case 'card': {
      const caption = element.props.text != null ? String(element.props.text) : '';
      return `<div class="card ${className}"${data}><strong>${escapeHtml(label)}</strong><span>${escapeHtml(caption)}</span></div>`;
    }
    case 'image':
      return `<img class="image ${className}"${data} src="${escapeAttr(label)}" alt="${escapeAttr(element.props.alt || '')}" loading="lazy">`;
    case 'link': {
      const text = element.props.text != null ? String(element.props.text) : label;
      return `<a class="link ${className}"${data} href="${escapeAttr(label)}">${escapeHtml(text)}</a>`;
    }
    case 'output':
      return `<pre class="satr-output ${className}" data-output${data}></pre>`;
    case 'option':
      return '';
    case 'divider':
      return `<hr class="divider ${className}"${data}>`;
    case 'spacer':
      return `<div class="${className}"${data}></div>`;
    default:
      return '';
  }
}

export function buildPageFile(page, program, source) {
  const styles = [];
  const body = page.elements.map((element) => renderElement(element, styles)).join('\n');
  const pageStyles = [];

  if (page.styles.background) pageStyles.push(`background:${page.styles.background}`);
  if (page.styles.color) pageStyles.push(`color:${page.styles.color}`);
  if (page.styles.font) pageStyles.push(`font-family:"${page.styles.font}", "Cairo", "Segoe UI", Tahoma, sans-serif`);

  if (page.install) pageStyles.push('padding-bottom:96px');
  const direction = page.styles.direction === 'ltr' ? 'ltr' : 'rtl';
  const behaviour = program && program.length ? compile(program, source, { name: 'page.satr' }) : '';
  const safeBehaviour = behaviour.replace(/<\/script/gi, '<\\/script');
  const install = page.install || null;
  const installHead = install
    ? `<link rel="manifest" href="./manifest.webmanifest">\n<meta name="theme-color" content="${escapeAttr(install.color || '#1F3D2B')}">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="${escapeAttr(install.name)}">\n<link rel="apple-touch-icon" href="./icon-192.png">`
    : '';
  const fontLink = page.styles.font
    ? `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=${encodeURIComponent(page.styles.font).replace(/%20/g, '+')}:wght@400;600;700;800&display=swap" rel="stylesheet">`
    : '';

  const installBody = install ? `<div class="satr-install" hidden>
  <div class="satr-install-txt"><b>${escapeHtml(install.name)}</b><span class="satr-install-hint">ثبّت التطبيق على جهازك</span></div>
  <button class="satr-install-btn" type="button">ثبّت</button>
  <button class="satr-install-x" type="button" aria-label="قفل">×</button>
</div>
<script>
(function () {
  var bar = document.querySelector('.satr-install');
  if (!bar) return;
  var btn = bar.querySelector('.satr-install-btn');
  var hint = bar.querySelector('.satr-install-hint');
  var close = bar.querySelector('.satr-install-x');
  var deferred = null;
  var standalone = false;
  try {
    standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  } catch (e) {}
  function remember() { try { localStorage.setItem('satr:install-hidden', '1'); } catch (e) {} }
  function hide() { bar.hidden = true; }
  if (standalone) { hide(); return; }
  try { if (localStorage.getItem('satr:install-hidden') === '1') { hide(); return; } } catch (e) {}
  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferred = event;
    bar.hidden = false;
    if (btn) btn.hidden = false;
    if (hint) hint.textContent = 'ثبّت التطبيق على جهازك';
  });
  window.addEventListener('appinstalled', function () { hide(); remember(); });
  setTimeout(function () {
    if (standalone || !bar.hidden) return;
    var ua = navigator.userAgent || '';
    var ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    bar.hidden = false;
    if (deferred) { if (btn) btn.hidden = false; return; }
    if (btn) btn.hidden = true;
    if (hint) {
      hint.textContent = ios
        ? 'من سفاري: اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»'
        : 'المتصفح ده مش بيدعم التثبيت — افتح الصفحة من كروم أو إيدج';
    }
  }, 2500);
  if (btn) btn.addEventListener('click', function () {
    if (!deferred) return;
    deferred.prompt();
    deferred.userChoice.then(function () { deferred = null; hide(); });
  });
  if (close) close.addEventListener('click', function () { hide(); remember(); });
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('./sw.js').catch(function () {});
  }
})();
</script>` : '';

  return `<!doctype html>
<html lang="ar" dir="${direction}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(page.name)}</title>
${fontLink}
${installHead}
<style>
${BASE_CSS}
body{${pageStyles.join(';')}}
${styles.filter(Boolean).join('\n')}
</style>
</head>
<body>
<div class="page">
${body}
</div>
${installBody}
<script>
(function () {
  var buttons = document.querySelectorAll('[data-wa]');
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener('click', function () {
      var digits = String(this.getAttribute('data-wa') || '').replace(/\D/g, '');
      if (digits.charAt(0) === '0' && digits.length === 11) digits = '20' + digits.slice(1);
      window.open('https://wa.me/' + digits, '_blank');
    });
  }

  var handlers = {};
  var current = {};
  var forms = document.querySelectorAll('.satr-form');

  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function key(name) { return 'satr:list:' + name; }
  // Preview frames and private windows can block storage. Fall back to memory so the
  // list still works on screen; it just does not survive a reload there.
  var memory = {};
  function readRaw(k) {
    try { return localStorage.getItem(k); } catch (e) {}
    return Object.prototype.hasOwnProperty.call(memory, k) ? memory[k] : null;
  }
  function writeRaw(k, v) {
    try { localStorage.setItem(k, v); return; } catch (e) {}
    memory[k] = v;
  }
  function load(name) {
    try {
      var raw = JSON.parse(readRaw(key(name)) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (e) { return []; }
  }
  function save(name, rows) {
    writeRaw(key(name), JSON.stringify(rows));
  }
  function normalizeDigits(value) {
    return String(value == null ? '' : value)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
      .replace(/\u066B/g, '.')
      .replace(/\u066C/g, '')
      .replace(/\u060C/g, '');
  }
  function numberOf(value) {
    var n = parseFloat(normalizeDigits(value).replace(/[^0-9.\-]/g, ''));
    return isFinite(n) ? n : 0;
  }
  var pretty = ${formatTotal.toString()};

  function renderLists() {
    var lists = document.querySelectorAll('[data-list]');
    for (var i = 0; i < lists.length; i++) {
      var node = lists[i];
      var name = node.getAttribute('data-list');
      var all = load(name).slice().sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
      var box = node.querySelector('.satr-rows');
      var empty = node.querySelector('.satr-empty');
      var del = node.getAttribute('data-delete');
      var searchField = node.getAttribute('data-search');
      var searchBox = node.querySelector('.satr-search');
      var noMatch = node.querySelector('.satr-nomatch');
      var rows = all;
      if (searchField && searchBox) {
        var query = normalizeDigits(String(searchBox.value || '')).trim().toLowerCase();
        if (query) {
          rows = all.filter(function (row) {
            return normalizeDigits(String(row[searchField] == null ? '' : row[searchField])).toLowerCase().indexOf(query) !== -1;
          });
        }
      }
      if (!all.length) {
        if (box) box.innerHTML = '';
        if (empty) empty.hidden = false;
        if (noMatch) noMatch.hidden = true;
        continue;
      }
      if (empty) empty.hidden = true;
      if (noMatch) noMatch.hidden = rows.length > 0;
      if (!rows.length) {
        if (box) box.innerHTML = '';
        continue;
      }
      var html = '';
      rows.forEach(function (row) {
        var keys = Object.keys(row).filter(function (k) { return k !== 'ts' && k !== 'id'; });
        var main = row[keys[0]] == null ? '' : row[keys[0]];
        var metaField = node.getAttribute('data-meta');
        var meta = metaField
          ? (row[metaField] == null ? '' : String(row[metaField]))
          : keys.slice(1).map(function (k) { return row[k]; }).join(' · ');
        var edit = node.getAttribute('data-edit');
        html += '<div class="satr-row">' +
          '<span class="satr-row-main">' + esc(main) + '</span>' +
          (meta ? '<span class="satr-row-meta">' + esc(meta) + '</span>' : '') +
          (edit ? '<button class="satr-edit" type="button" data-edit-row="' + esc(row.id) + '" data-list-name="' + esc(name) + '">' + esc(edit) + '</button>' : '') +
          (del ? '<button class="satr-del" type="button" data-del="' + esc(row.id) + '" data-list-name="' + esc(name) + '">' + esc(del) + '</button>' : '') +
          '</div>';
      });
      if (box) box.innerHTML = html;
    }

    var totals = document.querySelectorAll('[data-total]');
    for (var j = 0; j < totals.length; j++) {
      var total = totals[j];
      var listName = total.getAttribute('data-total');
      var fieldName = total.getAttribute('data-total-field');
      var timesName = total.getAttribute('data-total-times');
      var sum = 0;
      load(listName).forEach(function (row) {
        var value = numberOf(row[fieldName]);
        if (timesName) value = value * numberOf(row[timesName]);
        sum += value;
      });
      var out = total.querySelector('.satr-total-value');
      if (out) out.textContent = pretty(sum, total.getAttribute('data-format'));
    }
  }

  var editing = null;

  function findRow(list, id) {
    var rows = load(list);
    for (var i = 0; i < rows.length; i++) if (String(rows[i].id) === String(id)) return rows[i];
    return null;
  }

  function startEdit(list, id) {
    var row = findRow(list, id);
    var form = document.querySelector('.satr-form');
    if (!row || !form) return;
    editing = { list: list, id: String(id) };
    var fields = form.querySelectorAll('[data-field]');
    for (var i = 0; i < fields.length; i++) {
      var name = fields[i].getAttribute('data-field');
      if (row[name] != null) fields[i].value = row[name];
    }
    var msg = form.querySelector('.satr-msg');
    if (msg) {
      var keys = Object.keys(row).filter(function (k) { return k !== 'ts' && k !== 'id'; });
      msg.hidden = false;
      msg.className = 'satr-msg edit';
      msg.textContent = 'بتعدّل «' + (row[keys[0]] == null ? '' : row[keys[0]]) + '» — اضغط ' + (form.getAttribute('data-send-label') || '') + ' عشان تحدّث';
    }
    if (form.scrollIntoView) form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (fields.length && fields[0].focus) fields[0].focus();
  }

  document.addEventListener('click', function (e) {
    var target = e.target;
    if (!target || !target.closest) return;
    var editBtn = target.closest('[data-edit-row]');
    if (editBtn) {
      startEdit(editBtn.getAttribute('data-list-name'), editBtn.getAttribute('data-edit-row'));
      return;
    }
    var btn = target.closest('[data-del]');
    if (!btn) return;
    var name = btn.getAttribute('data-list-name');
    var id = btn.getAttribute('data-del');
    var listNode = btn.closest('[data-list]');
    var confirmText = listNode ? listNode.getAttribute('data-confirm') : '';
    if (confirmText && typeof window.confirm === 'function' && !window.confirm(confirmText)) return;
    save(name, load(name).filter(function (row) { return String(row.id) !== id; }));
    if (editing && editing.id === String(id)) editing = null;
    renderLists();
  });

  for (var f = 0; f < forms.length; f++) {
    (function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var msg = form.querySelector('.satr-msg');
        function say(text, bad) {
          if (!msg) return;
          msg.hidden = false;
          msg.className = 'satr-msg' + (bad ? ' bad' : '');
          msg.textContent = text;
        }
        var fields = form.querySelectorAll('[data-field]');
        var values = {};
        for (var i = 0; i < fields.length; i++) {
          var el = fields[i];
          var val = String(el.value || '').trim();
          if (el.getAttribute('data-numeric') === '1') {
            val = normalizeDigits(val).trim();
            var fieldLabel = el.getAttribute('data-label') || el.getAttribute('data-field');
            if (val && !${NUMBER_RE}.test(val)) {
              return say('«' + val + '» مش رقم صح في ' + fieldLabel + ' — اكتب رقم زي 12 أو 12.5', true);
            }
            if (el.getAttribute('data-required') === '1' && !val) {
              return say('اكتب رقم في ' + fieldLabel, true);
            }
          }
          if (el.getAttribute('data-required') === '1' && !val) {
            var what = el.getAttribute('data-label') || el.getAttribute('data-field');
            return say(el.getAttribute('data-select') === '1' ? 'اختار ' + what : 'اكتب ' + what, true);
          }
          values[el.getAttribute('data-field')] = val;
        }
        current = values;
        if (editing) {
          var rows = load(editing.list);
          for (var r = 0; r < rows.length; r++) {
            if (String(rows[r].id) === editing.id) {
              for (var k in values) { if (Object.prototype.hasOwnProperty.call(values, k)) rows[r][k] = values[k]; }
              break;
            }
          }
          save(editing.list, rows);
          editing = null;
          for (var c = 0; c < fields.length; c++) fields[c].value = '';
          say(form.getAttribute('data-done') || 'اتحدّث', false);
          renderLists();
          return;
        }
        var label = form.getAttribute('data-send-label') || '';
        var handler = handlers[label];
        if (handler) {
          try {
            handler();
          } catch (err) {
            return say('حصلت مشكلة: ' + (err && err.message ? err.message : err), true);
          }
        } else {
          var to = form.getAttribute('data-to') || '';
          if (!to) return say('الفورم ده مش موصّل بحاجة', true);
          var q = Object.keys(values).map(function (k) {
            return encodeURIComponent(k) + '=' + encodeURIComponent(values[k]);
          }).join('&');
          window.location.href = to + (to.indexOf('?') === -1 ? '?' : '&') + q;
          return;
        }
        if (form.getAttribute('data-keep') === '1') {
          renderLists();
          return;
        }
        for (var j = 0; j < fields.length; j++) fields[j].value = '';
        say(form.getAttribute('data-done') || 'تم', false);
        renderLists();
      });
    })(forms[f]);
  }

  function findLabelled(label) {
    var all = document.querySelectorAll('[data-satr]');
    for (var i = 0; i < all.length; i++) {
      if (all[i].getAttribute('data-satr') === label) return all[i];
    }
    return null;
  }

  var consoleBox = null;
  function printLine(text) {
    var out = document.querySelector('[data-output]');
    if (!out) {
      if (!consoleBox) {
        consoleBox = document.createElement('div');
        consoleBox.className = 'satr-console';
        document.body.appendChild(consoleBox);
      }
      out = consoleBox;
    }
    out.textContent = out.textContent ? out.textContent + ${JSON.stringify(NL)} + text : text;
    out.scrollTop = out.scrollHeight;
  }

  window.__satrPage = {
    field: function (name) { return current[name] == null ? '' : current[name]; },
    printLine: printLine,
    pretty: pretty,
    setVisible: function (label, flag) {
      var el = findLabelled(label);
      if (el) el.hidden = !flag;
    },
    addRow: function (list, values) {
      var rows = load(list);
      var row = { id: 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ts: Date.now() };
      // the values you write in the code come first: the row shows them by name
      if (values) { for (var v in values) { if (Object.prototype.hasOwnProperty.call(values, v)) row[v] = values[v]; } }
      for (var k in current) { if (Object.prototype.hasOwnProperty.call(current, k) && !(k in row)) row[k] = current[k]; }
      rows.push(row);
      save(list, rows);
      renderLists();
      return row;
    },
    clearList: function (list) {
      save(list, []);
      renderLists();
    },
    render: renderLists,
  };
  window.__satrOnSend = function (label, fn) { handlers[label] = fn; };

  document.addEventListener('input', function (e) {
    var target = e.target;
    if (target && target.classList && target.classList.contains('satr-search')) renderLists();
  });

  renderLists();
})();
</script>
${safeBehaviour ? `<script>\n${safeBehaviour}\n</script>` : ''}
</body>
</html>
`;
}

// ---------- installable pages: manifest, service worker, icons ----------

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function adler32(bytes) {
  let a = 1;
  let b = 0;
  for (let i = 0; i < bytes.length; i++) {
    a = (a + bytes[i]) % 65521;
    b = (b + a) % 65521;
  }
  return ((b << 16) | a) >>> 0;
}

function deflateStore(data) {
  const out = new Uint8Array(2 + (Math.max(1, Math.ceil(data.length / 65535))) * 5 + data.length + 4);
  let p = 0;
  out[p++] = 0x78;
  out[p++] = 0x01;
  let offset = 0;
  do {
    const len = Math.min(65535, data.length - offset);
    const last = offset + len >= data.length ? 1 : 0;
    out[p++] = last;
    out[p++] = len & 255;
    out[p++] = (len >>> 8) & 255;
    out[p++] = ~len & 255;
    out[p++] = (~len >>> 8) & 255;
    out.set(data.subarray(offset, offset + len), p);
    p += len;
    offset += len;
    if (last) break;
  } while (offset < data.length);
  const adler = adler32(data);
  out[p++] = (adler >>> 24) & 255;
  out[p++] = (adler >>> 16) & 255;
  out[p++] = (adler >>> 8) & 255;
  out[p++] = adler & 255;
  return out.subarray(0, p);
}

function pngChunk(type, data) {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}

function packIndexed(indices, width, height, bitsPerPixel) {
  const rowBytes = Math.ceil((width * bitsPerPixel) / 8);
  const raw = new Uint8Array((rowBytes + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (rowBytes + 1);
    raw[rowStart] = 0;
    for (let x = 0; x < width; x++) {
      const value = indices[y * width + x] & ((1 << bitsPerPixel) - 1);
      const bitOffset = x * bitsPerPixel;
      raw[rowStart + 1 + (bitOffset >> 3)] |= value << (8 - bitsPerPixel - (bitOffset & 7));
    }
  }
  return raw;
}

function pngPalette(width, height, indices, palette) {
  const ihdr = new Uint8Array(13);
  const view = new DataView(ihdr.buffer);
  view.setUint32(0, width);
  view.setUint32(4, height);
  ihdr[8] = 2; // bit depth: 4 colours
  ihdr[9] = 3; // palette
  const plte = new Uint8Array(palette.length * 3);
  const trns = new Uint8Array(palette.length);
  palette.forEach((entry, i) => {
    plte[i * 3] = entry[0];
    plte[i * 3 + 1] = entry[1];
    plte[i * 3 + 2] = entry[2];
    trns[i] = entry.length > 3 ? entry[3] : 255;
  });
  const parts = [
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('PLTE', plte),
    pngChunk('tRNS', trns),
    pngChunk('IDAT', deflateStore(packIndexed(indices, width, height, 2))),
    pngChunk('IEND', new Uint8Array(0)),
  ];
  const total = parts.reduce((n, part) => n + part.length, 0);
  const out = new Uint8Array(total);
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

function hexToRgb(hex) {
  const clean = String(hex || '').replace('#', '');
  if (clean.length === 3) {
    return [parseInt(clean[0] + clean[0], 16), parseInt(clean[1] + clean[1], 16), parseInt(clean[2] + clean[2], 16)];
  }
  if (clean.length === 6) {
    return [parseInt(clean.slice(0, 2), 16), parseInt(clean.slice(2, 4), 16), parseInt(clean.slice(4, 6), 16)];
  }
  return [31, 61, 43];
}

function insideRounded(x, y, size, radius) {
  const x0 = radius;
  const y0 = radius;
  const x1 = size - radius;
  const y1 = size - radius;
  if (x >= x0 && x <= x1) return y >= 0 && y <= size;
  if (y >= y0 && y <= y1) return x >= 0 && x <= size;
  const cx = x < x0 ? x0 : x1;
  const cy = y < y0 ? y0 : y1;
  return (x - cx) ** 2 + (y - cy) ** 2 <= radius * radius;
}

export function iconPng(size, hexColor) {
  const [r, g, b] = hexToRgb(hexColor);
  const indices = new Uint8Array(size * size);
  const radius = size * 0.22;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let cover = 0;
      for (let sy = 0; sy < 2; sy++) {
        for (let sx = 0; sx < 2; sx++) {
          if (insideRounded(x + (sx + 0.5) / 2, y + (sy + 0.5) / 2, size, radius)) cover++;
        }
      }
      indices[y * size + x] = cover >= 2 ? 1 : 0;
    }
  }
  const bars = [[0.32, 0.42, 0.62], [0.46, 0.56, 0.5], [0.6, 0.7, 0.38]];
  for (const [top, bottom, width] of bars) {
    const yStart = Math.round(top * size);
    const yEnd = Math.round(bottom * size);
    const xEnd = Math.round(size * 0.8);
    const xStart = Math.round(xEnd - width * size);
    for (let y = yStart; y < yEnd; y++) {
      for (let x = xStart; x < xEnd; x++) indices[y * size + x] = 2;
    }
  }
  return pngPalette(size, size, indices, [[0, 0, 0, 0], [r, g, b, 255], [255, 255, 255, 255]]);
}

function shortHash(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(36);
}

function serviceWorkerSource(version) {
  return `// Generated by Star — offline cache for the installed app.
const CACHE = 'satr-${version}';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) { return cache.addAll(ASSETS); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (key) { return key !== CACHE; }).map(function (key) { return caches.delete(key); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  var request = event.request;
  var accept = request.headers.get('accept') || '';
  var isDocument = request.mode === 'navigate' || accept.indexOf('text/html') !== -1;
  if (isDocument) {
    // network first: بعد أي تحديث الموقع الجديد يظهر على طول، والنسخة المحفوظة للطوارئ بس
    event.respondWith(
      fetch(request).then(function (response) {
        var copy = response.clone();
        caches.open(CACHE).then(function (cache) { cache.put('./index.html', copy); }).catch(function () {});
        return response;
      }).catch(function () {
        return caches.match('./index.html').then(function (hit) { return hit || caches.match('./'); });
      })
    );
    return;
  }
  event.respondWith(
    caches.match(request).then(function (hit) {
      if (hit) return hit;
      return fetch(request).then(function (response) {
        var copy = response.clone();
        caches.open(CACHE).then(function (cache) { cache.put(request, copy); }).catch(function () {});
        return response;
      }).catch(function () { return caches.match('./index.html'); });
    })
  );
});
`;
}

// A program can describe several pages; each one becomes its own HTML file and they
// share the same localStorage, so a cart written on one page is read on the next.
export function buildSiteFiles(pages, program, source) {
  const list = Array.isArray(pages) ? pages.filter(Boolean) : [];
  if (!list.length) return {};
  const files = {};
  for (const page of list) files[page.file || 'index.html'] = buildPageFile(page, program, source);
  const withInstall = list.find((page) => page.install);
  if (withInstall) {
    const installFiles = buildPageFiles(withInstall, program, source);
    for (const [name, data] of Object.entries(installFiles)) {
      if (name === 'index.html') continue;
      files[name] = data;
    }
  }
  return files;
}

export function buildPageFiles(page, program, source) {
  const html = buildPageFile(page, program, source);
  const files = { 'index.html': html };
  if (page && page.install) {
    const install = page.install;
    const theme = install.color || '#1F3D2B';
    const manifest = {
      name: install.name,
      short_name: install.name,
      description: page.name,
      start_url: './',
      scope: './',
      display: 'standalone',
      dir: page.styles.direction === 'ltr' ? 'ltr' : 'rtl',
      lang: 'ar',
      background_color: page.styles.background || '#ffffff',
      theme_color: theme,
      icons: [
        { src: './icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: './icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
      ],
    };
    files['manifest.webmanifest'] = JSON.stringify(manifest, null, 2) + '\n';
    files['sw.js'] = serviceWorkerSource(shortHash(html));
    files['icon-192.png'] = iconPng(192, theme);
    files['icon-512.png'] = iconPng(512, theme);
  }
  return files;
}
