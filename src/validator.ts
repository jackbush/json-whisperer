import { parse, ParseErrorCode } from 'jsonc-parser'
import type { ParseError } from 'jsonc-parser'
import type { Issue, ValidationResult } from './types'

const ERROR_MESSAGES: Partial<Record<ParseErrorCode, string>> = {
  [ParseErrorCode.InvalidSymbol]: 'Invalid symbol',
  [ParseErrorCode.InvalidNumberFormat]: 'Invalid number format',
  [ParseErrorCode.PropertyNameExpected]: 'Property name expected',
  [ParseErrorCode.ValueExpected]: 'Value expected',
  [ParseErrorCode.ColonExpected]: 'Expected ":"',
  [ParseErrorCode.CommaExpected]: 'Expected ","',
  [ParseErrorCode.CloseBraceExpected]: 'Missing closing "}"',
  [ParseErrorCode.CloseBracketExpected]: 'Missing closing "]"',
  [ParseErrorCode.EndOfFileExpected]: 'Unexpected content after end',
  [ParseErrorCode.InvalidCommentToken]: 'Comments are not valid JSON',
  [ParseErrorCode.UnexpectedEndOfComment]: 'Unterminated comment',
  [ParseErrorCode.UnexpectedEndOfString]: 'Unterminated string',
  [ParseErrorCode.UnexpectedEndOfNumber]: 'Unterminated number',
  [ParseErrorCode.InvalidUnicode]: 'Invalid unicode sequence',
  [ParseErrorCode.InvalidEscapeCharacter]: 'Invalid escape character',
  [ParseErrorCode.InvalidCharacter]: 'Invalid character',
}

function offsetToPosition(text: string, offset: number): { line: number; char: number } {
  const before = text.substring(0, Math.max(0, offset))
  const lines = before.split('\n')
  return {
    line: lines.length,                        // 1-based
    char: lines[lines.length - 1].length,      // 0-based within line
  }
}

function isFixable(text: string, error: ParseError): boolean {
  const { error: code, offset } = error

  if (code === ParseErrorCode.InvalidCommentToken) return true

  // Trailing comma: parser reports ValueExpected or PropertyNameExpected
  // at a position after a comma
  if (
    code === ParseErrorCode.ValueExpected ||
    code === ParseErrorCode.PropertyNameExpected
  ) {
    const before = text.substring(0, offset).trimEnd()
    if (before.endsWith(',')) return true
  }

  return false
}

export function validate(text: string): ValidationResult {
  if (text.trim() === '') {
    return { status: 'empty', issues: [] }
  }

  const errors: ParseError[] = []
  parse(text, errors, { allowTrailingComma: false, allowEmptyContent: true, disallowComments: true })

  if (errors.length === 0) {
    return { status: 'valid', issues: [] }
  }

  const issues: Issue[] = errors.map((error) => {
    const { line, char } = offsetToPosition(text, error.offset)
    return {
      line,
      startChar: char,
      endChar: char + Math.max(1, error.length ?? 1),
      message: ERROR_MESSAGES[error.error] ?? `Parse error (code ${error.error})`,
      fixable: isFixable(text, error),
    }
  })

  return { status: 'invalid', issues }
}
