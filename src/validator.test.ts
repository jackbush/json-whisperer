import { describe, it, expect } from 'vitest'
import { validate } from './validator'

describe('validate', () => {
  it('returns empty for blank input', () => {
    expect(validate('').status).toBe('empty')
    expect(validate('   ').status).toBe('empty')
    expect(validate('\n\n').status).toBe('empty')
  })

  it('accepts a valid object', () => {
    const result = validate('{"name": "Alice", "age": 30}')
    expect(result.status).toBe('valid')
    expect(result.issues).toHaveLength(0)
  })

  it('accepts a valid array', () => {
    expect(validate('[1, 2, 3]').status).toBe('valid')
  })

  it('accepts a valid string', () => {
    expect(validate('"hello"').status).toBe('valid')
  })

  it('accepts a valid number', () => {
    expect(validate('42').status).toBe('valid')
  })

  it('accepts a valid boolean', () => {
    expect(validate('true').status).toBe('valid')
    expect(validate('false').status).toBe('valid')
  })

  it('accepts null', () => {
    expect(validate('null').status).toBe('valid')
  })

  it('detects a trailing comma', () => {
    const result = validate('{"a": 1,}')
    expect(result.status).toBe('invalid')
    expect(result.issues.length).toBeGreaterThan(0)
  })

  it('marks trailing comma issues as fixable', () => {
    const result = validate('{"a": 1,}')
    expect(result.issues.some((i) => i.fixable)).toBe(true)
  })

  it('detects a comment and marks it fixable', () => {
    const result = validate('{"a": 1} // comment')
    expect(result.status).toBe('invalid')
    const commentIssue = result.issues.find((i) => i.fixable)
    expect(commentIssue).toBeDefined()
  })

  it('detects multiple errors', () => {
    // Two trailing commas
    const result = validate('{"a": 1,, "b": 2,}')
    expect(result.status).toBe('invalid')
    expect(result.issues.length).toBeGreaterThan(1)
  })

  it('provides line numbers (1-based)', () => {
    const result = validate('{\n  "a": 1,\n}')
    expect(result.status).toBe('invalid')
    // Trailing comma is on line 2
    expect(result.issues[0].line).toBeGreaterThanOrEqual(1)
  })

  it('provides char positions', () => {
    const result = validate('{"a": 1,}')
    expect(result.issues[0].startChar).toBeGreaterThanOrEqual(0)
  })

  it('includes human-readable messages', () => {
    const result = validate('{"a": 1,}')
    expect(typeof result.issues[0].message).toBe('string')
    expect(result.issues[0].message.length).toBeGreaterThan(0)
  })
})
