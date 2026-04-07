export interface AutofixResult {
  fixed: string
  fixCount: number
}

// ── Individual fixers ─────────────────────────────────────────

function stripComments(text: string): { text: string; count: number } {
  let result = ''
  let i = 0
  let count = 0
  const len = text.length

  while (i < len) {
    // Skip over JSON strings without modifying them
    if (text[i] === '"') {
      let j = i + 1
      while (j < len) {
        if (text[j] === '\\') { j += 2; continue }
        if (text[j] === '"') { j++; break }
        j++
      }
      result += text.slice(i, j)
      i = j
      continue
    }

    // Line comment: // ...
    if (text[i] === '/' && i + 1 < len && text[i + 1] === '/') {
      let j = i + 2
      while (j < len && text[j] !== '\n') j++
      count++
      // Preserve the newline character
      if (j < len && text[j] === '\n') {
        result += '\n'
        j++
      }
      i = j
      continue
    }

    // Block comment: /* ... */
    if (text[i] === '/' && i + 1 < len && text[i + 1] === '*') {
      let j = i + 2
      while (j < len - 1 && !(text[j] === '*' && text[j + 1] === '/')) j++
      count++
      i = j + 2
      continue
    }

    result += text[i]
    i++
  }

  return { text: result, count }
}

function removeTrailingCommas(text: string): { text: string; count: number } {
  let count = 0
  // Match a comma followed by optional whitespace/newlines then ] or }
  const fixed = text.replace(/,(\s*[}\]])/g, (_match, suffix: string) => {
    count++
    return suffix
  })
  return { text: fixed, count }
}

function convertSingleQuotes(text: string): { text: string; count: number } {
  // Match single-quoted strings: '...' where content can contain escaped \'
  // but not unescaped '
  let count = 0
  const fixed = text.replace(/'((?:[^'\\]|\\.)*)'/g, (_match, content: string) => {
    // Unescape single quotes, escape any bare double quotes
    const unescaped = content.replace(/\\'/g, "'")
    const reescaped = unescaped.replace(/(?<!\\)"/g, '\\"')
    count++
    return `"${reescaped}"`
  })
  return { text: fixed, count }
}

function quoteUnquotedKeys(text: string): { text: string; count: number } {
  let count = 0
  // After { or , (with optional whitespace), match an identifier followed by :
  // that is not already quoted
  const fixed = text.replace(
    /([{,]\s*)([a-zA-Z_$][a-zA-Z0-9_$]*)(\s*:)/g,
    (_match, before: string, key: string, after: string) => {
      count++
      return `${before}"${key}"${after}`
    }
  )
  return { text: fixed, count }
}

function insertMissingCommas(text: string): { text: string; count: number } {
  let count = 0
  // Conservative: match a closing string/number/bool/null/bracket
  // followed by whitespace and a newline, then a new value or key
  // This catches: "value"\n  "nextKey" (missing comma between items)
  const valueEnd = /("(?:[^"\\]|\\.)*"|\d[\d.eE+\-]*|true|false|null|[}\]])/
  const valueStart = /("(?:[^"\\]|\\.)*"|[\d\-]|true|false|null|\[|\{)/
  const pattern = new RegExp(
    `(${valueEnd.source})([ \t]*\n[ \t]*)(${valueStart.source})`,
    'g'
  )

  const fixed = text.replace(pattern, (match, end: string, ws: string, start: string) => {
    // Don't add comma if end is { or [ (opening brackets never need comma after)
    if (end === '{' || end === '[') return match
    // Don't add comma after } or ] if what follows is another } or ]
    if ((end === '}' || end === ']') && (start === '}' || start === ']')) return match
    count++
    return `${end},${ws}${start}`
  })

  return { text: fixed, count }
}

// ── Main ─────────────────────────────────────────────────────

function applySinglePass(text: string): { text: string; count: number } {
  let total = 0
  let current = text

  const comments = stripComments(current)
  total += comments.count
  current = comments.text

  const singleQuotes = convertSingleQuotes(current)
  total += singleQuotes.count
  current = singleQuotes.text

  const unquotedKeys = quoteUnquotedKeys(current)
  total += unquotedKeys.count
  current = unquotedKeys.text

  const missingCommas = insertMissingCommas(current)
  total += missingCommas.count
  current = missingCommas.text

  const trailingCommas = removeTrailingCommas(current)
  total += trailingCommas.count
  current = trailingCommas.text

  return { text: current, count: total }
}

export function autofix(text: string): AutofixResult {
  let current = text
  let totalFixes = 0

  for (let i = 0; i < 10; i++) {
    const result = applySinglePass(current)
    if (result.count === 0) break
    current = result.text
    totalFixes += result.count
  }

  return { fixed: current, fixCount: totalFixes }
}
