export type Kind = 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null';
export interface JsonNode {
  kind: Kind;
  start: number;
  end: number;
  after: number;
  parent: number;
  depth: number;
  key: string | number | null;
  count: number;
}
export const MAX_INPUT = 10 * 1024 * 1024;
const MAX_NODES = 350_000;
const MAX_DEPTH = 256;

export class JsonError extends Error {
  constructor(message: string, source: string, offset: number) {
    const prefix = source.slice(0, offset);
    const line = prefix.split(/\r\n|\r|\n/).length;
    const column = offset - Math.max(prefix.lastIndexOf('\n'), prefix.lastIndexOf('\r'));
    super(`${message} (line ${line}, column ${column}).`);
  }
}

export function parse(source: string): JsonNode[] {
  if (source.length > MAX_INPUT) throw new Error('This document exceeds the 10 Mi-character viewer limit.');
  let pos = source.charCodeAt(0) === 0xfeff ? 1 : 0;
  const nodes: JsonNode[] = [];
  const whitespace = /[\x20\t\r\n]*/y;
  // biome-ignore lint/suspicious/noControlCharactersInRegex: JSON strings reject unescaped U+0000 through U+001F.
  const special = /["\\\x00-\x1f]/g;
  const escapeToken = /["\\/bfnrt]|u[0-9a-fA-F]{4}/y;
  const primitive = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null/y;
  const fail = (message: string): never => { throw new JsonError(message, source, pos); };
  function skip() {
    whitespace.lastIndex = pos;
    whitespace.test(source);
    pos = whitespace.lastIndex;
  }
  function readString(): string {
    const start = pos++;
    special.lastIndex = pos;
    let match = special.exec(source);
    while (match) {
      pos = match.index;
      if (match[0] === '"') return source.slice(start, ++pos);
      if (match[0] !== '\\') return fail('Unescaped control character in JSON string');
      escapeToken.lastIndex = ++pos;
      if (!escapeToken.test(source)) return fail('Invalid JSON escape');
      special.lastIndex = escapeToken.lastIndex;
      match = special.exec(source);
    }
    pos = source.length;
    return fail('Unterminated JSON string');
  }
  function read(parent: number, key: JsonNode['key'], depth: number) {
    if (depth > MAX_DEPTH) fail('The viewer supports up to 256 nesting levels');
    if (nodes.length >= MAX_NODES) fail('The viewer supports up to 350,000 values');
    skip();
    const start = pos;
    const first = source[pos];
    const kind = first === '{' ? 'object' : first === '[' ? 'array' : first === '"' ? 'string' :
      first === 't' || first === 'f' ? 'boolean' : first === 'n' ? 'null' : 'number';
    const index = nodes.length;
    const node: JsonNode = { kind, start, end: 0, after: 0, parent, depth, key, count: 0 };
    nodes.push(node);
    if (kind === 'object' || kind === 'array') {
      const close = kind === 'object' ? '}' : ']';
      pos++;
      skip();
      if (source[pos] !== close) {
        while (true) {
          let childKey: string | number = node.count;
          if (kind === 'object') {
            if (source[pos] !== '"') fail('Expected a quoted property name');
            childKey = JSON.parse(readString()) as string;
            skip();
            if (source[pos] !== ':') fail('Expected a colon after the property name');
            pos++;
          }
          read(index, childKey, depth + 1);
          node.count++;
          skip();
          if (source[pos] === close) break;
          if (source[pos] !== ',') fail(`Expected a comma or ${close}`);
          pos++;
          skip();
        }
      }
      pos++;
    } else if (kind === 'string') {
      readString();
    } else {
      primitive.lastIndex = pos;
      if (!primitive.test(source)) fail('Expected a JSON value');
      pos = primitive.lastIndex;
    }
    node.end = pos;
    node.after = nodes.length;
  }
  read(-1, null, 0);
  skip();
  if (pos !== source.length) fail('Unexpected text after the JSON value');
  return nodes;
}

export function pathOf(nodes: JsonNode[], index: number): string {
  const segments: string[] = [];
  for (let current = nodes[index]; current.parent !== -1; current = nodes[current.parent]) {
    segments.push(`[${JSON.stringify(current.key)}]`);
  }
  return `$${segments.reverse().join('')}`;
}

export function pretty(source: string, nodes: JsonNode[], index = 0): string {
  const parts: string[] = [];
  function write(at: number, depth: number) {
    const node = nodes[at];
    if (!node.count) {
      parts.push(node.kind === 'object' ? '{}' : node.kind === 'array' ? '[]' : source.slice(node.start, node.end));
      return;
    }
    const object = node.kind === 'object';
    parts.push(object ? '{\n' : '[\n');
    for (let child = at + 1; child < node.after; child = nodes[child].after) {
      const entry = nodes[child];
      parts.push('  '.repeat(depth + 1));
      if (object) parts.push(JSON.stringify(entry.key), ': ');
      write(child, depth + 1);
      parts.push(entry.after < node.after ? ',\n' : '\n');
    }
    parts.push('  '.repeat(depth), object ? '}' : ']');
  }
  write(index, 0);
  return parts.join('');
}
