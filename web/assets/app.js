// Star — صفحة الكمبايلر في المتصفح
import { parse, keywordGuide } from './parser.js';
import { compileSource } from './compiler.js';
import { buildStoreFiles, renderStorePage } from './storeview.js';
import { buildPageFile, buildPageFiles, buildSiteFiles } from './pageview.js';
import { makeZip } from './zip.js';
import { codeFromUrl, encodeCode } from './share.js';
import { EXAMPLES, DEFAULT_EXAMPLE } from './examples.js';

const codeEl = document.getElementById('code');
const gutterEl = document.getElementById('gutter');
const badgeEl = document.getElementById('badge');
const statusEl = document.getElementById('status-text');
const errorsEl = document.getElementById('errors');
const examplesEl = document.getElementById('examples');
const cardsEl = document.getElementById('guide-cards');
const viewerNote = document.getElementById('viewer-note');
const outputEl = document.getElementById('output');
let runFrameEl = document.getElementById('run-frame');
const runState = document.getElementById('run-state');
const stopBtn = document.getElementById('stop');
const jsCodeEl = document.getElementById('js-code');
const jsNote = document.getElementById('js-note');
const copyJsBtn = document.getElementById('copy-js');
const downloadJsBtn = document.getElementById('download-js');
const fileTabsEl = document.getElementById('file-tabs');
const fileCodeEl = document.getElementById('file-code');
const fileCodeWrap = document.getElementById('file-code-wrap');
const filePreview = document.getElementById('file-preview');
const previewToggle = document.getElementById('preview-toggle');
const filesEmpty = document.getElementById('files-empty');
const downloadZipBtn = document.getElementById('download-zip');
const openReplEl = document.getElementById('open-repl');
const rerunBtn = document.getElementById('rerun');

let activeExample = DEFAULT_EXAMPLE.id;
let lastLoaded = '';
let current = { code: '', store: null, files: null, js: '', jsName: 'program.js', activeFile: 'index.html', previewing: true };
let runTimer = null;
let checkTimer = null;

const countWords = (n) => (n === 1 ? 'أمر واحد' : n === 2 ? 'أمرين' : n >= 3 && n <= 10 ? `${n} أوامر` : `${n} أمر`);

const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------------- تلوين الكود ---------------- */
const JS_WORDS = new Set(['var', 'let', 'const', 'function', 'if', 'else', 'while', 'for', 'return', 'break', 'continue', 'true', 'false', 'null', 'new', 'typeof', 'try', 'catch', 'throw', 'use', 'strict', 'in', 'of']);

function highlightJs(code) {
  let out = '';
  let i = 0;
  while (i < code.length) {
    const ch = code[i];
    if (ch === '/' && code[i + 1] === '/') {
      let j = code.indexOf('\n', i);
      if (j === -1) j = code.length;
      out += `<span class="c">${escapeHtml(code.slice(i, j))}</span>`;
      i = j;
      continue;
    }
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < code.length && code[j] !== ch) {
        if (code[j] === '\\') j++;
        j++;
      }
      j++;
      out += `<span class="s">${escapeHtml(code.slice(i, j))}</span>`;
      i = j;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      let j = i;
      while (j < code.length && /[0-9._a-fA-FxX]/.test(code[j])) j++;
      out += `<span class="n">${escapeHtml(code.slice(i, j))}</span>`;
      i = j;
      continue;
    }
    if (/[A-Za-z_$]/.test(ch)) {
      let j = i;
      while (j < code.length && /[A-Za-z0-9_$]/.test(code[j])) j++;
      const word = code.slice(i, j);
      if (JS_WORDS.has(word)) out += `<span class="k">${word}</span>`;
      else if (/^(__satr|__main|__SRC)$/.test(word)) out += `<span class="b">${word}</span>`;
      else out += escapeHtml(word);
      i = j;
      continue;
    }
    out += escapeHtml(ch);
    i++;
  }
  return out;
}

function highlightCss(code) {
  return escapeHtml(code)
    .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="c">$1</span>')
    .replace(/(&quot;[^&]*?&quot;)/g, '<span class="s">$1</span>');
}

function highlightHtml(code) {
  return escapeHtml(code)
    .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="c">$1</span>')
    .replace(/(&lt;\/?)([a-zA-Z0-9-]+)/g, '$1<span class="k">$2</span>')
    .replace(/(&quot;[^&]*?&quot;)/g, '<span class="s">$1</span>');
}

const highlightFor = (name) => (name.endsWith('.css') ? highlightCss : name.endsWith('.html') ? highlightHtml : highlightJs);

