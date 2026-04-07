import type { ValidationResult, StatusState } from './types'

// ── DOM refs ──────────────────────────────────────────────────

const badgeEl = document.getElementById('status-badge')!
const countEl = document.getElementById('status-count')!
const fixMessageEl = document.getElementById('fix-message')!
const fixBtnEl = document.getElementById('fix-btn') as HTMLButtonElement

// ── Badge ─────────────────────────────────────────────────────

const BADGE_LABELS: Record<StatusState, string> = {
  empty: '[ empty ]',
  checking: '[ checking ]',
  valid: '[ valid ]',
  invalid: '[ invalid ]',
}

function applyBadge(state: StatusState) {
  badgeEl.className = `badge badge--${state}`
  badgeEl.textContent = BADGE_LABELS[state]
  badgeEl.setAttribute('aria-label', `Validation status: ${state}`)
}

// ── Status bar API ────────────────────────────────────────────

export interface StatusBar {
  setState: (state: StatusState) => void
  update: (result: ValidationResult) => void
  showFixSummary: (count: number) => void
  onFix: (cb: () => void) => void
}

export function initStatusBar(): StatusBar {
  let fixCallback: (() => void) | null = null
  let summaryTimer: ReturnType<typeof setTimeout> | null = null

  fixBtnEl.addEventListener('click', () => {
    fixCallback?.()
  })

  function setState(state: StatusState) {
    applyBadge(state)
    if (state !== 'invalid') {
      countEl.textContent = ''
      setFixSection(null)
    }
  }

  function update(result: ValidationResult) {
    applyBadge(result.status as StatusState)

    if (result.status !== 'invalid') {
      countEl.textContent = ''
      setFixSection(null)
      return
    }

    const count = result.issues.length
    const fixable = result.issues.filter((i) => i.fixable).length

    countEl.textContent =
      count === 1 ? '1 issue' : `${count} issues`

    if (fixable > 0) {
      setFixSection('fixable', fixable)
    } else {
      setFixSection('none')
    }
  }

  function setFixSection(mode: 'fixable' | 'none' | null, fixableCount?: number) {
    if (summaryTimer) {
      clearTimeout(summaryTimer)
      summaryTimer = null
    }

    if (mode === null) {
      fixMessageEl.textContent = ''
      fixMessageEl.className = 'fix-message'
      fixBtnEl.hidden = true
      return
    }

    if (mode === 'fixable') {
      const n = fixableCount ?? 0
      fixMessageEl.textContent =
        n === 1 ? '1 issue can be fixed' : `${n} issues can be fixed`
      fixMessageEl.className = 'fix-message'
      fixBtnEl.hidden = false
    } else {
      fixMessageEl.textContent = 'no issues can be fixed magically'
      fixMessageEl.className = 'fix-message'
      fixBtnEl.hidden = true
    }
  }

  function showFixSummary(count: number) {
    if (summaryTimer) clearTimeout(summaryTimer)

    fixBtnEl.hidden = true
    fixMessageEl.className = 'fix-message fix-message--success'
    fixMessageEl.textContent =
      count === 1 ? '1 issue fixed with magic' : `${count} issues fixed with magic`

    summaryTimer = setTimeout(() => {
      fixMessageEl.className = 'fix-message'
      fixMessageEl.textContent = ''
      summaryTimer = null
    }, 3000)
  }

  return {
    setState,
    update,
    showFixSummary,
    onFix: (cb) => {
      fixCallback = cb
    },
  }
}
