// Compiler end to end checks: CLI, generated JavaScript, generated shop site.
// Run with: node test/run-tests.mjs
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { RUNTIME } from '../src/runtime.mjs';
import { buildPageFile, buildPageFiles, buildSiteFiles, formatTotal } from '../src/pageview.mjs';
import { compile } from '../src/compiler.mjs';
import { parse, PAGE_ELEMENTS, STYLE_PROPS, PAGE_PROPS, INPUT_TYPES, STORE_KEYS, STATEMENT_WORDS, ELEMENT_PROPS, FLAG_PROPS } from '../src/parser.mjs';
import { GROUPS, ENTRIES } from '../src/spec.mjs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
// In the repo the site sits one level up; in the downloaded zip it ships inside the package.
const webDir = fs.existsSync(path.join(root, '..', 'web')) ? path.join(root, '..', 'web') : path.join(root, 'web');
const { encodeCode, decodeCode, codeFromUrl } = await import(pathToFileURL(path.join(webDir, 'assets', 'share.js')).href);
const cli = path.join(root, 'bin', 'star.mjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'satr-test-'));

let passed = 0;
let failed = 0;

function check(name, condition, detail = '') {
  if (condition) {
    passed++;
    console.log(`  ok   ${name}`);
  } else {
    failed++;
    console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ''}`);
  }
}

function satr(args, options = {}) {
  return spawnSync(process.execPath, [cli, ...args], {
    encoding: 'utf8',
    cwd: root,
    input: options.input,
    env: { ...process.env, NO_COLOR: '1' },
  });
}

console.log('\n1. satr check');
{
  const good = satr(['check', 'examples/shop.satr']);
  check('shop.satr passes', good.status === 0 && /store "فطير بابا"/.test(good.stdout), good.stdout + good.stderr);

  const badFile = path.join(tmp, 'broken.satr');
  fs.writeFileSync(badFile, 'store "Shop"\n  section "Drinks"\n    item "Cola" abc\n');
  const bad = satr(['check', badFile]);
  check('a bad price fails with a line number', bad.status === 1 && /broken\.satr:3/.test(bad.stderr) && /مش رقم/.test(bad.stderr), bad.stderr);
  check('the failing line is printed', bad.stderr.includes('item "Cola" abc'), bad.stderr);
  check('a hint is printed', /تلميح:/.test(bad.stderr), bad.stderr);
}

console.log('\n2. satr run');
{
  const calc = satr(['run', 'examples/calculator.satr']);
  const expected = 'add: 16\nsubtract: 8\nmultiply: 48\ndivide: 3\nremainder: 0';
  check('calculator prints five results', calc.status === 0 && calc.stdout.trim() === expected, calc.stdout);

  const fn = satr(['run', 'examples/functions.satr']);
  check('functions return values', fn.status === 0 && /Subtotal: 515/.test(fn.stdout) && /VAT 14%: 72/.test(fn.stdout) && /Total: 587/.test(fn.stdout), fn.stdout);

  const guess = satr(['run', 'examples/guess.satr'], { input: '1\n2\n3\n4\n5\n6\n7\n8\n9\n10\n' });
  check('guess game reads input and finishes', guess.status === 0 && /Correct! It was \d/.test(guess.stdout) && /Thanks for playing/.test(guess.stdout), guess.stdout);

  const runtimeFile = path.join(tmp, 'runtime.satr');
  fs.writeFileSync(runtimeFile, 'let a = 1\nprint b\n');
  const runtime = satr(['run', runtimeFile]);
  check('runtime errors keep the line number', runtime.status === 1 && /خطأ وقت التشغيل في الأمر 2/.test(runtime.stderr) && /«b» مش موجود/.test(runtime.stderr), runtime.stderr);
}

console.log('\n3. satr build -o');
{
  const outFile = path.join(tmp, 'calc.js');
  const build = satr(['build', 'examples/calculator.satr', '-o', outFile]);
  check('build writes the file', build.status === 0 && fs.existsSync(outFile), build.stderr);
  const code = fs.readFileSync(outFile, 'utf8');
  check('output is JavaScript with the runtime', code.includes('var __satr') && code.includes('__satr.print'));
  const run = spawnSync(process.execPath, [outFile], { encoding: 'utf8' });
  check('the built file runs with node', run.status === 0 && /add: 16/.test(run.stdout), run.stdout + run.stderr);
}

console.log('\n4. satr build --web (shop page)');
{
  const outDir = path.join(tmp, 'shop-site');
  const build = satr(['build', 'examples/shop.satr', '--web', outDir]);
  check('build --web succeeds', build.status === 0, build.stderr);
  const files = ['index.html', 'style.css', 'store.js'].map((name) => path.join(outDir, name));
  check('index.html, style.css and store.js exist', files.every((file) => fs.existsSync(file)), files.join(', '));

  const html = fs.readFileSync(files[0], 'utf8');
  check('page is Arabic RTL', html.includes('dir="rtl"') && html.includes('lang="ar"'));
  check('page has the shop name and address', html.includes('فطير بابا') && html.includes('ميدان هليوبوليس'));
  check('all six items are on the page', ['فطير مشلتت وسط', 'فطير مشلتت كبير', 'فطيرة بابا', 'فطيرة ماما', 'شاي', 'كولا'].every((item) => html.includes(item)));
  check('prices carry the currency', html.includes('175 EGP') && html.includes('300 EGP'));
  check('page loads the two files it was built with', html.includes('href="./style.css"') && html.includes('src="./store.js"'));

  // Run the generated store.js against a small DOM stub.
  const script = fs.readFileSync(files[2], 'utf8');
  let opened = null;
  const elements = new Map();
  const makeEl = (id) => {
    if (elements.has(id)) return elements.get(id);
    const node = {
      id, textContent: '', innerHTML: '', dataset: {}, handlers: {},
      classList: { add() {}, remove() {}, toggle() {} },
      addEventListener(event, fn) { this.handlers[event] = fn; },
    };
    elements.set(id, node);
    return node;
  };
  const buttons = [];
  for (let s = 0; s < 3; s++) {
    for (let i = 0; i < 2; i++) {
      buttons.push({
        dataset: { section: String(s), item: String(i) },
        handlers: {},
        addEventListener(event, fn) { this.handlers[event] = fn; },
        click() { this.handlers.click(); },
      });
    }
  }
  const sandbox = {
    document: { getElementById: makeEl, querySelectorAll: (selector) => (selector === '.item' ? buttons : []) },
    window: { open: (url) => { opened = url; } },
    console,
  };
  vm.createContext(sandbox);
  vm.runInContext(script, sandbox);

  buttons[0].click();
  buttons[0].click();
  buttons[2].click();
  check('cart adds up', makeEl('cart-total').textContent === '650 EGP', makeEl('cart-total').textContent);
  check('cart count reads in Arabic', makeEl('cart-count').textContent === '3 صنف في السلة', makeEl('cart-count').textContent);
  makeEl('order').handlers.click();
  const decoded = opened ? decodeURIComponent(opened) : '';
  check('order button opens wa.me to the shop', !!opened && opened.startsWith('https://wa.me/201034409133?text='), String(opened).slice(0, 60));
  check('order message is itemised', decoded.includes('2 × فطير مشلتت وسط = 350 EGP') && decoded.includes('الإجمالي: 650 EGP'), decoded);
}

console.log('\n5. Friendly compile errors from the CLI');
{
  const cases = [
    { name: 'unknown word', code: 'let a = 1\ncolour "red"\n', expect: /«colour» مش معروفة/ },
    { name: 'item outside a section', code: 'store "S"\n  item "Cola" 15\n', expect: /جوه قسم/ },
    { name: 'empty section', code: 'store "S"\n  section "Drinks"\n', expect: /فاضي/ },
    { name: 'bad indentation', code: 'store "S"\n  section "Drinks"\n     item "Cola" 15\n', expect: /المسافة البادئة/ },
  ];
  for (const item of cases) {
    const file = path.join(tmp, `${item.name.replace(/\s+/g, '-')}.satr`);
    fs.writeFileSync(file, item.code);
    const result = satr(['check', file]);
    check(`${item.name} is reported`, result.status === 1 && item.expect.test(result.stderr), result.stderr.split('\n')[0]);
  }
}


console.log('\n6. Page documents (one file -> index.html)');
{
  const source = fs.readFileSync(path.join(root, 'examples', 'page-shop.satr'), 'utf8');
  const parsed = parse(source);
  check('page document parses', parsed.errors.length === 0 && parsed.page && parsed.page.name === 'فطير بابا', JSON.stringify(parsed.errors[0] || {}));
  check('page styles read', parsed.page.styles.background === '#FFF8EF' && parsed.page.styles.font === 'Cairo');
  check('header has title, text and button', parsed.page.elements[0].type === 'header' && parsed.page.elements[0].children.map((c) => c.type).join(',') === 'title,text,button');
  check('items carry their prices', parsed.page.elements[1].children[0].price === 175);

  const html = buildPageFile(parsed.page, parsed.program, source);
  check('one self-contained file', html.startsWith('<!doctype html>') && html.includes('<style>') && html.includes('<script>'));
  check('page title and direction', html.includes('<title>فطير بابا</title>') && html.includes('dir="rtl"'));
  check('shop text rendered', html.includes('فطير مشلتت وسط') && html.includes('175') && html.includes('٤.٨'));
  check('elements carry data-satr labels', html.includes('data-satr="زيادة"') && html.includes('data-satr="العداد"'));
  check('whatsapp button wired', html.includes('data-wa="01034409133"'));
  check('inline styles became css', html.includes('font-size:40px') && html.includes('color:#5A2E1E'));
  check('behaviour compiled into the page', html.includes('__satr.onClick("زيادة"') && html.includes('__satr.setText("العداد"'));

  const outDir = path.join(tmp, 'page-site');
  const build = satr(['build', 'examples/page-shop.satr', '--web', outDir]);
  const built = fs.readdirSync(outDir);
  check('satr build --web writes a single index.html', build.status === 0 && built.length === 1 && built[0] === 'index.html', built.join(','));

  const landing = fs.readFileSync(path.join(root, 'examples', 'landing.satr'), 'utf8');
  const landingParsed = parse(landing);
  const landingHtml = buildPageFile(landingParsed.page, landingParsed.program, landing);
  check('second page builds too', landingParsed.errors.length === 0 && landingHtml.includes('محمد محمد') && landingHtml.includes('href="https://wa.me/201034409133"'));
}

console.log('\n6b. Forms, lists and saved data');
{
  const src = [
    'page "مصاريفي"',
    '  header',
    '    title "مصاريفي"',
    '  form "مصروف جديد"',
    '    input "اسم المصروف" name "name" required',
    '    input "المبلغ" name "amount" type "number" required',
    '    send "أضف المصروف"',
    '  section "آخر المصاريف"',
    '    list "expenses" empty "لسه مفيش" delete "امسح"',
    '    total "expenses" field "amount" text "الإجمالي"',
    'on send "أضف المصروف"',
    '  add to "expenses"',
  ].join('\n');
  const parsed = parse(src);
  check('form page parses with no errors', parsed.errors.length === 0, JSON.stringify(parsed.errors));
  const form = (parsed.page.elements.find((el) => el.type === 'form') || { children: [] });
  check('form keeps its two inputs', form.children.filter((c) => c.type === 'input').length === 2);
  check('input keeps its name', form.children[0].props.name === 'name');
  check('input required is a flag', form.children[0].props.required === true);
  check('input type is kept', form.children[1].props.type === 'number');
  const listEl = parsed.page.elements.find((el) => el.type === 'section').children.find((c) => c.type === 'list');
  check('list keeps empty and delete text', listEl.props.empty === 'لسه مفيش' && listEl.props.delete === 'امسح');
  const totalEl = parsed.page.elements.find((el) => el.type === 'section').children.find((c) => c.type === 'total');
  check('total keeps its field', totalEl.props.field === 'amount' && totalEl.props.text === 'الإجمالي');

  const html = buildPageFile(parsed.page, parsed.program, src);
  check('form renders a real form', html.includes('<form class="satr-form') && html.includes('data-send-label="أضف المصروف"'));
  check('required input is marked', html.includes('data-required="1"'));
  check('list renders with its storage key', html.includes('data-list="expenses"') && html.includes('data-delete="امسح"'));
  check('total renders with its field', html.includes('data-total="expenses"') && html.includes('data-total-field="amount"'));
  check('page runtime ships with the file', html.includes('__satrPage') && html.includes('localStorage'));
  check('a blocked storage falls back to memory instead of losing the list',
    html.includes('function readRaw') && html.includes('Object.prototype.hasOwnProperty.call(memory'));

  const js = compile(parsed.program, src, { name: 'm.satr' });
  check('on send becomes a submit handler', js.includes('__satr.onSend("أضف المصروف"'));
  check('add to becomes a row insert', js.includes('__satr.addRow("expenses")'));
  const keepForm = buildPageFile(parse('page "حاسبة"\n  form "الحساب" keep\n    input "أ" name "a" type "number" required\n    send "احسب"\n\n  title "النتيجة" size 20\n\non send "احسب"\n  set "النتيجة" text "الناتج: " + number (field "a")').page, parse('page "حاسبة"\n  form "الحساب" keep\n    input "أ" name "a" type "number" required\n    send "احسب"\n\n  title "النتيجة" size 20\n\non send "احسب"\n  set "النتيجة" text "الناتج: " + number (field "a")').program, 'x');
  check('form keep keeps the values in the fields', keepForm.includes('data-keep="1"') && keepForm.includes("getAttribute('data-keep')"));
  const plainForm = buildPageFile(parse('page "حاسبة"\n  form "الحساب"\n    input "أ" name "a" required\n    send "احسب"\n\non send "احسب"\n  print field "a"').page, parse('page "حاسبة"\n  form "الحساب"\n    input "أ" name "a" required\n    send "احسب"\n\non send "احسب"\n  print field "a"').program, 'x');
  check('a form without keep still clears itself', !plainForm.includes('data-keep="1"'));
  const withField = compile(parse('page "س"\n  form "ف"\n    input "الاسم" name "name"\n    send "ابعت"\n\non send "ابعت"\n  print field "name"\n').program, 'x', { name: 'x.satr' });
  check('field reads the submitted value', withField.includes('__satr.field("name")'));
}

console.log('\n6c. Form and list errors, in Arabic with a line');
{
  const cases = [
    { name: 'input outside a form', code: 'page "س"\n  input "الاسم" name "name"\n', expect: /«input» بيتكتب جوه form/ },
    { name: 'send outside a form', code: 'page "س"\n  send "ابعت"\n', expect: /«send» بيتكتب جوه form/ },
    { name: 'form with no send', code: 'page "س"\n  form "ف"\n    input "الاسم" name "name"\n', expect: /«form» محتاجة send/ },
    { name: 'form with no input', code: 'page "س"\n  form "ف"\n    send "ابعت"\n', expect: /«form» محتاجة input/ },
    { name: 'input with no name', code: 'page "س"\n  form "ف"\n    input "الاسم"\n    send "ابعت"\n', expect: /«input» محتاجة name/ },
    { name: 'unknown input type', code: 'page "س"\n  form "ف"\n    input "الاسم" name "name" type "colour"\n    send "ابعت"\n', expect: /النوع «colour» مش معروف/ },
    { name: 'on send with no matching button', code: 'page "س"\n  form "ف"\n    input "الاسم" name "name"\n    send "ابعت"\n\non send "ضيف"\n  add to "x"\n', expect: /مفيش زرار إرسال/ },
  ];
  for (const testCase of cases) {
    const out = parse(testCase.code);
    const hit = out.errors.find((error) => testCase.expect.test(error.message));
    check(testCase.name, Boolean(hit), out.errors.map((e) => e.message).join(' | '));
    check(`${testCase.name} — has a line number`, Boolean(hit && hit.line >= 1));
  }
}

console.log('\n6e. Arabic digits, list search, and silent page mistakes');
{
  const arNumbers = path.join(tmp, 'arabic-numbers.satr');
  fs.writeFileSync(arNumbers, 'print number("٤٢") + number("١٫٥")\nprint number("٢٥") * 2\nprint number("12") + 1\n');
  const out = satr(['run', arNumbers]);
  check('number() reads Arabic-Indic digits', out.status === 0 && out.stdout.trim() === '43.5\n50\n13', out.stdout + out.stderr);

  const searchSrc = [
    'page "دليل"',
    '  section "الناس"',
    '    list "contacts" search "name" placeholder "دوّر بالاسم" empty "لسه مفيش" delete "امسح"',
    '  form "ضيف"',
    '    input "الاسم" name "name"',
    '    input "التليفون" name "phone" type "number"',
    '    send "ضيف"',
    'on send "ضيف"',
    '  add to "contacts"',
  ].join('\n');
  const searchParsed = parse(searchSrc);
  check('list search parses', searchParsed.errors.length === 0, JSON.stringify(searchParsed.errors));
  const searchHtml = buildPageFile(searchParsed.page, searchParsed.program, searchSrc);
  check('list search renders a search box', searchHtml.includes('data-search="name"') && searchHtml.includes('class="satr-search"') && searchHtml.includes('دوّر بالاسم'));
  check('numeric field accepts typed digits', searchHtml.includes('data-numeric="1"') && searchHtml.includes('inputmode="decimal"'));
  check('the page normalises digits at submit', searchHtml.includes('normalizeDigits'));

  const mistakes = [
    { name: 'a send button with no handler and no link', code: 'page "س"\n  form "ف"\n    input "الاسم" name "name"\n    send "ابعت"\n', expect: /مش موصّل بأي حاجة/ },
    { name: 'two elements share a name used in code', code: 'page "س"\n  section "عداد"\n    title "عداد"\n    button "زوّد"\n\non click "زوّد"\n  set "عداد" text "1"\n', expect: /عناصر في الصفحة اسمهم/ },
    { name: 'field used outside on send', code: 'page "س"\n  title "س"\n\nprint field "name"\n', expect: /جوه on send بس/ },
  ];
  for (const testCase of mistakes) {
    const parsedMistake = parse(testCase.code);
    const hit = parsedMistake.errors.find((error) => testCase.expect.test(error.message));
    check(testCase.name, Boolean(hit), parsedMistake.errors.map((e) => e.message).join(' | '));
    check(`${testCase.name} — has a line number`, Boolean(hit && hit.line >= 1));
  }

  const fine = parse('page "س"\n  form "ف"\n    input "الاسم" name "name"\n    send "ابعت" to "https://wa.me/201000000000"\n');
  check('a send with to is not flagged', fine.errors.length === 0, JSON.stringify(fine.errors));
}

console.log('\n6g. Select, show/hide, edit, output, totals and number checks');
{
  const src = [
    'page "حجز"',
    '  header',
    '    title "احجز"',
    '  form "الحجز"',
    '    input "اسمك" name "name" required',
    '    select "الخدمة" name "service" required placeholder "اختار الخدمة"',
    '      option "قص شعر"',
    '      option "تنظيف" value "clean"',
    '    send "احجز"',
    '  section "الحجوزات"',
    '    list "bookings" edit "عدّل" delete "امسح" confirm "متأكد؟"',
    '    total "bookings" field "amount" text "الإجمالي" format "arabic thousands"',
    '    text "التنظيف بياخد وقت أطول"',
    '    output',
    '',
    'hide "التنظيف بياخد وقت أطول"',
    '',
    'on send "احجز"',
    '  add to "bookings"',
    '  show "التنظيف بياخد وقت أطول" if field "service" == "clean"',
    '  print "تم الحجز"',
  ].join('\n');
  const parsed = parse(src);
  check('select page parses', parsed.errors.length === 0, JSON.stringify(parsed.errors.slice(0, 2)));
  const form = parsed.page.elements.find((el) => el.type === 'form');
  const select = form.children.find((el) => el.type === 'select');
  check('select keeps its name and options', select.props.name === 'service' && select.children.length === 2 && select.children[1].props.value === 'clean');
  check('select is required when asked', select.props.required === true);

  const html = buildPageFile(parsed.page, parsed.program, src);
  check('select renders a real dropdown', html.includes('<select class="satr-select"') && html.includes('data-field="service"') && html.includes('data-required="1"') && html.includes('data-select="1"'));
  check('an empty required select asks the user to choose', html.includes("اختار ' + what"));
  check('select renders a placeholder option', html.includes('<option value="">اختار الخدمة</option>'));
  check('option values are used when given', html.includes('<option value="clean">تنظيف</option>') && html.includes('<option value="قص شعر">قص شعر</option>'));
  check('list renders edit and confirm', html.includes('data-edit="عدّل"') && html.includes('data-confirm="متأكد؟"'));
  check('total renders its format', html.includes('data-format="arabic thousands"'));
  check('output renders an output box', html.includes('data-output'));
  check('page runtime can hide and print', html.includes('setVisible: function') && html.includes('printLine: printLine'));

  const inlineScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((match) => match[1]);
  const broken = inlineScripts.filter((code) => {
    try { new vm.Script(code); return false; } catch (error) { return true; }
  });
  check('every inline script in the page parses', inlineScripts.length > 0 && broken.length === 0, broken.length ? broken[0].slice(0, 120) : '');

  const js = compile(parsed.program, src, { name: 'x.satr' });
  check('hide becomes setVisible false', js.includes('__satr.setVisible("التنظيف بياخد وقت أطول", false)'));
  check('show if becomes a condition', /__satr\.setVisible\("التنظيف بياخد وقت أطول", __satr\.truthy\(/.test(js));
  check('print still compiles for pages', js.includes('__satr.print('));

  check('total formatting: thousands', formatTotal(1250.5, 'thousands') === '1,250.5', formatTotal(1250.5, 'thousands'));
  check('total formatting: arabic', formatTotal(70, 'arabic') === '٧٠', formatTotal(70, 'arabic'));
  check('total formatting: arabic thousands', formatTotal(1250.5, 'arabic thousands') === '١٬٢٥٠٫٥', formatTotal(1250.5, 'arabic thousands'));
  check('total formatting: plain', formatTotal(1250, 'plain') === '1250', formatTotal(1250, 'plain'));

  const mistakes = [
    { name: 'select outside a form', code: 'page "س"\n  select "الخدمة" name "service"\n    option "أ"\n', expect: /«select» بيتكتب جوه form/ },
    { name: 'select without a name', code: 'page "س"\n  form "ف"\n    select "الخدمة"\n      option "أ"\n    send "ابعت"\n', expect: /«select» محتاجة name/ },
    { name: 'select with no options', code: 'page "س"\n  form "ف"\n    select "الخدمة" name "service"\n    send "ابعت"\n', expect: /محتاجة option/ },
    { name: 'option outside a select', code: 'page "س"\n  form "ف"\n    input "الاسم" name "name"\n    option "أ"\n    send "ابعت"\n', expect: /مش بيتكتب جوه form/ },
    { name: 'show for a label that is not there', code: 'page "س"\n  title "س"\n\nshow "مش موجود"\n', expect: /مفيش عنصر في الصفحة اسمه/ },
    { name: 'unknown total format', code: 'page "س"\n  list "l"\n  total "l" field "x" format "money"\n', expect: /التنسيق «money» مش معروف/ },
    { name: 'show outside a page', code: 'print 1\nshow "x"\n', expect: /جوه صفحة بس/ },
  ];
  for (const testCase of mistakes) {
    const out = parse(testCase.code);
    const hit = out.errors.find((error) => testCase.expect.test(error.message));
    check(testCase.name, Boolean(hit), out.errors.map((e) => e.message).join(' | '));
  }

  const badNumber = path.join(tmp, 'bad-number.satr');
  fs.writeFileSync(badNumber, 'print number("12.5.3")\n');
  const runBad = satr(['run', badNumber]);
  check('number() rejects 12.5.3', runBad.status === 1 && /12\.5\.3/.test(runBad.stderr), runBad.stdout + runBad.stderr);
  check('number() rejects it in Arabic', /مش عارف أحوّل/.test(runBad.stderr), runBad.stderr);

  const goodNumber = path.join(tmp, 'good-number.satr');
  fs.writeFileSync(goodNumber, 'print number("١٢٫٥") + 1\n');
  const runGood = satr(['run', goodNumber]);
  check('number() still takes Arabic decimals', runGood.status === 0 && runGood.stdout.trim() === '13.5', runGood.stdout + runGood.stderr);
}

console.log('\n6h. Print inside a page, with and without an output box');
{
  const pageSrc = 'page "ط"\n  header\n    title "ط"\n    output\n  button "اطبع"\n\non click "اطبع"\n  print "أمر"\n';
  const parsedPage = parse(pageSrc);
  const html = buildPageFile(parsedPage.page, parsedPage.program, pageSrc);
  const runtime = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1];

  function makeSandbox(withOutput) {
    const appended = [];
    const outputEl = { textContent: '', scrollTop: 0, scrollHeight: 0 };
    const sandbox = {
      console,
      Math, JSON, String, Number, Array, Object, isNaN, isFinite, Date,
      localStorage: { getItem: () => null, setItem: () => {} },
      navigator: {},
      location: { protocol: 'https:', hostname: 'example.com' },
      document: {
        querySelectorAll(selector) { return []; },
        querySelector(selector) { return selector === '[data-output]' && withOutput ? outputEl : null; },
        addEventListener() {},
        createElement() { return { className: '', textContent: '', appendChild() {}, scrollTop: 0, scrollHeight: 0 }; },
        body: { appendChild(el) { appended.push(el); } },
      },
      setTimeout: () => 0,
    };
    sandbox.window = sandbox;
    vm.createContext(sandbox);
    vm.runInContext(runtime, sandbox);
    return { sandbox, outputEl, appended };
  }

  const withBox = makeSandbox(true);
  withBox.sandbox.__satrPage.printLine('أول أمر');
  withBox.sandbox.__satrPage.printLine('تاني أمر');
  check('print fills the output element', withBox.outputEl.textContent === 'أول أمر\nتاني أمر', JSON.stringify(withBox.outputEl.textContent));
  check('print does not add a strip when an output box exists', withBox.appended.length === 0);

  const noBox = makeSandbox(false);
  noBox.sandbox.__satrPage.printLine('أمر');
  check('print falls back to a strip when the page has no output box', noBox.appended.length === 1 && noBox.appended[0].className === 'satr-console');

  const totals = makeSandbox(true);
  check('the page formatter is available at runtime', totals.sandbox.__satrPage.pretty(1250.5, 'arabic thousands') === '١٬٢٥٠٫٥', totals.sandbox.__satrPage.pretty(1250.5, 'arabic thousands'));
}

console.log('\n6i. The docs page, built from the language definition');
{
  const ids = new Set();
  let duplicate = '';
  let missing = '';
  for (const entry of ENTRIES) {
    if (ids.has(entry.id)) duplicate = entry.id;
    ids.add(entry.id);
    if (!entry.name || !entry.syntax || !entry.what || !entry.example) missing = entry.id;
    if (!GROUPS.some((group) => group.id === entry.group)) missing = `${entry.id} (group)`;
  }
  check('every docs entry has a unique id and a full body', !duplicate && !missing, duplicate || missing);
  check('there are enough entries to be a reference', ENTRIES.length >= 60, String(ENTRIES.length));

  const badExamples = [];
  for (const entry of ENTRIES) {
    const parsedExample = parse(entry.example);
    if (parsedExample.errors.length) { badExamples.push(`${entry.id}: ${parsedExample.errors[0].message}`); continue; }
    try {
      if (parsedExample.page) {
        const built = buildPageFile(parsedExample.page, parsedExample.program, entry.example);
        if (!built.includes('<!doctype html>')) badExamples.push(`${entry.id}: page did not build`);
      } else {
        compile(parsedExample.program, entry.example, { name: `${entry.id}.satr` });
      }
    } catch (error) {
      badExamples.push(`${entry.id}: ${error.message}`);
    }
  }
  check('every documented example compiles', badExamples.length === 0, badExamples.slice(0, 3).join(' | '));

  const documented = new Set();
  for (const entry of ENTRIES) {
    documented.add(entry.name);
    (entry.covers || []).forEach((word) => documented.add(word));
  }
  const surface = [
    ...PAGE_ELEMENTS, ...STYLE_PROPS, ...PAGE_PROPS, ...INPUT_TYPES, ...STORE_KEYS, ...STATEMENT_WORDS,
    ...Object.values(ELEMENT_PROPS).flat(), ...Object.values(FLAG_PROPS).flat(),
  ];
  const undocumented = [...new Set(surface)].filter((word) => !documented.has(word));
  check('the docs cover every keyword, element and property the parser accepts', undocumented.length === 0, undocumented.join(', '));

  const docsFile = path.join(webDir, 'docs', 'index.html');
  check('the docs page is built', fs.existsSync(docsFile));
  const docsHtml = fs.readFileSync(docsFile, 'utf8');
  const missingEntries = ENTRIES.filter((entry) => !docsHtml.includes(`id="${entry.id}"`));
  check('every entry is on the page', missingEntries.length === 0, missingEntries.map((entry) => entry.id).join(', '));
  check('every entry has a try-it link', (docsHtml.match(/class="try"/g) || []).length === ENTRIES.length, String((docsHtml.match(/class="try"/g) || []).length));
  check('the docs page is Arabic and right to left', docsHtml.includes('dir="rtl"') && docsHtml.includes('lang="ar"') && docsHtml.includes('الوثائق الرسمية'));
  check('the docs page has a search box and a side index', docsHtml.includes('id="search"') && docsHtml.includes('data-nav='));

  const sampleEntry = ENTRIES.find((entry) => entry.id === 'list');
  const sampleToken = sampleEntry ? encodeCode(sampleEntry.example) : '';
  check('a try-it link carries the example in the URL', docsHtml.includes(`?code=${sampleToken}`) && codeFromUrl(`https://satr-lang.surge.sh/?code=${sampleToken}`) === sampleEntry.example);
  check('share round-trips Arabic and newlines', decodeCode(encodeCode('page "Star"\n  title "مرحبا" size 30')) === 'page "Star"\n  title "مرحبا" size 30');
  check('an empty url means no shared code', codeFromUrl('https://satr-lang.surge.sh/') === '');

  const playground = fs.readFileSync(path.join(webDir, 'index.html'), 'utf8');
  check('the playground header links to the docs', playground.includes('href="./docs/"'));
}

console.log('\n6f. The playground page can load its own modules');
{
  const assetsDir = path.join(webDir, 'assets');
  const problems = [];
  for (const file of fs.readdirSync(assetsDir).filter((name) => name.endsWith('.js'))) {
    const text = fs.readFileSync(path.join(assetsDir, file), 'utf8');
    for (const match of text.matchAll(/import\s*\{([^}]+)\}\s*from\s*'\.\/([\w.-]+\.js)'/g)) {
      const names = match[1].split(',').map((name) => name.trim().split(/\s+as\s+/)[0]).filter(Boolean);
      const target = path.join(assetsDir, match[2]);
      if (!fs.existsSync(target)) { problems.push(`${file}: missing ${match[2]}`); continue; }
      const targetText = fs.readFileSync(target, 'utf8');
      for (const name of names) {
        const exported = new RegExp(`export\\s+(const|let|var|function|class)\\s+${name}\\b`).test(targetText)
          || new RegExp(`export\\s*\\{[^}]*\\b${name}\\b`).test(targetText);
        if (!exported) problems.push(`${file}: ${match[2]} does not export ${name}`);
      }
    }
  }
  check('every named import in the playground resolves', problems.length === 0, problems.join(' | '));

  const examples = fs.readFileSync(path.join(assetsDir, 'examples.js'), 'utf8');
  check('the playground has a default example', /export const DEFAULT_EXAMPLE/.test(examples) && /export const EXAMPLES/.test(examples));
  const app = fs.readFileSync(path.join(assetsDir, 'app.js'), 'utf8');
  check('the page compiles on load with the default example', /DEFAULT_EXAMPLE\.code/.test(app));
}

