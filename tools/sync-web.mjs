// Copies the compiler's modules into the playground, keeping the browser's .js names.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(here, '..', 'src');
const web = path.resolve(here, '..', '..', 'web', 'assets');
const files = { 'lexer.mjs': 'lexer.js', 'parser.mjs': 'parser.js', 'compiler.mjs': 'compiler.js', 'runtime.mjs': 'runtime.js', 'storeview.mjs': 'storeview.js', 'pageview.mjs': 'pageview.js' };

for (const [from, to] of Object.entries(files)) {
  const code = fs.readFileSync(path.join(src, from), 'utf8').replace(/from '\.\/(\w+)\.mjs'/g, "from './$1.js'");
  fs.writeFileSync(path.join(web, to), code);
  console.log('synced', to);
}
