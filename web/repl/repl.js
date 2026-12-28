// تيرمنال Star — REPL في المتصفح.
// كل أمر بيتضاف لجلسة، والجلسة كلها بتترجم وتشتغل في iframe مخفي،
// وبنعرض ناتج الأمر الجديد بس.

import { prepareLine, compileSession, pagePreview, newOutput, sessionSource, describeError, isBlockOpener } from '../assets/repl-core.js';
import { EXAMPLES } from '../assets/examples.js';
import { codeFromUrl } from '../assets/share.js';

const scrollEl = document.getElementById('scroll');
const inputEl = document.getElementById('line');
const formEl = document.getElementById('run-form');
const stateEl = document.getElementById('term-state');
const examplesEl = document.getElementById('examples');
const previewCard = document.getElementById('preview-card');
const previewEl = document.getElementById('preview');
const clearBtn = document.getElementById('clear');
const quickEl = document.getElementById('quick');

let lines = [];
let lastOutput = [];
let history = [];
let historyIndex = -1;
let busy = false;
let taughtExpression = false;
let pendingBlock = null;

const count = (n) => (n === 1 ? 'أمر واحد' : n === 2 ? 'أمرين' : n >= 3 && n <= 10 ? `${n} أوامر` : `${n} أمر`);

const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function scrollDown() {
  scrollEl.scrollTop = scrollEl.scrollHeight;
}

function welcome() {
  const box = document.createElement('div');
  box.className = 'term-welcome';
  box.innerHTML = `أهلاً في تيرمنال <b>Star</b>. اكتب أمر في الخانة اللي تحت واضغط Enter.<br>
    جرّب: <code>let price = 175</code> بعدين <code>price * 2</code> — هيوريك 350.
    الأوامر اللي كتبتها بتفضل في الجلسة، والمتغيرات كمان.`;
  scrollEl.appendChild(box);
  scrollDown();
}

function echoLine(text) {
  const row = document.createElement('div');
  row.className = 'echo';
  row.innerHTML = `<span class="mark">&raquo;</span>${escapeHtml(text)}`;
  scrollEl.appendChild(row);
}

function outLine(text, quiet = false) {
  const row = document.createElement('div');
  row.className = 'out' + (quiet ? ' quiet' : '');
  row.textContent = text;
  scrollEl.appendChild(row);
}

function noteLine(text) {
  const row = document.createElement('div');
  row.className = 'note';
  row.textContent = text;
  scrollEl.appendChild(row);
}

function errorBox(errors, lead) {
  const box = document.createElement('div');
  box.className = 'errbox';
  const head = document.createElement('div');
  head.textContent = lead;
  box.appendChild(head);
  for (const raw of errors.slice(0, 3)) {
    const error = raw.satrMessage ? raw : describeError(raw);
    const row = document.createElement('div');
    row.innerHTML = `<span class="err-where">${escapeHtml(error.line || 'خطأ')}</span> ${escapeHtml(error.message)}` +
      (error.text ? `<div class="err-src">${escapeHtml(error.text)}</div>` : '') +
      (error.hint ? `<div class="err-hint">تلميح: ${escapeHtml(error.hint)}</div>` : '');
    box.appendChild(row);
  }
  scrollEl.appendChild(box);
}

function runtimeBox(text) {
  const box = document.createElement('div');
  box.className = 'errbox';
  box.textContent = text.trim();
  scrollEl.appendChild(box);
}