console.log('\n6j. The online terminal (REPL)');
{
  const { prepareLine, compileSession, pagePreview, newOutput, sessionSource, isBlockOpener } = await import(pathToFileURL(path.join(webDir, 'assets', 'repl-core.js')).href);

  const first = prepareLine([], 'let price = 175');
  check('a plain statement is added to the session', first.ok && first.mode === 'statement' && first.lines.length === 1);

  const second = prepareLine(['let price = 175'], 'price * 2');
  check('a bare expression is turned into a print', second.ok && second.mode === 'expression' && second.lines[1] === 'print price * 2', JSON.stringify(second.lines));

  const broken = prepareLine([], 'prnt "hi"');
  check('a typo stays an error with a line', !broken.ok && broken.errors.length > 0 && broken.errors[0].line === 1);

  const session = compileSession(['let price = 175', 'let qty = 2', 'print price * qty']);
  check('a whole session compiles', session.ok);
  if (session.ok) {
    const seen = [];
    const sandbox = { console: { log: (line) => seen.push(String(line)), error: (line) => seen.push(String(line)) }, Math, JSON, String, Number, Array, Object, isNaN, isFinite, parseInt, parseFloat, Date };
    sandbox.window = undefined;
    vm.createContext(sandbox);
    vm.runInContext(session.code, sandbox);
    check('the session keeps its variables between lines', seen.join('|') === '350', seen.join('|'));
  }

  check('a block head is recognised as one',
    isBlockOpener([], 'repeat 3') && isBlockOpener([], 'page "صفحة"') && isBlockOpener([], 'on click "زرار"') && !isBlockOpener([], 'prnt "x"'));
  const pageBlock = compileSession(['page "تيرمنال"', '  title "مرحبا" size 30']);
  check('a page block typed over several lines compiles', pageBlock.ok);
  const block = compileSession(['repeat 3', '  print "أمر"']);
  check('a block typed over several lines compiles', block.ok);
  if (block.ok) {
    const seen = [];
    const sandbox = { console: { log: (line) => seen.push(String(line)), error: (line) => seen.push(String(line)) }, Math, JSON, String, Number, Array, Object, isNaN, isFinite, parseInt, parseFloat, Date };
    vm.createContext(sandbox);
    vm.runInContext(block.code, sandbox);
    check('the block runs its body three times', seen.join('|') === 'أمر|أمر|أمر', seen.join('|'));
  }

  const failing = compileSession(['let x = ']);
  check('a broken line reports its line number', !failing.ok && failing.errors[0].line === 1);

  const pageSession = compileSession(['page "تيرمنال"', '  title "مرحبا" size 30']);
  const preview = pageSession.ok ? pagePreview(pageSession.parsed, sessionSource(pageSession.lines || ['page "تيرمنال"', '  title "مرحبا" size 30'])) : null;
  check('a page session gives a preview document', typeof preview === 'string' && preview.includes('<!doctype html>') && preview.includes('مرحبا'));

  check('only the new output is shown', JSON.stringify(newOutput(['a', 'b'], ['a', 'b', 'c'])) === '["c"]');
  check('the first run shows everything', JSON.stringify(newOutput([], ['a'])) === '["a"]');

  const replHtmlPath = path.join(webDir, 'repl', 'index.html');
  check('the terminal page is built', fs.existsSync(replHtmlPath));
  const replHtml = fs.readFileSync(replHtmlPath, 'utf8');
  check('the terminal has an input, a run button and a scrollback',
    replHtml.includes('id="line"') && replHtml.includes('id="run-form"') && replHtml.includes('id="scroll"') && replHtml.includes('id="examples"'));
  check('the terminal is Arabic and right to left', replHtml.includes('dir="rtl"') && replHtml.includes('lang="ar"'));
  check('the terminal says nothing needs installing', /من غير تثبيت/.test(replHtml));

  const replJs = fs.readFileSync(path.join(webDir, 'repl', 'repl.js'), 'utf8');
  check('the terminal loads shared code from the URL', replJs.includes('codeFromUrl'));
  check('the terminal keeps a history you can walk', replJs.includes('ArrowUp') && replJs.includes('history'));
  check('the terminal runs the session in a sandboxed frame', replJs.includes('sandbox') && replJs.includes('srcdoc'));

  const replProblems = [];
  for (const match of replJs.matchAll(/import\s*\{([^}]+)\}\s*from\s*'\.\.\/assets\/([\w.-]+\.js)'/g)) {
    const names = match[1].split(',').map((name) => name.trim().split(/\s+as\s+/)[0]).filter(Boolean);
    const target = path.join(webDir, 'assets', match[2]);
    if (!fs.existsSync(target)) { replProblems.push(`missing ${match[2]}`); continue; }
    const targetText = fs.readFileSync(target, 'utf8');
    for (const name of names) {
      const exported = new RegExp(`export\\s+(const|let|var|function|class)\\s+${name}\\b`).test(targetText)
        || new RegExp(`export\\s*\\{[^}]*\\b${name}\\b`).test(targetText);
      if (!exported) replProblems.push(`${match[2]} does not export ${name}`);
    }
  }
  check('every import in the terminal resolves', replProblems.length === 0, replProblems.join(' | '));

  const playgroundHtml = fs.readFileSync(path.join(webDir, 'index.html'), 'utf8');
  check('the playground links to the terminal', playgroundHtml.includes('href="./repl/"') && playgroundHtml.includes('id="open-repl"'));
  const playgroundJs = fs.readFileSync(path.join(webDir, 'assets', 'app.js'), 'utf8');
  check('the playground can hand its code to the terminal', /encodeCode\(codeEl\.value\)/.test(playgroundJs) && playgroundJs.includes("'./repl/?code='"));
  check('the console panel can run the program again', playgroundHtml.includes('id="rerun"'));
}

