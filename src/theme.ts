import { EditorView } from '@codemirror/view'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { tags } from '@lezer/highlight'

export const vaporwaveTheme = EditorView.theme(
  {
    '&': {
      height: '100%',
      background: '#0d0d1a',
      color: '#dde1f0',
    },
    '.cm-scroller': {
      fontFamily:
        "'Cascadia Code', 'Fira Code', 'Menlo', 'Monaco', 'Consolas', monospace",
      fontSize: '13px',
      lineHeight: '1.6',
    },
    '.cm-content': {
      padding: '12px 0',
      caretColor: '#67e8f9',
    },
    '.cm-cursor': {
      borderLeftColor: '#67e8f9',
      borderLeftWidth: '2px',
    },
    '.cm-activeLine': {
      background: 'rgba(103, 232, 249, 0.04)',
    },
    '.cm-activeLineGutter': {
      background: 'rgba(103, 232, 249, 0.04)',
    },
    '.cm-selectionBackground': {
      background: 'rgba(103, 232, 249, 0.12) !important',
    },
    '&.cm-focused .cm-selectionBackground': {
      background: 'rgba(103, 232, 249, 0.18) !important',
    },
    '.cm-gutters': {
      background: '#0b0b18',
      borderRight: '1px solid rgba(255,255,255,0.08)',
      color: '#3d4570',
    },
    '.cm-lineNumbers .cm-gutterElement': {
      padding: '0 10px 0 16px',
      minWidth: '40px',
      userSelect: 'none',
    },
    '.cm-placeholder': {
      color: '#3d4570',
      fontStyle: 'italic',
    },
    '.cm-tooltip': {
      background: '#12122a',
      border: '1px solid rgba(255,255,255,0.15)',
      borderRadius: '2px',
    },
    '.cm-matchingBracket': {
      background: 'rgba(103, 232, 249, 0.15)',
      outline: '1px solid rgba(103, 232, 249, 0.4)',
      borderRadius: '1px',
    },
  },
  { dark: true }
)

export const vaporwaveHighlight = syntaxHighlighting(
  HighlightStyle.define([
    { tag: tags.string,       color: '#86efac' },  // pastel green
    { tag: tags.number,       color: '#fcd34d' },  // pastel amber
    { tag: tags.bool,         color: '#f0abfc' },  // pastel pink
    { tag: tags.null,         color: '#f0abfc' },  // pastel pink
    { tag: tags.propertyName, color: '#c4b5fd' },  // pastel purple
    { tag: tags.punctuation,  color: '#5c6490' },  // muted
    { tag: tags.bracket,      color: '#67e8f9' },  // cyan
  ])
)
