// Builds web/assets/examples.js from compiler/examples/*.satr.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');

const META = [
  ['masarify', 'مصاريفي', 'فورم + قائمة محفوظة', 'masarify.satr'],
  ['shop', 'محل', 'store وأقسام وأصناف', 'shop.satr'],
  ['shop-page', 'صفحة محل', 'صفحة واحدة جاهزة للنشر', 'page-shop.satr'],
  ['landing', 'لاندنج', 'صفحة شخصية', 'landing.satr'],
  ['calculator', 'حاسبة', 'متغيرات وعمليات', 'calculator.satr'],
  ['guess', 'لعبة تخمين', 'شرط و while', 'guess.satr'],
  ['functions', 'دوال', 'دوال وقوايم', 'functions.satr'],
];

const out = ['// أمثلة جاهزة في صفحة التجربة', 'export const EXAMPLES = ['];
META.forEach(([id, title, note, file], index) => {
  const code = fs.readFileSync(path.join(root, 'compiler', 'examples', file), 'utf8').replace(/\s+$/, '');
  if (code.includes('`') || code.includes('${')) throw new Error(`${file}: cannot embed in a template literal`);
  out.push('  {');
  out.push(`    id: '${id}',`);
  out.push(`    title: '${title}',`);
  out.push(`    note: '${note}',`);
  out.push(`    code: \`${code}\`,`);
  out.push(index === META.length - 1 ? '  },' : '  },');
});
out.push('];');
out.push('');
out.push("export const DEFAULT_EXAMPLE = EXAMPLES.find((item) => item.id === 'masarify') || EXAMPLES[0];");
out.push('');

fs.writeFileSync(path.join(root, 'web', 'assets', 'examples.js'), out.join('\n'));
console.log('examples.js rebuilt');