console.log('\n6k. The site says Star only');
{
  const pages = ['index.html', 'cli.html', 'repl/index.html', 'docs/index.html'];
  const bad = [];
  for (const page of pages) {
    const file = path.join(webDir, page);
    const html = fs.readFileSync(file, 'utf8');
    if (html.includes('Star · سطر') || html.includes('Star (سطر)') || html.includes('لغة سطر') || html.includes('تيرمنال سطر')) bad.push(page);
    if (!html.includes('<div class="logo">★</div>')) bad.push(`${page} (logo)`);
  }
  check('no page keeps the Arabic name next to Star', bad.length === 0, bad.join(', '));

  const docsSource = fs.readFileSync(path.join(root, 'src', 'spec.mjs'), 'utf8');
  check('the language definition has no brand «سطر»', !docsSource.includes('Star · سطر') && !docsSource.includes('(سطر)'));

  const oldUrls = ['docs/index.html', 'repl/index.html', 'masarify/index.html', 'cli.html', 'demo/index.html', 'page-demo/index.html'];
  const missing = oldUrls.filter((url) => !fs.existsSync(path.join(webDir, url)));
  check('the old links still have their pages', missing.length === 0, missing.join(', '));
}

console.log('\n6l. Multi-page programs, a shared cart, and query strings');
{
  const site = [
    'page "الرئيسية"',
    '  title "المحل" size 30',
    '  link "products.html" text "المنتجات"',
    'page "المنتجات" file "products.html"',
    '  title "المنتجات" size 30',
    '  button "أضف"',
    'page "السلة" file "cart.html"',
    '  list "cart" empty "فاضية" delete "امسح"',
    '  total "cart" field "price" times "qty" text "الإجمالي"',
    'on click "أضف"',
    '  add to "cart" name "قهوة" price 120 qty 2 line 240',
    '  go "cart.html"',
  ].join('\n');

  const parsedSite = parse(site);
  check('a file can describe several pages', parsedSite.errors.length === 0, JSON.stringify(parsedSite.errors));
  check('the first page is index.html and the rest keep their file names',
    parsedSite.pages.length === 3 && parsedSite.pages[0].file === 'index.html'
    && parsedSite.pages[1].file === 'products.html' && parsedSite.pages[2].file === 'cart.html');

  const files = buildSiteFiles(parsedSite.pages, parsedSite.program, site);
  check('every page becomes its own html file', ['index.html', 'products.html', 'cart.html'].every((name) => typeof files[name] === 'string'));
  check('a page links to another page', files['index.html'].includes('href="products.html"'));
  check('the shared cart script is on the cart page', files['cart.html'].includes("data-list=\"cart\"") && files['cart.html'].includes('data-total-times="qty"'));
  check('add to carries the values you give it', files['cart.html'].includes('__satr.addRow("cart", {"name": "قهوة", "price": 120, "qty": 2, "line": 240})'), (files['cart.html'].match(/addRow\([^)]*\)/) || [''])[0]);

  const noFile = parse('page "أ"\n  title "أ" size 20\npage "ب"\n  title "ب" size 20\n');
  check('a second page without a file name is an Arabic error',
    noFile.errors.length === 1 && /محتاجة اسم ملف/.test(noFile.errors[0].message), JSON.stringify(noFile.errors));

  const sameName = parse('page "أ"\n  title "أ" size 20\n  button "اضغط"\npage "ب" file "b.html"\n  button "اضغط"\n');
  check('the same button name on two pages is allowed', sameName.errors.length === 0, JSON.stringify(sameName.errors));

  const twice = parse('page "أ"\n  button "اضغط"\n  button "اضغط"\n\non click "اضغط"\n  go "index.html"\n');
  check('two buttons with the same name on one page is still an error',
    twice.errors.length === 1 && /2 عناصر/.test(twice.errors[0].message), JSON.stringify(twice.errors));

  const queryPage = parse('page "منتج"\n  title "قهوة" size 24\n\nshow "قهوة" if query "p" == "coffee"\n');
  check('query reads a value from the link', queryPage.errors.length === 0 && compile(queryPage.program, 'x').includes('__satr.query("p")'));

  const cleared = compile(parse('page "سلة"\n  list "cart"\n\non click "امسح"\n  clear "cart"').program, 'x');
  check('clear empties a list', cleared.includes('__satr.clearList("cart")'));

  const shopApp = path.join(root, 'examples', 'shop-app.satr');
  check('the shop app example exists', fs.existsSync(shopApp));
  const shopSource = fs.readFileSync(shopApp, 'utf8');
  const shopParsed = parse(shopSource);
  check('the shop app parses clean', shopParsed.errors.length === 0, JSON.stringify(shopParsed.errors.slice(0, 2)));
  check('the shop app has five pages', shopParsed.pages.length === 5, String(shopParsed.pages.length));
  const shopFiles = buildSiteFiles(shopParsed.pages, shopParsed.program, shopSource);
  check('the shop app builds every page',
    ['index.html', 'products.html', 'product.html', 'cart.html', 'checkout.html'].every((name) => typeof shopFiles[name] === 'string'));
  check('the cart page shows a running total of price times quantity',
    shopFiles['cart.html'].includes('data-total-times="qty"'));
  check('the checkout page saves the order and clears the cart',
    shopFiles['checkout.html'].includes('__satr.addRow("orders"') && shopFiles['checkout.html'].includes('__satr.clearList("cart")'));
  check('the detail page picks the product from the link', shopFiles['product.html'].includes('__satr.query("p")'));
  check('prices print in Arabic digits', shopFiles['products.html'].includes('\u0661\u0662\u0660'), 'price not formatted');

  const bookSource = fs.readFileSync(path.join(root, 'tools', 'build-book.mjs'), 'utf8');
  const miniMatch = bookSource.match(/const miniShop = `([\s\S]*?)`;/);
  check('the guide book has its own multi-page example', Boolean(miniMatch));
  const mini = miniMatch ? parse(miniMatch[1]) : { errors: [{ message: 'missing' }], pages: [] };
  check('the book example parses clean', mini.errors.length === 0, JSON.stringify(mini.errors.slice(0, 2)));
  check('the book example builds three pages', mini.pages.length === 3, String(mini.pages.length));
  check('the book chapter takes the six multi-page entries from the spec',
    ['page', 'list', 'add-to', 'clear', 'query', 'total'].every((id) => bookSource.includes(`'${id}'`)));
}

