// Star command line.
// star run file.satr            compile and execute
// star build file.satr -o out.js  write JavaScript
// star build shop.satr --web out/ build a shop site (index.html + style.css + store.js)
// star check file.satr          parse and report errors only

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { parse } from './parser.mjs';
import { compile, compileSource, VERSION } from './compiler.mjs';
import { buildStoreFiles, renderStorePage } from './storeview.mjs';
import { buildPageFile, buildPageFiles, buildSiteFiles } from './pageview.mjs';

const COLOR = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code) => (text) => (COLOR ? `\u001b[${code}m${text}\u001b[0m` : text);
const red = paint('31');
const green = paint('32');
const yellow = paint('33');
const dim = paint('2');
const bold = paint('1');

const countWords = (n) => (n === 1 ? 'أمر واحد' : n === 2 ? 'أمرين' : n >= 3 && n <= 10 ? `${n} أوامر` : `${n} أمر`);
const countItems = (n) => (n === 1 ? 'عنصر واحد' : n === 2 ? 'عنصرين' : n >= 3 && n <= 10 ? `${n} عناصر` : `${n} عنصر`);

const USAGE = `star ${VERSION} — Star — a small language you can read

Usage:
  star run <file.satr>              compile and run the program
  star build <file.satr> -o out.js  write the JavaScript to a file
  star build <file.satr> --web out/ build the site: index.html plus a file per page
  star check <file.satr>            check for errors, run nothing
  star --help                       this text
  star --version                    version

Examples:
  star run examples/calculator.satr
  star build examples/shop.satr --web out
  star build examples/shop-app.satr --web out
  star check examples/guess.satr`;

function printErrors(file, errors) {
  for (const error of errors) {
    const where = `${file}:${error.line}`;
    console.error(`${red('خطأ')} ${bold(where)}  ${error.message}`);
    if (error.text) console.error(`  ${dim(error.text.trim())}`);
    if (error.hint) console.error(`  ${yellow('تلميح:')} ${error.hint}`);
  }
  const count = errors.length;
  console.error(dim(`\n${count} خطأ`));
}

function readSource(file) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch (error) {
    console.error(`${red('error')} cannot read ${file}: ${error.code || error.message}`);
    process.exit(1);
  }
}

function parseFile(file) {
  const source = readSource(file);
  const parsed = parse(source);
  if (parsed.errors.length) {
    printErrors(file, parsed.errors);
    process.exit(1);
  }
  return { source, parsed };
}

