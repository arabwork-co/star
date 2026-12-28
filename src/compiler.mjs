// Star -> JavaScript code generation.
// The output is plain CommonJS-flavoured JavaScript: it runs with `node out.js`
// and in a browser <script> tag.

import { RUNTIME } from './runtime.mjs';
import { parse } from './parser.mjs';

const BUILTINS = new Set(['ask', 'number', 'text', 'length', 'round', 'abs', 'sqrt', 'max', 'min', 'random']);

const RESERVED = new Set([
  'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger', 'default', 'delete', 'do',
  'else', 'enum', 'export', 'extends', 'false', 'finally', 'for', 'function', 'if', 'import', 'in',
  'instanceof', 'new', 'null', 'return', 'super', 'switch', 'this', 'throw', 'true', 'try', 'typeof',
  'var', 'void', 'while', 'with', 'yield', 'let', 'static', 'await', 'arguments', 'eval', 'undefined',
  '__satr', '__main', '__SRC',
]);

export const VERSION = '0.3.0';

function id(name) {
  const clean = String(name);
  if (RESERVED.has(clean) || clean.startsWith('__')) return '$' + clean;
  return clean;
}

export function compile(program, source, options = {}) {
  const name = options.name || 'program.satr';
  const lines = String(source ?? '').split(/\r?\n/);
  const functions = new Set();
  const collect = (statements) => {
    for (const stmt of statements) {
      if (stmt.type === 'func') functions.add(stmt.name);
      if (stmt.type === 'if') {
        stmt.branches.forEach((branch) => collect(branch.body));
        if (stmt.elseBody) collect(stmt.elseBody);
      }
      if (stmt.type === 'repeat' || stmt.type === 'while') collect(stmt.body);
    }
  };
  collect(program);

  let loopCounter = 0;
  const scopeStack = [new Set()];
  const isDeclared = (name) => scopeStack.some((scope) => scope.has(name));
  const declare = (name) => scopeStack[scopeStack.length - 1].add(name);
  const pushScope = () => scopeStack.push(new Set());
  const popScope = () => scopeStack.pop();

  function emitExpr(node) {
    switch (node.type) {
      case 'num':
        return Number.isFinite(node.value) ? String(node.value) : '0';
      case 'str':
        return JSON.stringify(node.value);
      case 'bool':
        return node.value ? 'true' : 'false';
      case 'list':
        return '[' + node.items.map(emitExpr).join(', ') + ']';
      case 'var':
        return id(node.name);
      case 'un':
        return node.op === '-' ? '__satr.neg(' + emitExpr(node.operand) + ')' : '__satr.not(' + emitExpr(node.operand) + ')';
      case 'bin': {
        const a = emitExpr(node.left);
        const b = emitExpr(node.right);
        const map = {
          '+': 'add', '-': 'sub', '*': 'mul', '/': 'div', '%': 'mod',
          '==': 'eq', '!=': 'ne', '>': 'gt', '<': 'lt', '>=': 'ge', '<=': 'le',
          'and': 'and', 'or': 'or',
        };
        return '__satr.' + map[node.op] + '(' + a + ', ' + b + ')';
      }
      case 'index':
        return '__satr.index(' + emitExpr(node.target) + ', ' + emitExpr(node.index) + ')';
      case 'field':
        return '__satr.field(' + JSON.stringify(node.name) + ')';
      case 'query':
        return '__satr.query(' + JSON.stringify(node.name) + ')';
      case 'call': {
        const args = node.args.map(emitExpr).join(', ');
        if (functions.has(node.name)) return id(node.name) + '(' + args + ')';
        if (BUILTINS.has(node.name)) return '__satr.' + node.name + '(' + args + ')';
        return id(node.name) + '(' + args + ')';
      }
      default:
        throw new Error('Cannot compile expression type: ' + node.type);
    }
  }

  function emitBlock(statements, level) {
    return statements.map((stmt) => emitStatement(stmt, level)).join('\n');
  }

  function emitStatement(stmt, level) {
    const pad = '  '.repeat(level);
    const mark = pad + '__satr.line = ' + stmt.line + ';';
    switch (stmt.type) {
      case 'let': {
        const target = id(stmt.name);
        if (isDeclared(stmt.name)) {
          return mark + '\n' + pad + target + ' = ' + emitExpr(stmt.value) + ';';
        }
        declare(stmt.name);
        return mark + '\n' + pad + 'var ' + target + ' = ' + emitExpr(stmt.value) + ';';
      }
      case 'assign':
        return mark + '\n' + pad + id(stmt.name) + ' = ' + emitExpr(stmt.value) + ';';
      case 'print':
        return mark + '\n' + pad + '__satr.print(' + emitExpr(stmt.value) + ');';
      case 'if': {
        const parts = [mark];
        stmt.branches.forEach((branch, index) => {
          const head = index === 0 ? pad + 'if' : pad + '} else if';
          parts.push(head + ' (__satr.truthy(' + emitExpr(branch.cond) + ')) {');
          pushScope();
          parts.push(emitBlock(branch.body, level + 1));
          popScope();
        });
        if (stmt.elseBody) {
          parts.push(pad + '} else {');
          pushScope();
          parts.push(emitBlock(stmt.elseBody, level + 1));
          popScope();
        }
        parts.push(pad + '}');
        return parts.join('\n');
      }
      case 'repeat': {
        const index = '__i' + ++loopCounter;
        const count = '__n' + loopCounter;
        pushScope();
        const repeatBody = emitBlock(stmt.body, level + 1);
        popScope();
        return mark + '\n' + pad + 'for (var ' + index + ' = 0, ' + count + ' = __satr.repeatCount(' + emitExpr(stmt.count) + '); ' + index + ' < ' + count + '; ' + index + '++) {\n'
          + pad + '  __satr.tick();\n' + repeatBody + '\n' + pad + '}';
      }
      case 'while':
        pushScope();
        const whileBody = emitBlock(stmt.body, level + 1);
        popScope();
        return mark + '\n' + pad + 'while (__satr.truthy(' + emitExpr(stmt.cond) + ')) {\n'
          + pad + '  __satr.tick();\n' + whileBody + '\n' + pad + '}';
      case 'func': {
        const params = stmt.params.map(id).join(', ');
        declare(stmt.name);
        pushScope();
        stmt.params.forEach(declare);
        const funcBody = emitBlock(stmt.body, level + 1);
        popScope();
        return pad + 'function ' + id(stmt.name) + '(' + params + ') {\n' + funcBody + '\n' + pad + '}';
      }
      case 'return':
        return mark + '\n' + pad + (stmt.value ? 'return ' + emitExpr(stmt.value) + ';' : 'return;');
      case 'break':
        return mark + '\n' + pad + 'break;';
      case 'onclick': {
        pushScope();
        const handlerBody = emitBlock(stmt.body, level + 1);
        popScope();
        return mark + '\n' + pad + '__satr.onClick(' + JSON.stringify(stmt.label) + ', function () {\n'
          + handlerBody + '\n' + pad + '});';
      }
      case 'onsend': {
        pushScope();
        const handlerBody = emitBlock(stmt.body, level + 1);
        popScope();
        return mark + '\n' + pad + '__satr.onSend(' + JSON.stringify(stmt.label) + ', function () {\n'
          + handlerBody + '\n' + pad + '});';
      }
      case 'addrow': {
        const pairs = (stmt.values || []).map((entry) => JSON.stringify(entry.key) + ': ' + emitExpr(entry.value));
        const args = pairs.length ? ', {' + pairs.join(', ') + '}' : '';
        return mark + '\n' + pad + '__satr.addRow(' + JSON.stringify(stmt.list) + args + ');';
      }
      case 'clearrow':
        return mark + '\n' + pad + '__satr.clearList(' + JSON.stringify(stmt.list) + ');';
      case 'set':
        return mark + '\n' + pad + '__satr.setText(' + JSON.stringify(stmt.label) + ', __satr.format(' + emitExpr(stmt.value) + '));';
      case 'go':
        return mark + '\n' + pad + '__satr.go(' + emitExpr(stmt.url) + ');';
      case 'show':
      case 'hide': {
        const want = stmt.type === 'show';
        let value;
        if (stmt.cond) {
          const cond = '__satr.truthy(' + emitExpr(stmt.cond) + ')';
          value = want ? cond : '!(' + cond + ')';
        } else {
          value = want ? 'true' : 'false';
        }
        return mark + '\n' + pad + '__satr.setVisible(' + JSON.stringify(stmt.label) + ', ' + value + ');';
      }
      default:
        throw new Error('Cannot compile statement type: ' + stmt.type);
    }
  }

  const body = emitBlock(program, 1);
  const header = [
    '// Generated by Star v' + VERSION + ' from ' + name + '. Do not edit by hand.',
    '// Run it with: node <this file>',
    '"use strict";',
    'var __SRC = ' + JSON.stringify(lines) + ';',
  ].join('\n');

  return header + '\n' + RUNTIME + '\n__satr.setSource(__SRC);\n\nfunction __main() {\n' + body + '\n}\n\ntry {\n  __main();\n} catch (error) {\n  __satr.report(error);\n}\n';
}

// Parse + compile in one step. Returns { code, errors, store }.
export function compileSource(source, options = {}) {
  const parsed = parse(source);
  if (parsed.errors.length) return { code: null, errors: parsed.errors, store: parsed.store };
  return { code: compile(parsed.program, source, options), errors: [], store: parsed.store };
}