console.log('\n6d. Installable pages (manifest + service worker + icons)');
{
  const src = [
    'page "مصاريفي"',
    '  install "مصاريفي" background "#1F3D2B"',
    '  background "#F6F2EA"',
    '  header',
    '    title "مصاريفي"',
  ].join('\n');
  const parsed = parse(src);
  check('install parses', parsed.errors.length === 0 && parsed.page.install && parsed.page.install.name === 'مصاريفي', JSON.stringify(parsed.errors));
  check('install keeps the icon colour', parsed.page.install.color === '#1F3D2B');

  const files = buildPageFiles(parsed.page, parsed.program, src);
  const names = Object.keys(files);
  check('install emits five files', names.length === 5 && names.includes('manifest.webmanifest') && names.includes('sw.js') && names.includes('icon-192.png') && names.includes('icon-512.png'), names.join(','));
  const manifest = JSON.parse(files['manifest.webmanifest']);
  check('manifest opens full screen', manifest.display === 'standalone');
  check('manifest is Arabic and right to left', manifest.dir === 'rtl' && manifest.lang === 'ar');
  check('manifest lists both icons', manifest.icons.length === 2 && manifest.icons[0].sizes === '192x192' && manifest.icons[1].sizes === '512x512');
  check('manifest uses the app name', manifest.name === 'مصاريفي' && manifest.short_name === 'مصاريفي');
  const sw = files['sw.js'] || '';
  check('service worker goes to the network for the page itself', sw.includes("request.mode === 'navigate'") && sw.includes('network first'), sw.slice(0, 200));
  check('service worker caches the shell', files['sw.js'].includes("'./index.html'") && files['sw.js'].includes('caches.open'));
  const png = files['icon-192.png'];
  const signature = Array.from(png.slice(0, 8)).join(',');
  check('icon is a real PNG', signature === '137,80,78,71,13,10,26,10', signature);
  check('icon-512 is bigger than icon-192', files['icon-512.png'].length > png.length);
  const html = files['index.html'];
  check('page links the manifest', html.includes('rel="manifest" href="./manifest.webmanifest"'));
  check('page shows an install banner', html.includes('satr-install') && html.includes('beforeinstallprompt'));
  check('page registers the service worker', html.includes("register('./sw.js')"));
  check('page keeps the standalone hint for iOS', html.includes('إضافة إلى الشاشة الرئيسية'));

  const plain = buildPageFiles(parse('page "س"\n  title "أ"\n').page, [], 'x');
  check('pages without install stay single-file', Object.keys(plain).length === 1);

  const bad = parse('page "س"\n  install\n');
  check('install without a name is an Arabic error', bad.errors.some((error) => /«install» محتاجة اسم التطبيق/.test(error.message)));
  const badProp = parse('page "س"\n  install "س" colour "#fff"\n');
  check('install with a bad property is an Arabic error', badProp.errors.some((error) => /«install» بياخد background بس/.test(error.message)));
}

