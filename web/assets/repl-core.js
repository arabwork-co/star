// Session logic for the online terminal (REPL). No DOM here, so the tests can use it.
// The session is the list of lines the user typed; every run re-compiles the whole
// session from the top, which is why variables, functions and loops keep working.

import { parse, STATEMENT_WORDS } from './parser.js';
import { compileSource } from './compiler.js';
import { buildPageFiles } from './pageview.js';

export function sessionSource(lines) {
  return lines.join('\n');
}

export function startsWithStatement(text) {
  const first = String(text ?? '').trim().split(/\s+/)[0] || '';
  return STATEMENT_WORDS.includes(first);
}

// Take the line the user typed and work out how to add it to the session.
// A line that is not valid on its own is tried again as an expression, the way a
// Python prompt prints the value of whatever you type.
export function prepareLine(lines, input) {
  const text = String(input ?? '');
  if (!text.trim()) return { ok: false, empty: true, errors: [] };

  const asStatement = [...lines, text];
  const statementParse = parse(sessionSource(asStatement));
  if (!statementParse.errors.length) {
    return { ok: true, mode: 'statement', lines: asStatement, parsed: statementParse };
  }

  const trimmed = text.trim();
  if (!startsWithStatement(trimmed)) {
    const wrapped = [...lines, 'print ' + trimmed];
    const expressionParse = parse(sessionSource(wrapped));
    if (!expressionParse.errors.length) {
      return { ok: true, mode: 'expression', lines: wrapped, echo: text, parsed: expressionParse };
    }
  }

  return { ok: false, mode: 'error', lines, errors: statementParse.errors, parsed: null };
}

// A line that is only the head of a block ("repeat 3", "on click \"زرار\"") is not
// valid alone, but becomes valid as soon as it has one indented line under it.
const BLOCK_PROBES = ['  print ""', '  title "عنوان"', '  section "قسم"'];

export function isBlockOpener(lines, text) {
  return BLOCK_PROBES.some((probe) => parse(sessionSource([...lines, String(text ?? ''), probe])).errors.length === 0);
}

export function compileSession(lines) {
  const source = sessionSource(lines);
  const parsed = parse(source);
  if (parsed.errors.length) return { ok: false, errors: parsed.errors };
  const compiled = compileSource(source, { name: 'repl.satr' });
  if (compiled.errors.length) return { ok: false, errors: compiled.errors };
  return { ok: true, code: compiled.code, parsed };
}

export function pagePreview(parsed, source) {
  if (!parsed || !parsed.page) return null;
  try {
    const files = buildPageFiles(parsed.page, parsed.program, source);
    return files['index.html'] || null;
  } catch (error) {
    return null;
  }
}

// Only the lines the new run added: the session was run from the top, so the first
// N lines of output belong to the lines that were already on screen.
export function newOutput(previous, current) {
  const seen = Array.isArray(previous) ? previous.length : 0;
  return current.slice(seen);
}

export function describeError(error) {
  const line = error && error.line ? `أمر ${error.line}` : 'خطأ';
  return {
    line,
    message: (error && error.message) || 'حصل خطأ',
    text: (error && error.text) || '',
    hint: (error && error.hint) || '',
  };
}
