import { describe, it, expect } from 'vitest'
import { autofix } from './autofix'
import { validate } from './validator'

describe('autofix', () => {
  // ── Trailing commas ──────────────────────────────────────────

  it('removes trailing comma in object', () => {
    const { fixed, fixCount } = autofix('{"a": 1,}')
    expect(fixed).toBe('{"a": 1}')
    expect(fixCount).toBeGreaterThan(0)
    expect(validate(fixed).status).toBe('valid')
  })

  it('removes trailing comma in array', () => {
    const { fixed } = autofix('[1, 2, 3,]')
    expect(fixed).toBe('[1, 2, 3]')
    expect(validate(fixed).status).toBe('valid')
  })

  it('removes multiple trailing commas', () => {
    const { fixed, fixCount } = autofix('{"a": [1, 2,], "b": 3,}')
    expect(validate(fixed).status).toBe('valid')
    expect(fixCount).toBe(2)
  })

  // ── Comments ─────────────────────────────────────────────────

  it('strips line comments', () => {
    const { fixed } = autofix('{"a": 1} // comment')
    expect(fixed.trim()).toBe('{"a": 1}')
    expect(validate(fixed).status).toBe('valid')
  })

  it('strips block comments', () => {
    const { fixed } = autofix('{"a": /* inline */ 1}')
    expect(validate(fixed).status).toBe('valid')
    expect(fixed).not.toContain('/*')
  })

  it('does not strip // inside strings', () => {
    const { fixed } = autofix('{"url": "http://example.com"}')
    expect(fixed).toBe('{"url": "http://example.com"}')
  })

  it('does not strip comments inside strings', () => {
    const { fixed } = autofix('{"msg": "no // comment here"}')
    expect(fixed).toBe('{"msg": "no // comment here"}')
  })

  // ── Single quotes ────────────────────────────────────────────

  it('converts single-quoted strings to double-quoted', () => {
    const { fixed } = autofix("{'key': 'value'}")
    expect(validate(fixed).status).toBe('valid')
    expect(fixed).toBe('{"key": "value"}')
  })

  it('escapes double quotes inside converted strings', () => {
    const { fixed } = autofix("{'msg': 'say \"hi\"'}")
    expect(fixed).toContain('\\"hi\\"')
    expect(validate(fixed).status).toBe('valid')
  })

  // ── Unquoted keys ────────────────────────────────────────────

  it('quotes unquoted object keys', () => {
    const { fixed } = autofix('{key: "value"}')
    expect(fixed).toBe('{"key": "value"}')
    expect(validate(fixed).status).toBe('valid')
  })

  it('quotes multiple unquoted keys', () => {
    const { fixed } = autofix('{a: 1, b: 2}')
    expect(validate(fixed).status).toBe('valid')
    expect(fixed).toContain('"a"')
    expect(fixed).toContain('"b"')
  })

  it('does not double-quote already quoted keys', () => {
    const { fixed } = autofix('{"key": "value"}')
    expect(fixed).toBe('{"key": "value"}')
  })

  // ── Combinations ────────────────────────────────────────────

  it('fixes trailing comma + comment together', () => {
    const input = '{"a": 1, // my value\n}'
    const { fixed } = autofix(input)
    expect(validate(fixed).status).toBe('valid')
  })

  it('fixes single quotes + trailing comma together', () => {
    const { fixed } = autofix("{'a': 1,}")
    expect(validate(fixed).status).toBe('valid')
  })

  // ── No-op ────────────────────────────────────────────────────

  it('returns 0 fixes for already-valid JSON', () => {
    const { fixed, fixCount } = autofix('{"a": 1}')
    expect(fixed).toBe('{"a": 1}')
    expect(fixCount).toBe(0)
  })

  it('returns 0 fixes for empty string', () => {
    const { fixCount } = autofix('')
    expect(fixCount).toBe(0)
  })
})