console.log('\n7. Page errors, in Arabic with a line');
{
  const cases = [
    { name: 'unknown element', code: 'page "س"\n  box "مرحبا"\n', expect: /«box» مش عنصر/ },
    { name: 'unknown style property', code: 'page "س"\n  title "أ" foo 1\n', expect: /الخاصية «foo» مش معروفة/ },
    { name: 'bad colour', code: 'page "س"\n  title "أ" color "bluee"\n', expect: /اللون «bluee» مش صح/ },
    { name: 'element outside the page', code: 'title "أ"\n', expect: /«title» بيتكتب جوه page/ },
    { name: 'set to a missing element', code: 'page "س"\n  title "أ"\n\nset "ب" text 1\n', expect: /مفيش عنصر في الصفحة اسمه «ب»/ },
    { name: 'on click to a missing element', code: 'page "س"\n  title "أ"\n\non click "ب"\n  set "أ" text 1\n', expect: /مفيش عنصر في الصفحة اسمه «ب»/ },
    { name: 'item without a price', code: 'page "س"\n  section "ق"\n    item "صنف"\n', expect: /من غير سعر/ },
  ];
  for (const item of cases) {
    const file = path.join(tmp, `page-${item.name.replace(/\s+/g, '-')}.satr`);
    fs.writeFileSync(file, item.code);
    const result = satr(['check', file]);
    check(`${item.name} is reported`, result.status === 1 && item.expect.test(result.stderr), result.stderr.split('\n')[0]);
  }
}

