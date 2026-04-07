import {
  EditorView,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  placeholder,
  gutter,
  GutterMarker,
  Decoration,
} from '@codemirror/view'
import type { DecorationSet } from '@codemirror/view'
import { EditorState, StateField, StateEffect, RangeSetBuilder, RangeSet } from '@codemirror/state'
import { json } from '@codemirror/lang-json'
import { vaporwaveTheme, vaporwaveHighlight } from './theme'
import type { Issue } from './types'

// ── Tooltip singleton ─────────────────────────────────────────

let tooltipEl: HTMLElement | null = null

function getTooltip(): HTMLElement {
  if (!tooltipEl) {
    tooltipEl = document.getElementById('error-tooltip')!
  }
  return tooltipEl
}

function showTooltip(anchor: HTMLElement, message: string) {
  const tip = getTooltip()
  tip.textContent = message
  tip.removeAttribute('aria-hidden')

  const rect = anchor.getBoundingClientRect()
  // Position to the right of the gutter, vertically centred on the marker
  tip.style.left = `${rect.right + 10}px`
  tip.style.top = `${rect.top + rect.height / 2}px`
  tip.style.transform = 'translateY(-50%)'
  tip.classList.add('visible')
}

function hideTooltip() {
  const tip = getTooltip()
  tip.classList.remove('visible')
  tip.setAttribute('aria-hidden', 'true')
}

// ── Error gutter marker ───────────────────────────────────────

class ErrorMarker extends GutterMarker {
  constructor(readonly message: string) {
    super()
  }

  toDOM(): HTMLElement {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'cm-error-marker'
    btn.setAttribute('aria-label', `Line error: ${this.message}`)
    btn.textContent = '◆'

    btn.addEventListener('mouseenter', () => showTooltip(btn, this.message))
    btn.addEventListener('mouseleave', hideTooltip)
    btn.addEventListener('focus', () => showTooltip(btn, this.message))
    btn.addEventListener('blur', hideTooltip)

    return btn
  }
}

// ── State: issues ─────────────────────────────────────────────

export const setIssuesEffect = StateEffect.define<Issue[]>()

const issuesField = StateField.define<Issue[]>({
  create: () => [],
  update(issues, tr) {
    for (const e of tr.effects) {
      if (e.is(setIssuesEffect)) return e.value
    }
    return issues
  },
})

// ── Gutter markers (derived from issues) ─────────────────────

function buildGutterMarkers(state: EditorState, issues: Issue[]): RangeSet<GutterMarker> {
  if (issues.length === 0) return RangeSet.empty

  // Group messages by line (1-based)
  const byLine = new Map<number, string[]>()
  for (const issue of issues) {
    const msgs = byLine.get(issue.line) ?? []
    msgs.push(issue.message)
    byLine.set(issue.line, msgs)
  }

  const builder = new RangeSetBuilder<GutterMarker>()
  const sortedLines = [...byLine.keys()].sort((a, b) => a - b)

  for (const lineNum of sortedLines) {
    if (lineNum < 1 || lineNum > state.doc.lines) continue
    const line = state.doc.line(lineNum)
    const message = byLine.get(lineNum)!.join(' · ')
    builder.add(line.from, line.from, new ErrorMarker(message))
  }

  return builder.finish()
}

const gutterMarkersField = StateField.define<RangeSet<GutterMarker>>({
  create: () => RangeSet.empty,
  update(markers, tr) {
    markers = markers.map(tr.changes)
    for (const e of tr.effects) {
      if (e.is(setIssuesEffect)) {
        return buildGutterMarkers(tr.state, e.value)
      }
    }
    return markers
  },
})

const errorGutter = gutter({
  class: 'cm-error-gutter',
  markers: (view: EditorView) => view.state.field(gutterMarkersField),
})

// ── Inline decorations (character highlights) ─────────────────

function buildDecorations(state: EditorState, issues: Issue[]): DecorationSet {
  const decoratable = issues
    .filter((i) => i.endChar > i.startChar)
    .sort((a, b) => {
      const aLine = a.line <= state.doc.lines ? state.doc.line(a.line) : null
      const bLine = b.line <= state.doc.lines ? state.doc.line(b.line) : null
      if (!aLine || !bLine) return 0
      return aLine.from + a.startChar - (bLine.from + b.startChar)
    })

  const builder = new RangeSetBuilder<Decoration>()

  for (const issue of decoratable) {
    if (issue.line < 1 || issue.line > state.doc.lines) continue
    const line = state.doc.line(issue.line)
    const from = line.from + issue.startChar
    const to = Math.min(line.from + issue.endChar, line.to)
    if (from >= to || from < 0 || to > state.doc.length) continue
    builder.add(from, to, Decoration.mark({ class: 'cm-error-highlight' }))
  }

  return builder.finish()
}

const errorDecorationsField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(deco, tr) {
    deco = deco.map(tr.changes)
    for (const e of tr.effects) {
      if (e.is(setIssuesEffect)) {
        return buildDecorations(tr.state, e.value)
      }
    }
    return deco
  },
  provide: (f) => EditorView.decorations.from(f),
})

// ── Editor init ───────────────────────────────────────────────

export interface Editor {
  getContent: () => string
  setContent: (text: string) => void
  setIssues: (issues: Issue[]) => void
  onChange: (cb: (text: string, isPaste: boolean) => void) => void
}

export function initEditor(container: HTMLElement): Editor {
  let onChangeCb: ((text: string, isPaste: boolean) => void) | null = null
  let pasteFlag = false

  const view = new EditorView({
    parent: container,
    state: EditorState.create({
      extensions: [
        // Theme
        vaporwaveTheme,
        vaporwaveHighlight,

        // Language
        json(),

        // UI
        lineNumbers(),
        highlightActiveLine(),
        highlightActiveLineGutter(),
        placeholder('Paste or type JSON here to validate it…'),

        // Error state
        issuesField,
        gutterMarkersField,
        errorGutter,
        errorDecorationsField,

        // Paste detection
        EditorView.domEventHandlers({
          paste: () => {
            pasteFlag = true
            return false
          },
        }),

        // Change listener
        EditorView.updateListener.of((update) => {
          if (update.docChanged && onChangeCb) {
            const isPaste = pasteFlag
            pasteFlag = false
            onChangeCb(update.state.doc.toString(), isPaste)
          }
        }),
      ],
    }),
  })

  // Autofocus
  view.focus()

  return {
    getContent: () => view.state.doc.toString(),

    setContent: (text: string) => {
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: text },
      })
    },

    setIssues: (issues: Issue[]) => {
      view.dispatch({
        effects: setIssuesEffect.of(issues),
      })
    },

    onChange: (cb) => {
      onChangeCb = cb
    },
  }
}
