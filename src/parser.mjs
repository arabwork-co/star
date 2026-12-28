// Star — parser.
// Indentation decides nesting: a line belongs to the closest line above it with less indentation.

import { lexLine, isName } from './lexer.mjs';

export const KEYWORDS = [
  'store', 'phone', 'whatsapp', 'address', 'currency', 'section', 'item',
  'let', 'print', 'if', 'else', 'repeat', 'while', 'function', 'return', 'break',
];

export const STORE_KEYS = ['phone', 'whatsapp', 'address', 'currency'];
// The words a line can start with; the docs test checks every one is documented.
export const STATEMENT_WORDS = ['page', 'store', 'section', 'item', 'install', 'on', 'add', 'clear', 'show', 'hide', 'set', 'go', 'let', 'print', 'if', 'else', 'repeat', 'while', 'function', 'return', 'break'];
const BLOCK_WORDS = ['store', 'section', 'if', 'else', 'repeat', 'while', 'function'];
const COMPARE = ['==', '!=', '>', '<', '>=', '<='];

export const PAGE_ELEMENTS = ['header', 'section', 'row', 'column', 'title', 'text', 'button', 'item', 'card', 'image', 'link', 'divider', 'spacer', 'form', 'list', 'total', 'output'];
export const BLOCK_ELEMENTS = ['header', 'section', 'row', 'column', 'form', 'select'];
export const STYLE_PROPS = ['size', 'color', 'background', 'weight', 'align', 'padding', 'radius', 'width', 'border', 'shadow'];
export const PAGE_PROPS = ['background', 'font', 'color', 'direction', 'install'];
export const INPUT_TYPES = ['text', 'tel', 'email', 'number', 'date', 'textarea'];
export const ELEMENT_PROPS = {
  button: ['whatsapp'],
  card: ['text'],
  link: ['text'],
  image: ['alt'],
  input: ['placeholder', 'type', 'name'],
  select: ['name', 'placeholder'],
  option: ['value'],
  item: ['format'],
  send: ['to', 'done'],
  list: ['empty', 'delete', 'search', 'placeholder', 'edit', 'confirm', 'meta'],
  total: ['text', 'field', 'format', 'times'],
};
export const FLAG_PROPS = { form: ['keep'], input: ['required'], select: ['required'] };
const NAMED_COLORS = new Set(['white', 'black', 'red', 'green', 'blue', 'gray', 'grey', 'orange', 'yellow', 'navy', 'teal', 'brown', 'gold', 'silver', 'transparent', 'cream', 'beige', 'pink', 'purple']);

function isColor(value) {
  if (typeof value !== 'string') return false;
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value)) return true;
  return NAMED_COLORS.has(value.toLowerCase());
}

export class SatrError extends Error {
  constructor(message, hint, line, text) {
    super(message);
    this.message = message;
    this.hint = hint || '';
    this.line = line;
    this.text = text || '';
  }
}