/* ---------------- الواجهة ---------------- */
function renderExamples() {
  examplesEl.innerHTML = '';
  for (const example of EXAMPLES) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'example-btn' + (example.id === activeExample ? ' active' : '');
    button.innerHTML = `${escapeHtml(example.title)}<small>${escapeHtml(example.note)}</small>`;
    button.addEventListener('click', () => {
      if (codeEl.value.trim() && codeEl.value !== lastLoaded) {
        if (!confirm('عندك كود في المحرر — أكيد عايز تستبدله بالكود الجديد؟')) return;
      }
      activeExample = example.id;
      codeEl.value = example.code;
      lastLoaded = example.code;
      renderExamples();
      updateGutter();
      compile();
      codeEl.focus();
    });
    examplesEl.appendChild(button);
  }
}

function renderGuide() {
  cardsEl.innerHTML = '';
  for (const item of keywordGuide()) {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `<div class="word">${escapeHtml(item.word)}</div>
      <div class="use">${escapeHtml(item.use)}</div>
      <code>${escapeHtml(item.example)}</code>`;
    cardsEl.appendChild(card);
  }
}

function updateGutter() {
  const count = Math.max(codeEl.value.split('\n').length, 1);
  const numbers = [];
  for (let i = 1; i <= count; i++) numbers.push(i);
  gutterEl.textContent = numbers.join('\n');
  gutterEl.scrollTop = codeEl.scrollTop;
}

function setBadge(kind, text) {
  badgeEl.className = 'badge ' + kind;
  badgeEl.textContent = text;
}

function showErrors(errors) {
  errorsEl.hidden = false;
  errorsEl.innerHTML = '';
  for (const error of errors) {
    const box = document.createElement('div');
    box.className = 'err';
    box.innerHTML = `<div class="err-title"><span class="err-line">أمر ${error.line || '?'}</span>${escapeHtml(error.message)}</div>
      ${error.text ? `<div class="err-src">${escapeHtml(error.text)}</div>` : ''}
      ${error.hint ? `<div class="err-hint">${escapeHtml(error.hint)}</div>` : ''}`;
    errorsEl.appendChild(box);
  }
}

function clearErrors() {
  errorsEl.hidden = true;
  errorsEl.innerHTML = '';
}

/* ---------------- التشغيل ---------------- */
function frameDocument(code) {
  const safe = code.replace(/<\/script/gi, '<\\/script');
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<style>body{font:13px/1.6 ui-monospace,Menlo,monospace;margin:0;color:#14110e;background:#fff}</style></head><body>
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

function resetFrame() {
  const fresh = document.createElement('iframe');
  fresh.id = 'run-frame';
  fresh.className = 'run-frame';
  fresh.setAttribute('sandbox', 'allow-scripts allow-modals allow-forms');
  fresh.title = 'ناتج البرنامج';
  runFrameEl.replaceWith(fresh);
  return fresh;
}

function runProgram(code) {
  clearTimeout(runTimer);
  outputEl.innerHTML = '';
  outputEl.hidden = false;
  runFrameEl = resetFrame();
  stopBtn.hidden = true;
  runState.textContent = 'بيشتغل…';
  runFrameEl.srcdoc = frameDocument(code);

  runTimer = setTimeout(() => {
    runState.textContent = 'لسه بيشتغل… لو فيه لف مالوش نهاية دوس «وقّف»';
    stopBtn.hidden = false;
  }, 2500);
}

function runPage(html) {
  clearTimeout(runTimer);
  outputEl.innerHTML = '';
  outputEl.hidden = true;
  runFrameEl = resetFrame();
  runFrameEl.classList.add('visible');
  stopBtn.hidden = true;
  runState.textContent = 'الصفحة شغالة — جرّب الزراير';
  runFrameEl.srcdoc = html;
}

window.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || !data.satr) return;
  if (event.source !== runFrameEl.contentWindow) return;

  if (data.kind === 'done') {
    clearTimeout(runTimer);
    stopBtn.hidden = true;
    runState.textContent = outputEl.textContent.trim() ? 'خلص' : 'خلص — مفيش طباعة';
    return;
  }
  const text = String(data.text ?? '');
  for (const line of text.split('\n')) {
    const div = document.createElement('div');
    div.className = 'out-line' + (data.kind === 'error' ? ' error' : '');
    div.textContent = line;
    outputEl.appendChild(div);
  }
});

stopBtn.addEventListener('click', () => {
  clearTimeout(runTimer);
  runFrameEl = resetFrame();
  stopBtn.hidden = true;
  runState.textContent = 'اتوقف';
});