/* ---------------- التشغيل في iframe مخفي ---------------- */
function frameDocument(code) {
  const safe = code.replace(/<\/script/gi, '<\\/script');
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"></head><body>
<script>
(function(){
  function send(kind, text){ try { parent.postMessage({satr:true, kind:kind, text:text}, '*'); } catch (e) {} }
  var join = function(args){ return Array.prototype.map.call(args, function(v){ return typeof v === 'string' ? v : String(v); }).join(' '); };
  console.log = function(){ send('log', join(arguments)); };
  console.error = function(){ send('error', join(arguments)); };
  window.onerror = function(message){ send('error', String(message)); return true; };
})();
</script>
<script>${safe}</script>
<script>parent.postMessage({satr:true, kind:'done'}, '*');</script>
</body></html>`;
}

function runJs(code) {
  return new Promise((resolve) => {
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts allow-modals');
    frame.setAttribute('title', 'تشغيل الكود');
    frame.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;border:0';

    const out = [];
    let finished = false;
    let timer = null;

    const finish = (extra) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      window.removeEventListener('message', onMessage);
      frame.remove();
      resolve(extra ? out.concat(extra) : out);
    };

    const onMessage = (event) => {
      if (event.source !== frame.contentWindow) return;
      const data = event.data;
      if (!data || !data.satr) return;
      if (data.kind === 'done') { finish(); return; }
      out.push({ kind: data.kind, text: String(data.text ?? '') });
    };

    timer = setTimeout(() => {
      finish([{ kind: 'error', text: 'الكود أخد وقت طويل — غالباً فيه لف مالوش نهاية. عدّل الأمر أو امسح الجلسة.' }]);
    }, 5000);

    window.addEventListener('message', onMessage);
    frame.srcdoc = frameDocument(code);
    document.body.appendChild(frame);
  });
}

async function runSession() {
  const compiled = compileSession(lines);
  if (!compiled.ok) {
    errorBox(compiled.errors, 'الجلسة فيها خطأ، فمش هتشغّل:');
    stateEl.textContent = 'فيه خطأ';
    return false;
  }

  const output = await runJs(compiled.code);
  const fresh = newOutput(lastOutput, output);
  lastOutput = output;

  for (const item of fresh) {
    if (item.kind === 'error') runtimeBox(item.text);
    else outLine(item.text);
  }

  const html = pagePreview(compiled.parsed, sessionSource(lines));
  if (html) {
    previewCard.hidden = false;
    previewEl.srcdoc = html;
  } else {
    previewCard.hidden = true;
    previewEl.removeAttribute('srcdoc');
  }

  stateEl.textContent = html
    ? `الصفحة اتبنت — ${count(lines.length)} (شوف المعاينة)`
    : fresh.length
      ? `تمام — الجلسة فيها ${count(lines.length)}`
      : `الأمر اتضاف (${count(lines.length)}) — مفيش طباعة منه`;
  scrollDown();
  return true;
}

/* ---------------- الإدخال ---------------- */
function pushHistory(text) {
  if (history[history.length - 1] !== text) history.push(text);
  historyIndex = history.length;
}

async function commitBlock() {
  if (!pendingBlock) return true;
  const block = pendingBlock;
  pendingBlock = null;
  lines = [...lines, ...block];
  busy = true;
  stateEl.textContent = 'بيشتغل…';
  const ok = await runSession();
  busy = false;
  if (!ok) {
    lines = lines.slice(0, lines.length - block.length);
    pendingBlock = block;
  }
  return ok;
}

async function submitLine() {
  if (busy) return;
  const raw = inputEl.value;
  const blank = !raw.trim();

  if (pendingBlock) {
    if (blank) {
      inputEl.value = '';
      await commitBlock();
      inputEl.focus();
      return;
    }
    if (/^\s/.test(raw)) {
      echoLine(raw);
      pendingBlock.push(raw);
      inputEl.value = '';
      stateEl.textContent = `جوه البلوك (${count(pendingBlock.length)}) — اقفله بـ Enter على خانة فاضية`;
      scrollDown();
      return;
    }
    const committed = await commitBlock();
    if (!committed) return;
  } else if (blank) {
    return;
  }

  const prepared = prepareLine(lines, raw);
  if (prepared.empty) return;

  if (!prepared.ok) {
    if (isBlockOpener(lines, raw)) {
      echoLine(raw);
      pendingBlock = [raw];
      inputEl.value = '';
      noteLine('دي أول أمر في بلوك — كمّل الأوامر اللي جواه متزوّغة، واقفله بـ Enter على خانة فاضية.');
      stateEl.textContent = 'جوه البلوك (أمر واحد) — اقفله بـ Enter على خانة فاضية';
      scrollDown();
      return;
    }
    echoLine(raw);
    errorBox(prepared.errors, 'الأمر ده مش مفهوم — عدّله وجرّب تاني:');
    stateEl.textContent = 'فيه خطأ';
    scrollDown();
    return;
  }

  echoLine(raw);
  if (prepared.mode === 'expression' && !taughtExpression) {
    taughtExpression = true;
    noteLine('دي مش أمر، فالتيرمنال حسبها كتعبير وعرض قيمته.');
  }
  lines = prepared.lines;
  pushHistory(raw);
  inputEl.value = '';

  busy = true;
  stateEl.textContent = 'بيشتغل…';
  runSession().then(() => {
    busy = false;
    inputEl.focus();
  });
}

formEl.addEventListener('submit', (event) => {
  event.preventDefault();
  submitLine();
});

inputEl.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowUp') {
    if (!history.length) return;
    event.preventDefault();
    historyIndex = Math.max(0, historyIndex - 1);
    inputEl.value = history[historyIndex] ?? '';
  } else if (event.key === 'ArrowDown') {
    if (!history.length) return;
    event.preventDefault();
    historyIndex = Math.min(history.length, historyIndex + 1);
    inputEl.value = history[historyIndex] ?? '';
  }
});

/* ---------------- الأزرار ---------------- */
function resetSession() {
  lines = [];
  lastOutput = [];
  history = [];
  historyIndex = -1;
  taughtExpression = false;
  pendingBlock = null;
  scrollEl.innerHTML = '';
  previewCard.hidden = true;
  previewEl.removeAttribute('srcdoc');
  stateEl.textContent = 'جاهز';
  welcome();
  inputEl.value = '';
  inputEl.focus();
}

clearBtn.addEventListener('click', resetSession);

function loadCode(text, label) {
  resetSession();
  const clean = String(text ?? '').replace(/\s+$/, '');
  if (!clean.trim()) return;
  lines = clean.split('\n');
  noteLine(label || 'شغّلت الكود كله مرة واحدة.');
  busy = true;
  stateEl.textContent = 'بيشتغل…';
  runSession().then(() => {
    busy = false;
    inputEl.focus();
  });
}

function buildExamples() {
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'اختار مثال…';
  examplesEl.appendChild(placeholder);

  for (const example of EXAMPLES) {
    const option = document.createElement('option');
    option.value = example.id;
    option.textContent = `${example.title} — ${example.note}`;
    examplesEl.appendChild(option);
  }

  examplesEl.addEventListener('change', () => {
    const example = EXAMPLES.find((item) => item.id === examplesEl.value);
    if (!example) return;
    loadCode(example.code, `شغّلت مثال «${example.title}» كله مرة واحدة.`);
    examplesEl.value = '';
  });
}

quickEl.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  inputEl.value = button.textContent.trim();
  inputEl.focus();
});

/* ---------------- البداية ---------------- */
buildExamples();
resetSession();

const shared = codeFromUrl(location.href);
if (shared.trim()) loadCode(shared, 'الكود وصل من لينك — شغّلته كله.');