export function parse(source) {
  const rawLines = String(source ?? '').split(/\r?\n/);
  const errors = [];
  const items = [];

  rawLines.forEach((raw, index) => {
    const no = index + 1;
    if (!raw.trim()) return;
    const leading = raw.match(/^[ \t]*/)[0];
    if (leading.includes('\t')) {
      errors.push({
        message: 'المسافات البادئة لازم تكون مسافات، مش Tab',
        hint: 'استخدم مسافتين أو ٤ مسافات لكل مستوى.',
        line: no,
        text: raw,
      });
      return;
    }
    const indent = leading.length;
    const body = raw.slice(indent);
    if (body.startsWith('#')) return;
    const { tokens, error } = lexLine(body);
    if (error) {
      errors.push({ message: error.message, hint: error.hint, line: no, text: raw });
      return;
    }
    if (!tokens.length) return;
    items.push({ no, text: raw, indent, tokens, body });
  });

  // ---- indentation unit ----
  let unit = 0;
  for (const item of items) {
    if (item.indent > 0) { unit = item.indent; break; }
  }
  if (unit && ![2, 4].includes(unit)) {
    errors.push({
      message: `المسافة البادئة لازم تكون ٢ أو ٤ مسافات، ولقيت ${unit}`,
      hint: 'اختار مسافتين أو ٤ مسافات لكل مستوى وثبّت عليهم في الملف كله.',
      line: items.find((item) => item.indent === unit)?.no,
      text: items.find((item) => item.indent === unit)?.text,
    });
    unit = 0;
  }

  // ---- build the indentation tree ----
  const root = { children: [], indent: -1, no: 0, text: '', tokens: [] };
  const stack = [root];
  for (const item of items) {
    while (stack.length > 1 && stack[stack.length - 1].indent >= item.indent) stack.pop();
    const parent = stack[stack.length - 1];
    const expected = parent.indent < 0 ? 0 : parent.indent + unit;
    if (unit && item.indent !== expected) {
      errors.push({
        message: `المسافة البادئة غلط: المفروض ${expected} مسافة، ولقيت ${item.indent}`,
        hint: 'ظبّط الأمر ده على اللي فوقه، أو زوّد مستوى واحد.',
        line: item.no,
        text: item.text,
      });
    }
    const node = { ...item, children: [] };
    parent.children.push(node);
    stack.push(node);
  }

  const state = { store: null, page: null, pages: [], program: [], errors };

  function fail(message, hint, node) {
    throw new SatrError(message, hint, node.no, node.text);
  }

  function expectEnd(node, pos) {
    if (pos < node.tokens.length) {
      fail(
        `Unexpected "${node.tokens[pos].value}" at the end of the line`,
        'One statement per line. Move the rest to a new line.',
        node,
      );
    }
  }

  // ---------- expressions ----------
  function expression(node, pos) {
    return parseOr(node, pos);
  }

  function parseOr(node, pos) {
    let left = parseAnd(node, pos);
    while (isName(node.tokens[left.pos], 'or')) {
      const right = parseAnd(node, left.pos + 1);
      left = { node: { type: 'bin', op: 'or', left: left.node, right: right.node }, pos: right.pos };
    }
    return left;
  }

  function parseAnd(node, pos) {
    let left = parseNot(node, pos);
    while (isName(node.tokens[left.pos], 'and')) {
      const right = parseNot(node, left.pos + 1);
      left = { node: { type: 'bin', op: 'and', left: left.node, right: right.node }, pos: right.pos };
    }
    return left;
  }

  function parseNot(node, pos) {
    if (isName(node.tokens[pos], 'not')) {
      const inner = parseNot(node, pos + 1);
      return { node: { type: 'un', op: 'not', operand: inner.node }, pos: inner.pos };
    }
    return parseCompare(node, pos);
  }

  function parseCompare(node, pos) {
    let left = parseAdd(node, pos);
    while (node.tokens[left.pos] && node.tokens[left.pos].type === 'op' && COMPARE.includes(node.tokens[left.pos].value)) {
      const op = node.tokens[left.pos].value;
      const right = parseAdd(node, left.pos + 1);
      left = { node: { type: 'bin', op, left: left.node, right: right.node }, pos: right.pos };
    }
    return left;
  }

  function parseAdd(node, pos) {
    let left = parseMul(node, pos);
    while (node.tokens[left.pos] && node.tokens[left.pos].type === 'op' && ['+', '-'].includes(node.tokens[left.pos].value)) {
      const op = node.tokens[left.pos].value;
      const right = parseMul(node, left.pos + 1);
      left = { node: { type: 'bin', op, left: left.node, right: right.node }, pos: right.pos };
    }
    return left;
  }

  function parseMul(node, pos) {
    let left = parseUnary(node, pos);
    while (node.tokens[left.pos] && node.tokens[left.pos].type === 'op' && ['*', '/', '%'].includes(node.tokens[left.pos].value)) {
      const op = node.tokens[left.pos].value;
      const right = parseUnary(node, left.pos + 1);
      left = { node: { type: 'bin', op, left: left.node, right: right.node }, pos: right.pos };
    }
    return left;
  }

  function parseUnary(node, pos) {
    if (node.tokens[pos] && node.tokens[pos].type === 'op' && node.tokens[pos].value === '-') {
      const inner = parseUnary(node, pos + 1);
      return { node: { type: 'un', op: '-', operand: inner.node }, pos: inner.pos };
    }
    return parsePostfix(node, pos);
  }

  function parsePostfix(node, pos) {
    let out = parsePrimary(node, pos);
    while (node.tokens[out.pos] && node.tokens[out.pos].value === '[') {
      const index = expression(node, out.pos + 1);
      if (!(node.tokens[index.pos] && node.tokens[index.pos].value === ']')) {
        fail('ناقص قوس ]', 'اقفل الفهرس، مثال: items[0]', node);
      }
      out = { node: { type: 'index', target: out.node, index: index.node }, pos: index.pos + 1 };
    }
    return out;
  }

  function parsePrimary(node, pos) {
    const token = node.tokens[pos];
    if (!token) {
      fail('الأمر خلص بدري', 'محتاج قيمة هنا: رقم أو نص أو اسم.', node);
    }
    if (token.type === 'number') return { node: { type: 'num', value: token.value }, pos: pos + 1 };
    if (token.type === 'string') return { node: { type: 'str', value: token.value }, pos: pos + 1 };
    if (token.type === 'punct' && token.value === '(') {
      const inner = expression(node, pos + 1);
      if (!(node.tokens[inner.pos] && node.tokens[inner.pos].value === ')')) {
        fail('ناقص قوس )', 'اقفل القوس ) في نفس الأمر.', node);
      }
      return { node: inner.node, pos: inner.pos + 1 };
    }
    if (token.type === 'punct' && token.value === '[') {
      const listItems = [];
      let cursor = pos + 1;
      if (node.tokens[cursor] && node.tokens[cursor].value === ']') {
        return { node: { type: 'list', items: listItems }, pos: cursor + 1 };
      }
      while (true) {
        const value = expression(node, cursor);
        listItems.push(value.node);
        cursor = value.pos;
        if (node.tokens[cursor] && node.tokens[cursor].value === ',') { cursor++; continue; }
        if (node.tokens[cursor] && node.tokens[cursor].value === ']') {
          return { node: { type: 'list', items: listItems }, pos: cursor + 1 };
        }
        fail('ناقص قوس ]', 'اقفل القائمة، مثال: [1, 2, 3]', node);
      }
    }
    if (token.type === 'name' && token.value === 'field' && node.tokens[pos + 1] && node.tokens[pos + 1].type === 'string') {
      return { node: { type: 'field', name: node.tokens[pos + 1].value, line: node.no }, pos: pos + 2 };
    }
    if (token.type === 'name' && token.value === 'query' && node.tokens[pos + 1] && node.tokens[pos + 1].type === 'string') {
      return { node: { type: 'query', name: node.tokens[pos + 1].value, line: node.no }, pos: pos + 2 };
    }
    if (token.type === 'name') {
      if (token.value === 'true') return { node: { type: 'bool', value: true }, pos: pos + 1 };
      if (token.value === 'false') return { node: { type: 'bool', value: false }, pos: pos + 1 };
      if (node.tokens[pos + 1] && node.tokens[pos + 1].value === '(') {
        const args = [];
        let cursor = pos + 2;
        if (node.tokens[cursor] && node.tokens[cursor].value === ')') {
          return { node: { type: 'call', name: token.value, args }, pos: cursor + 1 };
        }
        while (true) {
          const arg = expression(node, cursor);
          args.push(arg.node);
          cursor = arg.pos;
          if (node.tokens[cursor] && node.tokens[cursor].value === ',') { cursor++; continue; }
          if (node.tokens[cursor] && node.tokens[cursor].value === ')') {
            return { node: { type: 'call', name: token.value, args }, pos: cursor + 1 };
          }
          fail(`ناقص قوس ) بعد ${token.value}(`, 'اقفل الاستدعاء بـ ) في نفس الأمر.', node);
        }
      }
      return { node: { type: 'var', name: token.value }, pos: pos + 1 };
    }
    fail(`مش فاهم «${token.value}» هنا`, 'شوف اللي قبله في الأمر، يمكن ناقص حاجة.', node);
  }

  // ---------- statements ----------
  function parseList(children, ctx) {
    const out = [];
    for (let index = 0; index < children.length; index++) {
      const node = children[index];
      const word = node.tokens[0] && node.tokens[0].type === 'name' ? node.tokens[0].value : null;
      if (!word) {
        errors.push({
          message: 'الأمر لازم يبدأ بكلمة من اللغة',
          hint: 'زي let أو print أو if أو item. وأي أمر بيبدأ بـ # يبقى تعليق.',
          line: node.no,
          text: node.text,
        });
        continue;
      }
      try {
        if (word === 'else') {
          const following = children[index + 1];
          const owner = children[index - 1];
          const ownerWord = owner && owner.tokens[0] ? owner.tokens[0].value : null;
          if (ownerWord === 'if') continue; // handled with its if
          fail('«else» من غير «if»', '«else» بتتكتب تحت بلوك «if» بنفس المستوى.', node);
        }
        if (word === 'if') {
          const parsed = parseIf(children, index);
          out.push(parsed.stmt);
          index = parsed.last;
          continue;
        }
        const stmt = parseStatement(node, ctx);
        if (stmt) out.push(stmt);
      } catch (error) {
        if (error instanceof SatrError) {
          errors.push({ message: error.message, hint: error.hint, line: error.line, text: error.text });
          continue;
        }
        throw error;
      }
    }
    return out;
  }

  function requireBlock(node, word) {
    if (!node.children.length) {
      fail(`«${word}» محتاج بلوك متزوّغ تحته`, 'زوّغ الأوامر اللي جواه مسافتين أو ٤ مسافات.', node);
    }
  }

  function parseIf(children, start) {
    const node = children[start];
    const cond = expression(node, 1);
    expectEnd(node, cond.pos);
    requireBlock(node, 'if');
    const branches = [{ cond: cond.node, body: parseList(node.children, 'block') }];
    let elseBody = null;
    let index = start + 1;
    while (index < children.length) {
      const sibling = children[index];
      const word = sibling.tokens[0] && sibling.tokens[0].value;
      if (word !== 'else') break;
      if (isName(sibling.tokens[1], 'if')) {
        const elseCond = expression(sibling, 2);
        expectEnd(sibling, elseCond.pos);
        requireBlock(sibling, 'else if');
        branches.push({ cond: elseCond.node, body: parseList(sibling.children, 'block') });
        index++;
        continue;
      }
      requireBlock(sibling, 'else');
      elseBody = parseList(sibling.children, 'block');
      index++;
      break;
    }
    return { stmt: { type: 'if', branches, elseBody, line: node.no }, last: index - 1 };
  }

  function checkColor(value, node, label) {
    if (!isColor(value)) {
      fail(`اللون «${value}» مش صح`, 'اكتب اللون كده: "#C6A35B"، أو اسم زي white أو black', node);
    }
  }

  function parsePageChildren(children, page, target, context) {
    const insideForm = context === 'form';
    const insideSelect = context === 'select';
    for (const child of children) {
      const word = child.tokens[0] && child.tokens[0].type === 'name' ? child.tokens[0].value : null;
      if (!word) {
        errors.push({ message: 'الأمر لازم يبدأ بعنصر', hint: `العناصر: ${PAGE_ELEMENTS.join('، ')}`, line: child.no, text: child.text });
        continue;
      }
      if (insideSelect && word !== 'option') {
        fail(`«${word}» مش بيتكتب جوه select`, 'اللي بيتكتب جوه select هو option بس.', child);
      }
      if (insideForm && word !== 'input' && word !== 'send' && word !== 'select') {
        fail(`«${word}» مش بيتكتب جوه form`, 'اللي بيتكتب جوه form هو input و select و send بس.', child);
      }
      if (!insideForm && (word === 'input' || word === 'send' || word === 'select')) {
        fail(`«${word}» بيتكتب جوه form`, `حط أمر form، وتحته ${word} متزوّغ.`, child);
      }
      if (!insideForm && word === 'install') {
        const nameToken = child.tokens[1];
        if (!nameToken || nameToken.type !== 'string') {
          fail('«install» محتاجة اسم التطبيق بين علامتين تنصيص', 'مثال: install "مصاريفي"', child);
        }
        let pos = 2;
        let color = '';
        if (child.tokens[pos]) {
          if (!isName(child.tokens[pos], 'background')) {
            fail('«install» بياخد background بس جنبه', 'مثال: install "مصاريفي" background "#1F3D2B"', child);
          }
          const valueToken = child.tokens[pos + 1];
          if (!valueToken) fail('«background» من غير قيمة', 'مثال: background "#1F3D2B"', child);
          checkColor(valueToken.value, child, 'background');
          color = valueToken.value;
          pos += 2;
        }
        expectEnd(child, pos);
        page.install = { name: nameToken.value, color, line: child.no };
        continue;
      }
      if (PAGE_ELEMENTS.includes(word) || (insideForm && (word === 'input' || word === 'send' || word === 'select')) || (insideSelect && word === 'option')) {
        target.push(parseElement(child, page, context));
        continue;
      }
      if (!insideForm && PAGE_PROPS.includes(word)) {
        const valueToken = child.tokens[1];
        if (!valueToken) fail(`«${word}» محتاجة قيمة`, `مثال: ${word} "#FFF8EF"`, child);
        expectEnd(child, 2);
        const value = valueToken.value;
        if (word === 'color' || word === 'background') checkColor(value, child, word);
        if (word === 'direction' && !['rtl', 'ltr'].includes(value)) {
          fail('الاتجاه لازم يكون rtl أو ltr', 'مثال: direction "rtl"', child);
        }
        page.styles[word] = value;
        continue;
      }
      fail(`«${word}» مش عنصر ولا خاصية صفحة`, `العناصر: ${PAGE_ELEMENTS.join('، ')}. وخصائص الصفحة: ${PAGE_PROPS.join('، ')}`, child);
    }
  }

  function parseElement(node, page, context) {
    const word = node.tokens[0].value;
    let pos = 1;
    let label = '';
    let price = null;
    if (node.tokens[pos] && node.tokens[pos].type === 'string') {
      label = node.tokens[pos].value;
      pos++;
    }
    if (word === 'item') {
      if (!label) fail('«item» محتاج اسم بين علامتين تنصيص', 'مثال: item "فطير مشلتت" 175', node);
      const priceToken = node.tokens[pos];
      if (!priceToken) fail(`الصنف «${label}» من غير سعر`, 'اكتب السعر بعده، مثال: 175', node);
      if (priceToken.type !== 'number') fail(`السعر «${priceToken.value}» مش رقم`, 'السعر أرقام بس، مثال: 175', node);
      price = priceToken.value;
      pos++;
    }
    if (word === 'image' && !label) fail('«image» محتاجة لينك الصورة', 'مثال: image "https://example.com/pic.jpg"', node);
    if (word === 'link' && !label) fail('«link» محتاجة اللينك', 'مثال: link "https://wa.me/201034409133"', node);
    if (word === 'input' && !label) fail('«input» محتاجة اسم الحقل بين علامتين تنصيص', 'مثال: input "الاسم" name "name"', node);
    if (word === 'send' && !label) fail('«send» محتاجة نص الزرار', 'مثال: send "ابعت الطلب" to "https://..."', node);
    if (word === 'form' && !label) fail('«form» محتاجة عنوان بين علامتين تنصيص', 'مثال: form "مصروف جديد"', node);
    if (word === 'list' && !label) fail('«list» محتاجة اسم القائمة بين علامتين تنصيص', 'مثال: list "expenses" empty "لسه مفيش حاجة"', node);
    if (word === 'total' && !label) fail('«total» محتاجة اسم القائمة بين علامتين تنصيص', 'مثال: total "expenses" field "amount"', node);
    if (word === 'select' && !label) fail('«select» محتاجة اسم الحقل بين علامتين تنصيص', 'مثال: select "الخدمة" name "service"', node);
    if (word === 'option' && !label) fail('«option» محتاجة نص الاختيار بين علامتين تنصيص', 'مثال: option "قص شعر"', node);

    const props = {};
    const flags = FLAG_PROPS[word] || [];
    while (pos < node.tokens.length) {
      const key = node.tokens[pos];
      if (!isName(key)) fail(`مش فاهم «${key.value}» هنا`, 'الخاصية بتتكتب كده: size 40', node);
      if (flags.includes(key.value)) {
        props[key.value] = true;
        pos += 1;
        continue;
      }
      const allowed = STYLE_PROPS.includes(key.value) || (ELEMENT_PROPS[word] || []).includes(key.value);
      if (!allowed) {
        fail(`الخاصية «${key.value}» مش معروفة`, `الخصائص المتاحة هنا: ${[...STYLE_PROPS, ...(ELEMENT_PROPS[word] || [])].join('، ')}`, node);
      }
      const valueToken = node.tokens[pos + 1];
      if (!valueToken) fail(`الخاصية «${key.value}» من غير قيمة`, `مثال: ${key.value} 16`, node);
      const value = valueToken.value;
      if (key.value === 'color' || key.value === 'background') checkColor(value, node, key.value);
      if (key.value === 'align' && !['right', 'left', 'center'].includes(value)) {
        fail('المحاذاة تكون right أو left أو center', 'مثال: align "center"', node);
      }
      if (key.value === 'shadow' && !['soft', 'strong', 'none'].includes(value)) {
        fail('الظل يكون soft أو strong أو none', 'مثال: shadow "soft"', node);
      }
      props[key.value] = value;
      pos += 2;
    }

    if (word === 'input') {
      if (!props.name) fail('«input» محتاجة name "اسم الحقل"', 'ده الاسم اللي بيتبعت للسيرفر، مثال: name "phone"', node);
      if (props.type && !INPUT_TYPES.includes(props.type)) {
        fail(`النوع «${props.type}» مش معروف`, `الأنواع المتاحة: ${INPUT_TYPES.join('، ')}`, node);
      }
    }
    if (word === 'select' && !props.name) {
      fail('«select» محتاجة name "اسم الحقل"', 'مثال: select "الخدمة" name "service"', node);
    }
    if (word === 'total' && props.format) {
      const parts = String(props.format).trim().split(/\s+/);
      const allowed = ['plain', 'thousands', 'arabic'];
      const bad = parts.find((part) => !allowed.includes(part));
      if (bad) fail(`التنسيق «${bad}» مش معروف`, 'التنسيقات: thousands أو arabic أو plain (وينفع تجمعهم: "arabic thousands")', node);
      if (parts.includes('plain') && parts.includes('thousands')) {
        fail('«plain» و«thousands» مينفعش مع بعض', 'اختار واحد منهم.', node);
      }
    }

    const element = { type: word, label, price, props, children: [], line: node.no };
    if (BLOCK_ELEMENTS.includes(word)) {
      parsePageChildren(node.children, page, element.children, word === 'form' ? 'form' : (word === 'select' ? 'select' : 'page'));
    } else if (node.children.length) {
      fail(`«${word}» ملهوش أوامر تحته`, 'العناصر اللي بيبقى جواها عناصر: header و section و row و column و form و select', node);
    }

    if (word === 'select') {
      const options = element.children.filter((child) => child.type === 'option');
      if (!options.length) fail(`«select» محتاجة option واحد على الأقل`, 'حط تحتها option "قص شعر" متزوّغ.', node);
    }
    if (word === 'form') {
      const inputs = element.children.filter((child) => child.type === 'input' || child.type === 'select');
      const sends = element.children.filter((child) => child.type === 'send');
      if (!inputs.length) fail(`«form» محتاجة input واحد على الأقل`, 'مثال: input "الاسم" name "name"', node);
      if (!sends.length) fail('«form» محتاجة send', 'مثال: send "ابعت الطلب" to "https://..."', node);
      if (sends.length > 1) fail('«form» فيها send واحدة بس', 'سيب زرار إرسال واحد في الفورم.', node);
    }
    return element;
  }

  function parseStatement(node, ctx) {
    const word = node.tokens[0].value;

    if (word === 'page') {
      if (ctx !== 'top') fail('«page» لازم تكون في أول الملف', 'حطها في أول الملف من غير مسافة قبله.', node);
      const nameToken = node.tokens[1];
      if (!nameToken || nameToken.type !== 'string') {
        fail('«page» محتاجة اسم بين علامتين تنصيص', 'مثال: page "فطير بابا"', node);
      }
      let file = null;
      let pos = 2;
      while (pos < node.tokens.length) {
        const token = node.tokens[pos];
        if (token.type === 'name' && token.value === 'file') {
          const value = node.tokens[pos + 1];
          if (!value || value.type !== 'string') {
            fail('«file» محتاجة اسم الملف بين علامتين تنصيص', 'مثال: page "المنتجات" file "products.html"', node);
          }
          if (!/\.html?$/.test(value.value)) {
            fail('اسم ملف الصفحة لازم يخلص بـ .html', 'مثال: file "products.html"', node);
          }
          file = value.value;
          pos += 2;
          continue;
        }
        fail('حاجة مش مفهومة في أمر page', 'بعد اسم الصفحة ينفع file "products.html" بس.', node);
      }
      expectEnd(node, pos);
      if (!node.children.length) {
        fail(`الصفحة «${nameToken.value}» فاضية`, 'ضيف عناصر تحتها متزوّغة، مثال: title "اسم المحل"', node);
      }
      if (!file) {
        if (!state.pages.length) file = 'index.html';
        else fail(`الصفحة «${nameToken.value}» محتاجة اسم ملف`, 'مثال: page "المنتجات" file "products.html"', node);
      }
      const taken = state.pages.find((other) => other.file === file);
      if (taken) fail(`الملف «${file}» مستخدم في صفحة تانية`, 'كل صفحة ليها اسم ملف مختلف.', node);
      const page = { name: nameToken.value, file, styles: {}, elements: [], line: node.no };
      state.pages.push(page);
      if (!state.page) state.page = page;
      parsePageChildren(node.children, page, page.elements, 'page');
      return null;
    }

    if (word === 'on') {
      const kind = isName(node.tokens[1], 'click') ? 'click' : (isName(node.tokens[1], 'send') ? 'send' : null);
      if (!kind) fail('«on» بتتكتب كده: on click "اسم العنصر" أو on send "اسم الزرار"', 'مثال: on click "زيادة"', node);
      const labelToken = node.tokens[2];
      if (!labelToken || labelToken.type !== 'string') fail(`«on ${kind}» محتاجة الاسم بين علامتين تنصيص`, `مثال: on ${kind} "زيادة"`, node);
      expectEnd(node, 3);
      requireBlock(node, `on ${kind}`);
      return { type: kind === 'click' ? 'onclick' : 'onsend', label: labelToken.value, body: parseList(node.children, 'block'), line: node.no };
    }

    if (word === 'add') {
      if (!isName(node.tokens[1], 'to')) fail('«add» بتتكتب كده: add to "اسم القائمة"', 'مثال: add to "expenses"', node);
      const listToken = node.tokens[2];
      if (!listToken || listToken.type !== 'string') fail('«add to» محتاجة اسم القائمة بين علامتين تنصيص', 'مثال: add to "expenses"', node);
      if (node.children.length) fail('«add to» مفيش أوامر تحتها', 'سيبها أمر واحد.', node);
      const values = [];
      let pos = 3;
      while (pos < node.tokens.length) {
        const nameToken = node.tokens[pos];
        if (nameToken.type !== 'name') {
          fail('«add to» بتاخد اسم الحقل بعده قيمته', 'مثال: add to "cart" name "قهوة" price 120', node);
        }
        const parsedValue = expression(node, pos + 1);
        if (!parsedValue || parsedValue.pos <= pos + 1) {
          fail(`الحقل «${nameToken.value}» محتاج قيمة`, 'مثال: add to "cart" qty 1', node);
        }
        values.push({ key: nameToken.value, value: parsedValue.node });
        pos = parsedValue.pos;
      }
      return { type: 'addrow', list: listToken.value, values, line: node.no };
    }

    if (word === 'clear') {
      const listToken = node.tokens[1];
      if (!listToken || listToken.type !== 'string') fail('«clear» محتاجة اسم القائمة بين علامتين تنصيص', 'مثال: clear "cart"', node);
      expectEnd(node, 2);
      if (node.children.length) fail('«clear» مفيش أوامر تحتها', 'سيبها أمر واحد.', node);
      return { type: 'clearrow', list: listToken.value, line: node.no };
    }

    if (word === 'show' || word === 'hide') {
      if (!state.page) fail(`«${word}» بتشتغل جوه صفحة بس`, `مثال: ${word} "الخصم"`, node);
      const labelToken = node.tokens[1];
      if (!labelToken || labelToken.type !== 'string') {
        fail(`«${word}» محتاجة اسم العنصر بين علامتين تنصيص`, `مثال: ${word} "الخصم"`, node);
      }
      let cond = null;
      if (node.tokens[2]) {
        if (!isName(node.tokens[2], 'if')) {
          fail(`«${word}» بتاخد if بعد الاسم بس`, `مثال: ${word} "الخصم" if bill > 500`, node);
        }
        const parsed = expression(node, 3);
        expectEnd(node, parsed.pos);
        cond = parsed.node;
      }
      if (node.children.length) fail(`«${word}» مفيش أوامر تحتها`, 'سيبها أمر واحد.', node);
      return { type: word, label: labelToken.value, cond, line: node.no };
    }

    if (word === 'set') {
      const labelToken = node.tokens[1];
      if (!labelToken || labelToken.type !== 'string') fail('«set» محتاجة اسم العنصر بين علامتين تنصيص', 'مثال: set "العداد" text n', node);
      if (!isName(node.tokens[2], 'text')) fail('«set» بتغيّر «text» بس دلوقتي', 'مثال: set "العداد" text n', node);
      const value = expression(node, 3);
      expectEnd(node, value.pos);
      return { type: 'set', label: labelToken.value, value: value.node, line: node.no };
    }

    if (word === 'go') {
      const url = expression(node, 1);
      expectEnd(node, url.pos);
      return { type: 'go', url: url.node, line: node.no };
    }

    if (word === 'store') {
      if (ctx !== 'top') fail('«store» لازم تكون في أول الملف', 'حطها في أول الملف من غير مسافة قبله.', node);
      if (state.store) fail('ملف المحل فيه store واحدة بس', 'سيب بلوك store واحد في الملف.', node);
      const nameToken = node.tokens[1];
      if (!nameToken || nameToken.type !== 'string') {
        fail('«store» محتاجة اسم بين علامتين تنصيص', 'مثال: store "فطير بابا"', node);
      }
      expectEnd(node, 2);
      const store = { name: nameToken.value, phone: '', whatsapp: '', address: '', currency: 'EGP', sections: [], line: node.no };
      state.store = store;
      parseList(node.children, 'store');
      return null;
    }

    if (STORE_KEYS.includes(word)) {
      if (ctx !== 'store') fail(`«${word}» بتتكتب جوه بلوك store`, 'حطها تحت أمر store ومزوّغة.', node);
      const valueToken = node.tokens[1];
      if (!valueToken || valueToken.type !== 'string') {
        fail(`«${word}» محتاجة قيمة بين علامتين تنصيص`, `مثال: ${word} "01034409133"`, node);
      }
      expectEnd(node, 2);
      state.store[word] = valueToken.value;
      return null;
    }

    if (word === 'section') {
      if (ctx !== 'store') fail('«section» بتتكتب جوه بلوك store', 'زوّغها تحت أمر store.', node);
      const nameToken = node.tokens[1];
      if (!nameToken || nameToken.type !== 'string') {
        fail('«section» محتاجة اسم بين علامتين تنصيص', 'مثال: section "مشروبات"', node);
      }
      expectEnd(node, 2);
      if (!node.children.length) {
        fail(`القسم «${nameToken.value}» فاضي`, 'ضيف صنف واحد على الأقل تحته، متزوّغ.', node);
      }
      const section = { name: nameToken.value, items: [], line: node.no };
      state.store.sections.push(section);
      parseList(node.children, 'section');
      return null;
    }

    if (word === 'item') {
      if (ctx !== 'section') fail('«item» بتتكتب جوه قسم', 'زوّغها تحت أمر section.', node);
      const nameToken = node.tokens[1];
      if (!nameToken || nameToken.type !== 'string') {
        fail('«item» محتاجة اسم بين علامتين تنصيص', 'مثال: item "شاي" 15', node);
      }
      const priceToken = node.tokens[2];
      if (!priceToken) fail(`الصنف «${nameToken.value}» من غير سعر`, 'اكتب السعر بعد الاسم، مثال: 15', node);
      if (priceToken.type !== 'number') {
        fail(`السعر «${priceToken.value}» مش رقم`, 'السعر أرقام بس، مثال: 175 أو 12.5', node);
      }
      expectEnd(node, 3);
      if (node.children.length) fail('«item» مفيش أوامر تحتها', 'كل صنف أمر واحد.', node);
      const section = state.store.sections[state.store.sections.length - 1];
      section.items.push({ name: nameToken.value, price: priceToken.value, line: node.no });
      return null;
    }

    if (['let', 'print', 'repeat', 'while', 'function', 'return', 'break', 'on', 'set', 'go'].includes(word)) {
      if (ctx === 'store' || ctx === 'section') {
        fail(`«${word}» متتكتبش جوه بلوك ${ctx}`, 'بلوك المحل فيه بيانات المحل والأقسام بس. الكود العادي يتكتب برّه.', node);
      }
    }

    if (word === 'let') {
      const nameToken = node.tokens[1];
      if (!isName(nameToken) || KEYWORDS.includes(nameToken.value)) {
        fail('«let» محتاجة اسم للمتغير', 'مثال: let price = 175', node);
      }
      if (!(node.tokens[2] && node.tokens[2].value === '=')) {
        fail('ناقص = بعد اسم المتغير', 'مثال: let price = 175', node);
      }
      const value = expression(node, 3);
      expectEnd(node, value.pos);
      return { type: 'let', name: nameToken.value, value: value.node, line: node.no };
    }

    if (word === 'print') {
      if (!node.tokens[1]) fail('«print» محتاجة حاجة تطبعها', 'مثال: print "أهلاً"', node);
      const value = expression(node, 1);
      expectEnd(node, value.pos);
      return { type: 'print', value: value.node, line: node.no };
    }

    if (word === 'repeat') {
      if (!node.tokens[1]) fail('«repeat» محتاجة رقم', 'مثال: repeat 3', node);
      const count = expression(node, 1);
      expectEnd(node, count.pos);
      requireBlock(node, 'repeat');
      return { type: 'repeat', count: count.node, body: parseList(node.children, 'block'), line: node.no };
    }

    if (word === 'while') {
      const cond = expression(node, 1);
      expectEnd(node, cond.pos);
      requireBlock(node, 'while');
      return { type: 'while', cond: cond.node, body: parseList(node.children, 'block'), line: node.no };
    }

    if (word === 'function') {
      const nameToken = node.tokens[1];
      if (!isName(nameToken)) fail('«function» محتاجة اسم', 'مثال: function tax(x)', node);
      if (!(node.tokens[2] && node.tokens[2].value === '(')) {
        fail('ناقص قوس ( بعد اسم الدالة', 'مثال: function tax(x)', node);
      }
      const params = [];
      let cursor = 3;
      while (true) {
        if (node.tokens[cursor] && node.tokens[cursor].value === ')') { cursor++; break; }
        if (!isName(node.tokens[cursor])) fail('اسم البارامتر مش صح', 'مثال: function tax(x, y)', node);
        params.push(node.tokens[cursor].value);
        cursor++;
        if (node.tokens[cursor] && node.tokens[cursor].value === ',') { cursor++; continue; }
        if (node.tokens[cursor] && node.tokens[cursor].value === ')') { cursor++; break; }
        fail('أقواس الدالة مش مظبوطة', 'مثال: function tax(x, y)', node);
      }
      expectEnd(node, cursor);
      requireBlock(node, 'function');
      return { type: 'func', name: nameToken.value, params, body: parseList(node.children, 'block'), line: node.no };
    }

    if (word === 'return') {
      let value = null;
      if (node.tokens[1]) value = expression(node, 1).node;
      return { type: 'return', value, line: node.no };
    }

    if (word === 'break') {
      return { type: 'break', line: node.no };
    }

    if (node.tokens[1] && node.tokens[1].type === 'op' && node.tokens[1].value === '=') {
      if (KEYWORDS.includes(word)) fail(`«${word}» كلمة من اللغة، مش اسم متغير`, 'اختار اسم تاني.', node);
      const value = expression(node, 2);
      expectEnd(node, value.pos);
      return { type: 'assign', name: word, value: value.node, line: node.no };
    }

    if (PAGE_ELEMENTS.includes(word)) {
      fail(`«${word}» بيتكتب جوه page`, 'زوّغه تحت أمر page، أو اكتبه في ملف صفحة جديد.', node);
    }

    fail(
      `الكلمة «${word}» مش معروفة للغة`,
      `ابدأ الأمر بكلمة من اللغة: ${KEYWORDS.join(', ')}. وأي أمر بيبدأ بـ # يبقى تعليق.`,
      node,
    );
  }

  const program = parseList(root.children, 'top');

  if (state.store) {
    if (!state.store.sections.length) {
      errors.push({
        message: `المحل «${state.store.name}» مفيهوش أقسام`,
        hint: 'ضيف قسم فيه صنف واحد على الأقل.',
        line: state.store.line,
        text: rawLines[state.store.line - 1] || '',
      });
    }
  }

  if (state.page) {
    const labels = new Set();
    const labelLines = new Map();
    const sends = [];
    const pages = state.pages.length ? state.pages : [state.page];
    const walkElements = (elements, page) => {
      for (const element of elements) {
        if (element.label) {
          labels.add(element.label);
          if (!labelLines.has(element.label)) labelLines.set(element.label, []);
          labelLines.get(element.label).push({ line: element.line || page.line, page: page.file });
        }
        if (element.type === 'send') sends.push(element);
        walkElements(element.children, page);
      }
    };
    for (const page of pages) {
      if (page) walkElements(page.elements, page);
    }

    const checkStatement = (stmt) => {
      if (!stmt) return;
      if (stmt.type === 'onclick' || stmt.type === 'set' || stmt.type === 'onsend' || stmt.type === 'show' || stmt.type === 'hide') {
        if (!labels.has(stmt.label)) {
          errors.push({
            message: stmt.type === 'onsend'
              ? `مفيش زرار إرسال في الصفحة اسمه «${stmt.label}»`
              : (stmt.type === 'show' || stmt.type === 'hide')
                ? `مفيش عنصر في الصفحة اسمه «${stmt.label}» عشان ${stmt.type === 'show' ? 'تظهره' : 'تخفيه'}`
                : `مفيش عنصر في الصفحة اسمه «${stmt.label}»`,
            hint: stmt.type === 'onsend'
              ? 'اكتب الاسم زي ما هو في أمر send، مثال: send "أضف"'
              : 'اكتب اسم العنصر زي ما هو في الأمر بتاعه، مثال: title "العداد"',
            line: stmt.line,
            text: rawLines[stmt.line - 1] || '',
          });
        }
      }
      if (stmt.type === 'onclick' || stmt.type === 'onsend' || stmt.type === 'func' || stmt.type === 'repeat' || stmt.type === 'while') {
        stmt.body.forEach(checkStatement);
      }
      if (stmt.type === 'if') {
        stmt.branches.forEach((branch) => branch.body.forEach(checkStatement));
        if (stmt.elseBody) stmt.elseBody.forEach(checkStatement);
      }
    };
    program.forEach(checkStatement);

    // two elements with the same name: set / on click would silently pick one
    const referenced = new Set();
    const clickRefs = new Set();
    const collectRefs = (stmt) => {
      if (!stmt) return;
      if (stmt.type === 'set' || stmt.type === 'onclick') clickRefs.add(stmt.label);
      if (stmt.type === 'set' || stmt.type === 'onclick' || stmt.type === 'onsend') referenced.add(stmt.label);
      if (stmt.type === 'onclick' || stmt.type === 'onsend' || stmt.type === 'func' || stmt.type === 'repeat' || stmt.type === 'while') stmt.body.forEach(collectRefs);
      if (stmt.type === 'if') {
        stmt.branches.forEach((branch) => branch.body.forEach(collectRefs));
        if (stmt.elseBody) stmt.elseBody.forEach(collectRefs);
      }
    };
    program.forEach(collectRefs);
    const sendLabelLines = new Map();
    for (const send of sends) {
      if (!sendLabelLines.has(send.label)) sendLabelLines.set(send.label, []);
      sendLabelLines.get(send.label).push(send.line);
    }

    for (const [label, entries] of labelLines) {
      if (!referenced.has(label)) continue;
      const clicked = clickRefs.has(label);
      let relevant;
      if (clicked) {
        // the same name on two different pages is fine: each page binds its own element
        const perPage = new Map();
        for (const entry of entries) {
          if (!perPage.has(entry.page)) perPage.set(entry.page, []);
          perPage.get(entry.page).push(entry.line);
        }
        relevant = [];
        for (const lines of perPage.values()) {
          if (lines.length > relevant.length) relevant = lines;
        }
      } else {
        relevant = sendLabelLines.get(label) || [];
      }
      if (relevant.length < 2) continue;
      const dupLine = relevant[1];
      errors.push({
        message: clicked
          ? `فيه ${relevant.length} عناصر في الصفحة اسمهم «${label}»، و«${label}» مستخدم في الكود`
          : `فيه ${relevant.length} أزرار إرسال في الصفحة اسمهم «${label}»`,
        hint: 'الاسم لازم يكون لعنصر واحد بس، لأن set و on click بيدوّروا بالاسم. غيّر اسم واحد منهم.',
        line: dupLine,
        text: rawLines[dupLine - 1] || '',
      });
    }

    // a send button with no handler and no link does nothing at all
    const handlerLabels = new Set(program.filter((stmt) => stmt.type === 'onsend').map((stmt) => stmt.label));
    for (const send of sends) {
      if (send.props && send.props.to) continue;
      if (handlerLabels.has(send.label)) continue;
      errors.push({
        message: `زرار «${send.label}» مش موصّل بأي حاجة، فمش هيعمل حاجة لما حد يدوس عليه`,
        hint: `ضيف تحته on send "${send.label}" واكتب اللي يحصل، أو حط to "رابط" على أمر send.`,
        line: send.line,
        text: rawLines[send.line - 1] || '',
      });
    }

    // field "..." only means something inside an on send handler
    const scan = (value, insideHandler) => {
      if (!value || typeof value !== 'object') return;
      if (Array.isArray(value)) {
        value.forEach((item) => scan(item, insideHandler));
        return;
      }
      if (value.type === 'field' && !insideHandler) {
        errors.push({
          message: `«field "${value.name}"» بتقرأ خانة من الفورم، ومكانها جوه on send بس`,
          hint: 'حطها جوه on send "اسم الزرار" عشان تقرأ اللي المستخدم كتبه.',
          line: value.line || 0,
          text: '',
        });
      }
      const nextInside = insideHandler || value.type === 'onsend';
      for (const key of Object.keys(value)) {
        if (key === 'type' || key === 'line' || key === 'props') continue;
        scan(value[key], nextInside);
      }
    };
    program.forEach((stmt) => scan(stmt, false));
  }

  errors.sort((a, b) => a.line - b.line);
  return { program, store: state.store, page: state.page, pages: state.pages, errors, lineCount: rawLines.length };
}