export function main(argv) {
  const args = argv.slice(2);
  if (!args.length || args[0] === '--help' || args[0] === '-h' || args[0] === 'help') {
    console.log(USAGE);
    return 0;
  }
  if (args[0] === '--version' || args[0] === '-v') {
    console.log(VERSION);
    return 0;
  }

  const command = args[0];
  const file = args[1];
  if (!file) {
    console.error(`${red('error')} ${command} needs a .satr file\n\n${USAGE}`);
    return 1;
  }

  if (command === 'check') {
    const { parsed } = parseFile(file);
    const countElements = (elements) => elements.reduce((total, element) => total + 1 + countElements(element.children), 0);
    const what = parsed.page
      ? ` · صفحة "${parsed.page.name}" فيها ${countItems(countElements(parsed.page.elements))}`
      : parsed.store
        ? ` · store "${parsed.store.name}" فيها ${parsed.store.sections.length} أقسام`
        : '';
    console.log(`${green('تمام')} ${file} — ${countWords(parsed.lineCount)}${what}`);
    return 0;
  }

  if (command === 'run') {
    const { source } = parseFile(file);
    const { code } = compileSource(source, { name: path.basename(file) });
    const temp = path.join(os.tmpdir(), `satr-${process.pid}-${Date.now()}.js`);
    fs.writeFileSync(temp, code);
    const result = spawnSync(process.execPath, [temp], { stdio: 'inherit' });
    try { fs.unlinkSync(temp); } catch { /* ignore */ }
    return result.status === null ? 1 : result.status;
  }

  if (command === 'build') {
    const webIndex = args.indexOf('--web');
    const outIndex = args.indexOf('-o') !== -1 ? args.indexOf('-o') : args.indexOf('--out');
    const { source, parsed } = parseFile(file);

    if (webIndex !== -1) {
      const target = args[webIndex + 1];
      if (!target) {
        console.error(`${red('خطأ')} --web محتاج فولدر، مثال: satr build shop.satr --web out`);
        return 1;
      }
      if (!parsed.store && !parsed.page) {
        console.error(`${red('خطأ')} ${file} مش فيه store ولا page، فمفيش صفحة تتبني`);
        console.error(`  ${yellow('تلميح:')} ابدأ الملف بـ store "اسم المحل" أو page "اسم الصفحة"`);
        return 1;
      }
      if (parsed.page) {
        const pages = (parsed.pages && parsed.pages.length ? parsed.pages : [parsed.page]);
        const files = pages.length > 1 ? buildSiteFiles(pages, parsed.program, source) : buildPageFiles(parsed.page, parsed.program, source);
        fs.mkdirSync(target, { recursive: true });
        for (const [name, contents] of Object.entries(files)) {
          fs.writeFileSync(path.join(target, name), typeof contents === 'string' ? contents : Buffer.from(contents));
        }
        if (parsed.page.install) {
          console.log(`${green('تم البناء')} ${target}/ — تطبيق «${parsed.page.install.name}» قابل للتثبيت`);
          console.log(dim(`  الملفات: ${Object.keys(files).join(', ')}`));
          console.log(dim('  ارفع الفولدر كله على HTTPS عشان التثبيت يشتغل.'));
        } else if (pages.length > 1) {
          console.log(`${green('تم البناء')} ${target}/ — ${pages.length} صفحات (${Object.keys(files).join(', ')})، ارفع الفولدر كله`);
        } else {
          console.log(`${green('تم البناء')} ${target}/index.html — صفحة «${parsed.page.name}»، ملف واحد جاهز للرفع`);
        }
        return 0;
      }
      const files = buildStoreFiles(parsed.store);
      fs.mkdirSync(target, { recursive: true });
      for (const [name, contents] of Object.entries(files)) {
        fs.writeFileSync(path.join(target, name), contents);
      }
      const items = parsed.store.sections.reduce((total, section) => total + section.items.length, 0);
      console.log(`${green('تم البناء')} ${target}/index.html — "${parsed.store.name}"، ${parsed.store.sections.length} أقسام، ${items} صنف`);
      console.log(dim(`  الملفات: ${Object.keys(files).join(', ')}`));
      return 0;
    }

    const target = outIndex !== -1 ? args[outIndex + 1] : null;
    if (!target) {
      console.error(`${red('error')} build needs an output file: satr build ${file} -o out.js`);
      return 1;
    }
    const { code } = compileSource(source, { name: path.basename(file) });
    fs.mkdirSync(path.dirname(path.resolve(target)), { recursive: true });
    fs.writeFileSync(target, code);
    const kb = Math.max(1, Math.round(Buffer.byteLength(code) / 1024));
    console.log(`${green('تم البناء')} ${target} (${kb} KB جافاسكريبت) — شغّله بـ: node ${target}`);
    return 0;
  }

  if (command === 'preview') {
    // Convenience for trying a shop document without building: prints the HTML path.
    const { parsed } = parseFile(file);
    if (!parsed.store) {
      console.error(`${red('error')} ${file} has no store block`);
      return 1;
    }
    const target = args[2] || path.join(os.tmpdir(), 'satr-shop.html');
    fs.writeFileSync(target, renderStorePage(parsed.store));
    console.log(`${green('preview')} ${target}`);
    return 0;
  }

  console.error(`${red('error')} unknown command "${command}"\n\n${USAGE}`);
  return 1;
}
