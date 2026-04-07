import './styles.css'
import { initEditor } from './editor'
import { initStatusBar } from './status'
import { validate } from './validator'
import { autofix } from './autofix'

const editorContainer = document.getElementById('editor-container')!

const editor = initEditor(editorContainer)
const statusBar = initStatusBar()

let debounceTimer: ReturnType<typeof setTimeout> | null = null
let suppressValidation = false

// ── Validation ────────────────────────────────────────────────

function runValidation(content: string) {
  const result = validate(content)
  editor.setIssues(result.issues)
  statusBar.update(result)
}

// ── Magic fix ─────────────────────────────────────────────────

statusBar.onFix(() => {
  const content = editor.getContent()
  const { fixed, fixCount } = autofix(content)

  if (fixed === content) return

  // Suppress the onChange-triggered validation — we'll do it ourselves
  suppressValidation = true
  editor.setContent(fixed)
  suppressValidation = false

  // Validate and update decorations immediately
  const result = validate(fixed)
  editor.setIssues(result.issues)

  // Show summary; update status bar after 3s
  statusBar.showFixSummary(fixCount)
  setTimeout(() => statusBar.update(result), 3000)
})

// ── Change listener ───────────────────────────────────────────

editor.onChange((content, isPaste) => {
  if (suppressValidation) return
  if (debounceTimer) clearTimeout(debounceTimer)

  if (isPaste) {
    runValidation(content)
  } else {
    statusBar.setState('checking')
    debounceTimer = setTimeout(() => runValidation(content), 1000)
  }
})