console.log('\n8. Page behaviour runtime');
{
  const element = {
    textContent: 'العداد',
    attrs: { 'data-satr': 'زيادة' },
    handlers: [],
    getAttribute(name) { return this.attrs[name] ?? null; },
    addEventListener(event, fn) { this.handlers.push(fn); },
  };
  const counter = {
    textContent: 'العداد',
    attrs: { 'data-satr': 'العداد' },
    getAttribute(name) { return this.attrs[name] ?? null; },
    addEventListener() {},
  };
  const sandbox = {
    document: { querySelectorAll: () => [element, counter] },
    window: {},
    console,
    Math, JSON, String, Number, Array, Object, isNaN, isFinite,
  };
  vm.createContext(sandbox);
  vm.runInContext(RUNTIME, sandbox);
  vm.runInContext('__satr.onClick("زيادة", function () { __satr.setText("العداد", 7); })', sandbox);
  check('on click binds to the labelled element', element.handlers.length === 1);
  element.handlers[0]();
  check('set text updates the element', String(counter.textContent) === '7', String(counter.textContent));
}


console.log('\n9. Page behaviour end to end (compiled page, stubbed DOM)');
{
  const source = fs.readFileSync(path.join(root, 'examples', 'page-shop.satr'), 'utf8');
  const parsed = parse(source);
  const code = compile(parsed.program, source, { name: 'page-shop.satr' });

  const makeElement = (label) => ({
    textContent: label,
    attrs: { 'data-satr': label },
    handlers: [],
    getAttribute(name) { return this.attrs[name] ?? null; },
    addEventListener(event, fn) { this.handlers.push(fn); },
  });
  const button = makeElement('زيادة');
  const counter = makeElement('العداد');
  const sandbox = {
    document: { querySelectorAll: () => [button, counter] },
    window: {},
    console,
    Math, JSON, String, Number, Array, Object, isNaN, isFinite,
  };
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);

  check('the click handler is bound', button.handlers.length === 1);
  button.handlers[0]();
  check('first click shows 1', String(counter.textContent) === '1', String(counter.textContent));
  button.handlers[0]();
  button.handlers[0]();
  check('third click shows 3', String(counter.textContent) === '3', String(counter.textContent));
  check('the handler assigns the outer counter', code.includes('n = __satr.add(n, 1)'), 'handler redeclares n');
}

console.log(`\n${passed} passed, ${failed} failed\n`);
fs.rmSync(tmp, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
