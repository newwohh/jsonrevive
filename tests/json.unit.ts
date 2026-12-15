import { describe, expect, it } from 'vitest';
import { MAX_INPUT, parse, pathOf, pretty } from '../src/json';

describe('lossless JSON', () => {
  it('preserves integers, exponents, signed zero, precision, order and duplicate keys', () => {
    const source = '{"2":-0,"1":1.2300,"n":900719925474099312345,"n":1e999}';
    expect(pretty(source, parse(source))).toBe('{\n  "2": -0,\n  "1": 1.2300,\n  "n": 900719925474099312345,\n  "n": 1e999\n}');
  });

  it('tracks spans, subtree boundaries and escaped JSONPath segments', () => {
    const source = JSON.stringify({ 'a"b': [true, { 'x.y': '\n' }] });
    const nodes = parse(source);
    expect(pathOf(nodes, 4)).toBe('$["a\\"b"][1]["x.y"]');
    expect(pretty(source, nodes, 3)).toBe('{\n  "x.y": "\\n"\n}');
    expect(nodes[1].after).toBe(5);
  });

  it.each(['null', '"text"', '123', 'true', 'false', '{}', '[]', '""', '"\\u001f"', '-1.25E+20'])('accepts %s', (source) => {
    expect(pretty(source, parse(source))).toBe(source);
  });

  it.each(['', '{bad}', '{ "ok": 1, }', '01', '[1,]', '[1 2]', 'Infinity', '1e', 'nul', '"\\g"', '"a\nb"', 'true false', '\u00a0{}'])('rejects %j', (source) => {
    expect(() => parse(source)).toThrow(/line \d+, column \d+/);
  });

  it('reports a useful line and column with CRLF', () => {
    expect(() => parse('{\r\n  x\r\n}')).toThrow('line 2, column 3');
  });

  it('allows a BOM and handles long strings without recursion', () => {
    expect(pretty('\ufeff [] ', parse('\ufeff [] '))).toBe('[]');
    const source = `"${'x'.repeat(3_000_000)}"`;
    expect(parse(source)[0].end).toBe(source.length);
  });

  it('bounds input size, tree depth and node count', () => {
    expect(() => parse(' '.repeat(MAX_INPUT + 1))).toThrow(/limit/);
    expect(() => parse(`${'['.repeat(257)}0${']'.repeat(257)}`)).toThrow(/nesting/);
    expect(() => parse(`[${'0,'.repeat(349_999)}0]`)).toThrow(/350,000/);
  });
});
