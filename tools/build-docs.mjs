// Builds web/docs/index.html from compiler/src/spec.mjs.
// Every «جرّبه» link carries the example as base64url in ?code=, which the
// playground reads on load (see web/assets/share.js).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GROUPS, ENTRIES } from '../src/spec.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');

const encodeCode = (text) => Buffer.from(String(text), 'utf8').toString('base64url');

const escapeHtml = (text) => String(text ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const count = ENTRIES.length;
const groupCount = GROUPS.length;

const nav = GROUPS.map((group) => {
  const items = ENTRIES.filter((entry) => entry.group === group.id);
  return `<div class="nav-group">
  <a class="nav-title" href="#${group.id}">${escapeHtml(group.title)}</a>
  <ul>${items.map((entry) => `<li><a href="#${entry.id}" data-nav="${entry.id}">${escapeHtml(entry.name)}</a></li>`).join('')}</ul>
</div>`;
}).join('\n');

const sections = GROUPS.map((group) => {
  const items = ENTRIES.filter((entry) => entry.group === group.id);
  const cards = items.map((entry) => `<article class="entry" id="${entry.id}" data-entry="${entry.id}">
  <h3><code>${escapeHtml(entry.name)}</code></h3>
  <p class="what">${escapeHtml(entry.what)}</p>
  <div class="syntax"><code dir="ltr">${escapeHtml(entry.syntax)}</code></div>
  <pre class="example" dir="ltr"><code>${escapeHtml(entry.example)}</code></pre>
  <a class="try" href="../?code=${encodeCode(entry.example)}" target="_blank" rel="noopener">جرّبه ▸</a>
</article>`).join('\n');
  return `<section class="group" id="${group.id}" data-group="${group.id}">
  <h2>${escapeHtml(group.title)}</h2>
  <p class="blurb">${escapeHtml(group.blurb)}</p>
  ${cards}
</section>`;
}).join('\n');

const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>وثائق Star — كل كلمة في اللغة</title>
<meta name="description" content="مرجع كامل للغة Star: ${count} كلمة وعنصر وخاصية، كل واحدة بصيغة وجملة شرح ومثال شغال بزرار «جرّبه».">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%23b4470c'/%3E%3Ctext x='32' y='45' font-size='34' font-family='Tahoma' fill='white' text-anchor='middle'%3E%D8%B3%3C/text%3E%3C/svg%3E">
<style>
:root{--bg:#f7f4ee;--surface:#fffdf8;--ink:#241c16;--muted:#6b5b4b;--line:#e6dfd2;--accent:#b4470c;--green:#1f3d2b;--code:#241c16}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Cairo","Segoe UI",Tahoma,sans-serif;line-height:1.8}
a{color:var(--accent);text-decoration:none}
a:hover{text-decoration:underline}
header.top{position:sticky;top:0;z-index:20;display:flex;align-items:center;justify-content:space-between;gap:14px;padding:12px 22px;background:rgba(247,244,238,.94);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.brand{display:flex;align-items:center;gap:10px;font-weight:800}
.logo{width:38px;height:38px;border-radius:11px;background:var(--accent);color:#fff;display:grid;place-items:center;font-size:20px}
.brand small{display:block;font-size:12px;font-weight:600;color:var(--muted)}
.top-links{display:flex;gap:8px;flex-wrap:wrap}
.chip{border:1px solid var(--line);background:var(--surface);border-radius:999px;padding:7px 14px;font-size:13px;font-weight:700;color:var(--ink)}
.chip.primary{background:var(--green);border-color:var(--green);color:#fff}
.layout{display:grid;grid-template-columns:290px minmax(0,1fr);gap:26px;max-width:1240px;margin:0 auto;padding:22px}
.side{position:sticky;top:78px;align-self:start;max-height:calc(100vh - 100px);overflow:auto;background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:14px;min-width:0}
.side>summary{display:none;cursor:pointer;font-weight:800;font-size:15px;color:var(--green);padding:2px 4px}
.side>summary::marker{color:var(--accent)}
code{overflow-wrap:anywhere}
.what code,.entry h3 code,.nav-group li a{overflow-wrap:anywhere}
.search{width:100%;font-family:inherit;font-size:14px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:#fff;margin-bottom:10px}
.search:focus{outline:2px solid var(--accent);outline-offset:1px}
.nav-group{margin:10px 0 16px}
.nav-title{font-weight:800;font-size:14px;color:var(--green)}
.nav-group ul{list-style:none;margin:6px 0 0;padding:0;display:flex;flex-direction:column;gap:2px}
.nav-group li a{display:block;padding:3px 8px;border-radius:8px;font-size:13.5px;color:var(--muted);direction:ltr;unicode-bidi:isolate;text-align:right}
.nav-group li a:hover{background:#f2ece1;color:var(--ink);text-decoration:none}
main{min-width:0}
.intro{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:20px 22px;margin-bottom:20px}
.intro h1{margin:0 0 6px;font-size:26px}
.intro p{margin:6px 0;color:var(--muted);font-size:14.5px}
.stats{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}
.stat{background:#f2ece1;border-radius:10px;padding:6px 12px;font-size:13px;font-weight:700;color:var(--muted)}
.group{margin-bottom:34px}
.group>h2{font-size:22px;margin:6px 0 4px}
.group>.blurb{margin:0 0 14px;color:var(--muted);font-size:14px}
.entry{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:16px 18px;margin-bottom:14px}
.entry h3{margin:0 0 4px;font-size:17px}
.entry h3 code{background:#f2ece1;border-radius:8px;padding:2px 9px;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:14px;direction:ltr;unicode-bidi:isolate;display:inline-block}
.what{margin:0 0 10px;font-size:14.5px;color:#3d3128}
.syntax{background:#f2ece1;border-radius:10px;padding:8px 12px;margin-bottom:8px;overflow:auto}
.syntax code{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:13.5px;white-space:pre;color:#5a2e1e}
pre.example{background:var(--code);color:#f6f2ea;border-radius:12px;padding:12px 14px;overflow:auto;margin:0 0 10px}
pre.example code{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:13px;line-height:1.75;white-space:pre}
.try{display:inline-block;background:var(--green);color:#fff;border-radius:10px;padding:7px 16px;font-size:13.5px;font-weight:800}
.try:hover{background:#2a523a;text-decoration:none}
.hidden{display:none !important}
.empty-note{display:none;background:var(--surface);border:1px dashed var(--line);border-radius:14px;padding:18px;text-align:center;color:var(--muted)}
body.filtering .empty-note.show{display:block}
footer{max-width:1240px;margin:0 auto;padding:10px 22px 40px;color:var(--muted);font-size:13px}
@media (max-width:900px){
  .layout{grid-template-columns:minmax(0,1fr);padding:14px;gap:14px}
  .side{position:static;max-height:none;order:1;padding:10px 14px}
  .side>summary{display:block;list-style:none}
  .side>summary::-webkit-details-marker{display:none}
  .side>summary::before{content:"▾ ";color:var(--accent)}
  .side:not([open])>summary::before{content:"▸ "}
  .side:not([open]){padding:6px 14px}
  main{order:2;min-width:0}
  header.top{padding:10px 14px;flex-wrap:wrap;gap:8px}
  .top-links{gap:6px}
  .chip{padding:5px 10px;font-size:12px}
  .intro{padding:16px 16px}
  .intro h1{font-size:22px}
  .entry{padding:13px 14px}
  pre.example code,.syntax code{white-space:pre-wrap;overflow-wrap:anywhere}
}
@media (max-width:560px){
  .layout{padding:10px}
  .brand small{display:none}
  .intro h1{font-size:20px}
  .entry h3{font-size:16px}
  .group>h2{font-size:19px}
  footer{padding:10px 12px 30px}
}
</style>
</head>
<body>
<header class="top">
  <div class="brand"><div class="logo">★</div><div>Star<small>الوثائق الرسمية</small></div></div>
  <div class="top-links">
    <a class="chip" href="../">الجرّب في المتصفح</a>
    <a class="chip" href="../repl/">التيرمنال</a>
    <a class="chip" href="../#guide">الكلمات باختصار</a>
    <a class="chip primary" href="../masarify/">تطبيق جاهز</a>
  </div>
</header>
<div class="layout">
  <details class="side" id="side" open>
    <summary>الفهرس والبحث</summary>
    <input class="search" id="search" type="search" placeholder="دوّر على كلمة… (list، fom، set)" aria-label="بحث في الوثائق">
    <nav>${nav}</nav>
  </details>
  <main>
    <div class="intro">
      <h1>كل كلمة في Star</h1>
      <p>الصفحة دي مرجع اللغة كامل: كل أمر وكل عنصر وكل خاصية، كل واحد بصيغة وجملة شرح ومثال شغال.</p>
      <p>كل مثال جنبه زرار «جرّبه» بيفتحه في الكمبايلر على طول، من غير ما تنسخ حاجة.</p>
      <div class="stats"><span class="stat">${count} مدخل</span><span class="stat">${groupCount} أقسام</span><span class="stat">اللغة كلها في المتصفح</span></div>
    </div>
    <div class="empty-note" id="empty-note">مفيش حاجة بالاسم ده — جرّب كلمة تانية.</div>
    ${sections}
  </main>
</div>
<footer>Star — الصفحة دي بتتولد من تعريف اللغة نفسه، فمش ممكن تختلف عن اللي الكمبايلر بيقبله.</footer>
<script>
(function () {
  var search = document.getElementById('search');
  var entries = [].slice.call(document.querySelectorAll('.entry'));
  var groups = [].slice.call(document.querySelectorAll('.group'));
  var navItems = [].slice.call(document.querySelectorAll('[data-nav]'));
  var emptyNote = document.getElementById('empty-note');

  function apply() {
    var query = (search.value || '').trim().toLowerCase();
    document.body.classList.toggle('filtering', query.length > 0);
    var visible = 0;
    entries.forEach(function (entry) {
      var hit = !query || entry.textContent.toLowerCase().indexOf(query) !== -1;
      entry.classList.toggle('hidden', !hit);
      if (hit) visible++;
    });
    groups.forEach(function (group) {
      var shown = group.querySelectorAll('.entry:not(.hidden)').length;
      group.classList.toggle('hidden', shown === 0);
    });
    navItems.forEach(function (link) {
      var target = document.getElementById(link.getAttribute('data-nav'));
      link.parentNode.classList.toggle('hidden', !!target && target.classList.contains('hidden'));
    });
    emptyNote.classList.toggle('show', visible === 0);
  }

  var side = document.getElementById('side');
  var narrow = window.matchMedia('(max-width: 900px)');
  function syncSide() { if (side) side.open = !narrow.matches; }
  syncSide();
  if (narrow.addEventListener) narrow.addEventListener('change', syncSide);
  if (side) side.addEventListener('click', function (event) {
    if (narrow.matches && event.target.closest('a')) side.open = false;
  });

  search.addEventListener('input', apply);
  search.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') { search.value = ''; apply(); }
  });
  apply();
})();
</script>
</body>
</html>
`;

const outDir = path.join(root, 'web', 'docs');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'index.html'), html);
console.log(`docs built: web/docs/index.html — ${count} entries in ${groupCount} groups`);
