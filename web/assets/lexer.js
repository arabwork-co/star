// Star — lexer. Turns one line of source into tokens.
// The language is line based: indentation decides nesting (handled by the parser).

export const OPERATORS = ['==', '!=', '>=', '<=', '+', '-', '*', '/', '%', '>', '<', '='];
export const PUNCT = ['(', ')', '[', ']', ','];

const NAME_RE = /[\p{L}_][\p{L}\p{N}_]*/uy;
const NUM_RE = /[0-9]+(?:\.[0-9]+)?/y;

export function lexLine(text) {
  const tokens = [];
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (ch === ' ' || ch === '\t') { i++; continue; }
    if (ch === '#') break;

    if (ch === '"') {
      let value = '';
      let j = i + 1;
      let closed = false;
      while (j < text.length) {
        const c = text[j];
        if (c === '\\') {
          const next = text[j + 1];
          value += next === 'n' ? '\n' : next === 't' ? '\t' : next === '"' ? '"' : next ?? '';
          j += 2;
          continue;
        }
        if (c === '"') { closed = true; j++; break; }
        value += c;
        j++;
      }
      if (!closed) {
        return {
          tokens,
          error: {
            message: 'علامة التنصيص (") مفتوحة ومتقفلتش',
            hint: 'اقفل النص بعلامة تنصيص كمان في نفس الأمر.',
          },
        };
      }
      tokens.push({ type: 'string', value, col: i });
      i = j;
      continue;
    }

    NUM_RE.lastIndex = i;
    const num = NUM_RE.exec(text);
    if (num && num.index === i) {
      tokens.push({ type: 'number', value: Number(num[0]), col: i });
      i += num[0].length;
      continue;
    }

    NAME_RE.lastIndex = i;
    const name = NAME_RE.exec(text);
    if (name && name.index === i) {
      tokens.push({ type: 'name', value: name[0], col: i });
      i += name[0].length;
      continue;
    }

    const op = OPERATORS.find((candidate) => text.startsWith(candidate, i));
    if (op) {
      tokens.push({ type: 'op', value: op, col: i });
      i += op.length;
      continue;
    }

    if (PUNCT.includes(ch)) {
      tokens.push({ type: 'punct', value: ch, col: i });
      i++;
      continue;
    }

    return {
      tokens,
      error: {
        message: `فيه علامة مش مفهومة في الأمر: «${ch}»`,
        hint: 'شيلها، أو حط النص بين علامتين تنصيص.',
      },
    };
  }
  return { tokens, error: null };
}

export function isName(token, value) {
  return !!token && token.type === 'name' && (value === undefined || token.value === value);
}