export function keywordGuide() {
  return [
    { word: 'page', use: 'صفحة كاملة في ملف واحد: HTML وستايل وحركة', example: 'page "فطير بابا"' },
    { word: 'background / font / color / direction', use: 'شكل الصفحة كلها، متزوّغ تحت page', example: 'background "#FFF8EF"' },
    { word: 'header / section / row / column', use: 'بلوكات بتشيل عناصر جواها', example: 'section "مشتلت"' },
    { word: 'title / text', use: 'عنوان ونص عادي', example: 'title "فطير بابا" size 40' },
    { word: 'button', use: 'زرار، وينفع يفتح واتساب', example: 'button "اطلب" whatsapp "01034409133"' },
    { word: 'item', use: 'صنف بسعره جوه قسم', example: 'item "فطير مشلتت" 175' },
    { word: 'card', use: 'كارت برقم وتحته وصف', example: 'card "١٢٣" text "طلب"' },
    { word: 'image / link / divider / spacer', use: 'صورة، لينك، خط فاصل، مسافة', example: 'image "https://example.com/a.jpg"' },
    { word: 'size / color / background / weight / align / padding / radius / width / border / shadow', use: 'ستايل على نفس أمر العنصر', example: 'title "اسم" size 40 color "#5A2E1E"' },
    { word: 'form', use: 'فورم فيه حقول وزرار إرسال', example: 'form "مصروف جديد"' },
    { word: 'input', use: 'حقل في الفورم، وname هو اللي بيتحفظ', example: 'input "المبلغ" name "amount" type "number" required' },
    { word: 'send', use: 'زرار إرسال الفورم', example: 'send "أضف"' },
    { word: 'on send', use: 'لما الفورم يتبعت', example: 'on send "أضف"' },
    { word: 'add to', use: 'يضيف اللي في الفورم لقائمة محفوظة، وينفع تحدد قيم بنفسك', example: 'add to "cart" name "قهوة" price 120' },
    { word: 'clear', use: 'بيفضي قائمة محفوظة (زي السلة بعد الأوردر)', example: 'clear "cart"' },
    { word: 'query', use: 'قيمة من لينك الصفحة زي ?p=coffee', example: 'let kind = query "p"' },
    { word: 'list', use: 'قائمة محفوظة في المتصفح، الأحدث الأول', example: 'list "expenses" empty "لسه مفيش حاجة" delete "امسح"' },
    { word: 'total', use: 'مجموع حقل رقمي في القائمة', example: 'total "expenses" field "amount"' },
    { word: 'field', use: 'قيمة حقل من الفورم جوه on send', example: 'print field "amount"' },
    { word: 'on click', use: 'لما حد يدوس على عنصر', example: 'on click "زيادة"' },
    { word: 'set', use: 'تغيّر نص عنصر', example: 'set "العداد" text n' },
    { word: 'go', use: 'تنقل لصفحة أو لينك', example: 'go "https://wa.me/201034409133"' },
    { word: 'store', use: 'ملف محل جاهز بصفحة ومحل وسلة', example: 'store "فطير بابا"' },
    { word: 'phone / whatsapp / address / currency', use: 'بيانات المحل، متزوّغة تحت store', example: 'whatsapp "01034409133"' },
    { word: 'let', use: 'تحفظ قيمة في متغير', example: 'let total = price * 2' },
    { word: 'print', use: 'تطبع في تبويب الناتج', example: 'print "أهلاً"' },
    { word: 'if / else', use: 'قرار: نفّذ لو الشرط صح', example: 'if total > 300' },
    { word: 'repeat / while', use: 'تكرر كذا مرة أو طول ما الشرط صح', example: 'repeat 3' },
    { word: 'function / return', use: 'دالة بترجع قيمة', example: 'function tax(x)' },
    { word: 'break', use: 'تخرج من الحلقة', example: 'break' },
    { word: '#', use: 'تعليق، مش بيتنفذ', example: '# ملاحظة' },
  ];
}

function oldGuide() {
  return [
    { word: 'store', use: 'Start a shop document', example: 'store "Feteer Baba"' },
    { word: 'phone / whatsapp / address / currency', use: 'Shop details, indented under store', example: 'whatsapp "01034409133"' },
    { word: 'section', use: 'A menu section inside the store', example: 'section "Drinks"' },
    { word: 'item', use: 'One item with its price', example: 'item "Cola" 15' },
    { word: 'let', use: 'Save a value in a variable', example: 'let total = price * 2' },
    { word: 'print', use: 'Show something in the output', example: 'print "Hello"' },
    { word: 'if / else', use: 'Do something only when a test is true', example: 'if total > 300' },
    { word: 'repeat', use: 'Run a block a number of times', example: 'repeat 3' },
    { word: 'while', use: 'Repeat while a test is true', example: 'while tries < 3' },
    { word: 'function / return', use: 'Reusable block that gives a value back', example: 'function discount(x)' },
    { word: 'break', use: 'Leave a loop early', example: 'break' },
    { word: '#', use: 'Comment, ignored by the language', example: '# my shop' },
  ];
}