/* ---------------- الملفات ---------------- */
function renderFiles() {
  const files = current.files;
  fileTabsEl.innerHTML = '';
  if (!files) {
    fileCodeWrap.hidden = true;
    filePreview.hidden = true;
    previewToggle.hidden = true;
    filesEmpty.hidden = false;
    downloadZipBtn.disabled = true;
    return;
  }
  filesEmpty.hidden = true;
  downloadZipBtn.disabled = false;
  const names = Object.keys(files);
  if (!names.includes(current.activeFile)) current.activeFile = names[0];

  for (const name of names) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'file-tab' + (name === current.activeFile ? ' active' : '');
    button.textContent = name;
    button.addEventListener('click', () => {
      current.activeFile = name;
      renderFiles();
    });
    fileTabsEl.appendChild(button);
  }

  const isHtml = /\.html?$/.test(current.activeFile);
  previewToggle.hidden = !isHtml;
  previewToggle.textContent = current.previewing ? 'كود' : 'معاينة';

  if (isHtml && current.previewing) {
    fileCodeWrap.hidden = true;
    filePreview.hidden = false;
    if (!filePreview.getAttribute('data-src') || filePreview.getAttribute('data-file') !== current.activeFile) {
      filePreview.srcdoc = current.files[current.activeFile] || current.previewHtml || renderStorePage(current.store);
      filePreview.setAttribute('data-src', '1');
      filePreview.setAttribute('data-file', current.activeFile);
    }
  } else {
    filePreview.hidden = true;
    fileCodeWrap.hidden = false;
    const data = files[current.activeFile];
    if (typeof data === 'string') {
      fileCodeEl.innerHTML = highlightFor(current.activeFile)(data);
    } else {
      const url = URL.createObjectURL(new Blob([data], { type: 'image/png' }));
      fileCodeEl.innerHTML = '<div class="file-binary"><img src="' + url + '" alt="icon" width="112" height="112"><p>ملف صورة PNG — أيقونة التطبيق على الشاشة الرئيسية.</p></div>';
    }
  }
}

/* ---------------- لينك التيرمنال ---------------- */
function updateReplLink() {
  if (!openReplEl) return;
  openReplEl.href = './repl/?code=' + encodeCode(codeEl.value);
}

/* ---------------- Compile ---------------- */
function compile() {
  const source = codeEl.value;
  const parsed = parse(source);

  if (parsed.errors.length) {
    showErrors(parsed.errors);
    setBadge('err', `${parsed.errors.length} خطأ`);
    statusEl.textContent = `الأمر ${parsed.errors[0].line}: ${parsed.errors[0].message}`;
    viewerNote.textContent = 'فيه أخطاء';
    return false;
  }

  clearErrors();
  const compiled = compileSource(source, { name: 'program.satr' });
  if (compiled.errors.length) {
    showErrors(compiled.errors);
    setBadge('err', 'خطأ');
    return false;
  }

  const store = parsed.store;
  const pages = (parsed.pages && parsed.pages.length ? parsed.pages : (parsed.page ? [parsed.page] : []));
  const page = pages[0] || null;
  let files = null;
  let previewHtml = null;
  let js = compiled.code;
  let jsName = 'program.js';
  let jsNoteText = 'الكود المترجم (program.js)';

  if (page) {
    files = pages.length > 1 ? buildSiteFiles(pages, parsed.program, source) : buildPageFiles(page, parsed.program, source);
    previewHtml = files[page.file || 'index.html'];
    jsNoteText = pages.length > 1 ? `كود الحركة في ${pages.length} صفحات (JavaScript)` : 'كود الحركة في الصفحة (JavaScript)';
  } else if (store) {
    files = buildStoreFiles(store);
    previewHtml = renderStorePage(store);
    js = files['store.js'];
    jsName = 'store.js';
    jsNoteText = 'كود صفحة المحل (store.js)';
  }

  current = {
    code: compiled.code,
    store,
    page,
    pages,
    files,
    previewHtml,
    js,
    jsName,
    activeFile: current.activeFile || 'index.html',
    previewing: current.previewing !== false,
  };

  jsCodeEl.innerHTML = highlightJs(js || '// مفيش حركة في الملف ده.\n// ضيف: on click "اسم الزرار"');
  jsNote.textContent = jsNoteText;
  downloadJsBtn.textContent = `نزّل ${jsName}`;
  filePreview.removeAttribute('data-src');
  filePreview.removeAttribute('data-file');
  renderFiles();

  if (page) {
    runPage(previewHtml);
  } else {
    runProgram(compiled.code);
  }

  updateReplLink();

  const count = (elements) => elements.reduce((total, element) => total + 1 + count(element.children), 0);
  const what = pages.length > 1
    ? ` · ${pages.length} صفحات (${pages.map((item) => item.file).join('، ')})`
    : page ? ` · صفحة «${page.name}» (${count(page.elements)} عنصر)` : store ? ` · محل «${store.name}»` : '';
  setBadge('ok', 'تمام');
  statusEl.textContent = `الكمبايلر خلص — ${countWords(parsed.lineCount)}${what}`;
  viewerNote.textContent = page ? 'صفحة' : store ? 'صفحة محل' : 'برنامج';
  return true;
}

function checkOnly() {
  const parsed = parse(codeEl.value);
  if (parsed.errors.length) {
    showErrors(parsed.errors);
    setBadge('err', `${parsed.errors.length} خطأ`);
    statusEl.textContent = `الأمر ${parsed.errors[0].line}: ${parsed.errors[0].message}`;
    return;
  }
  clearErrors();
  setBadge('idle', 'جاهز');
  statusEl.textContent = 'الكود سليم — دوس Compile تشوف الناتج.';
}

/* ---------------- التنزيل والنسخ ---------------- */
function download(name, blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

downloadJsBtn.addEventListener('click', () => {
  if (!current.js) return;
  download(current.jsName, new Blob([current.js], { type: 'text/javascript;charset=utf-8' }));
});

downloadZipBtn.addEventListener('click', () => {
  if (!current.files) return;
  const entries = Object.entries(current.files).map(([name, data]) => ({ name, data }));
  const zip = makeZip(entries);
  const safeName = (current.store?.name || 'site').replace(/[\\/:*?"<>|]/g, '').trim() || 'site';
  download(`${safeName}.zip`, new Blob([zip], { type: 'application/zip' }));
});

copyJsBtn.addEventListener('click', async () => {
  if (!current.js) return;
  try {
    await navigator.clipboard.writeText(current.js);
    copyJsBtn.textContent = 'اتنسخ ✓';
    setTimeout(() => { copyJsBtn.textContent = 'انسخ'; }, 1500);
  } catch {
    copyJsBtn.textContent = 'مش قادر أنسخ';
    setTimeout(() => { copyJsBtn.textContent = 'انسخ'; }, 1800);
  }
});

previewToggle.addEventListener('click', () => {
  current.previewing = !current.previewing;
  filePreview.removeAttribute('data-src');
  renderFiles();
});

/* ---------------- التابات ---------------- */
function bindTabs() {
  const tabs = document.querySelectorAll('.tab');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((other) => other.classList.toggle('active', other === tab));
      document.querySelectorAll('.panel').forEach((panel) => {
        panel.hidden = panel.dataset.panel !== tab.dataset.tab;
      });
    });
  });

  const mobileTabs = document.querySelectorAll('.mobile-tabs button');
  mobileTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      mobileTabs.forEach((other) => other.classList.toggle('active', other === tab));
      document.querySelectorAll('.workspace .pane').forEach((pane) => {
        pane.classList.toggle('hidden-mobile', pane.dataset.pane !== tab.dataset.pane);
      });
    });
  });
}

/* ---------------- الأحداث ---------------- */
document.getElementById('compile').addEventListener('click', compile);
if (rerunBtn) {
  rerunBtn.addEventListener('click', () => {
    if (current.page) runPage(current.previewHtml);
    else if (current.code) runProgram(current.code);
  });
}
codeEl.addEventListener('input', () => {
  updateGutter();
  updateReplLink();
  clearTimeout(checkTimer);
  checkTimer = setTimeout(checkOnly, 320);
});
codeEl.addEventListener('scroll', () => { gutterEl.scrollTop = codeEl.scrollTop; });
codeEl.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    compile();
  }
  if (event.key === 'Tab') {
    event.preventDefault();
    const start = codeEl.selectionStart;
    codeEl.value = codeEl.value.slice(0, start) + '  ' + codeEl.value.slice(codeEl.selectionEnd);
    codeEl.selectionStart = codeEl.selectionEnd = start + 2;
  }
});

renderExamples();
renderGuide();
bindTabs();
const sharedCode = codeFromUrl(window.location.href);
codeEl.value = sharedCode || DEFAULT_EXAMPLE.code;
lastLoaded = codeEl.value;
if (sharedCode) {
  if (statusEl) statusEl.textContent = 'الكود وصل من لينك — اضغط Compile لو عايز تشغله تاني.';
  if (badgeEl) badgeEl.className = 'badge idle';
}
updateGutter();
compile();
