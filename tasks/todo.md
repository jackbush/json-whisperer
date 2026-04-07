# Jason — Build Plan

## Stack

| Concern | Choice | Why |
|---|---|---|
| Language | TypeScript | Type safety, good DX |
| Build | Vite | Fast, simple, perfect for vanilla TS + GitHub Pages |
| Editor | CodeMirror 6 | Line numbers, gutters, decorations, accessibility, scrollbar styling — all built in |
| JSON Parser | `jsonc-parser` (VS Code's parser) | Error recovery, multiple errors with positions, handles comments/trailing commas |
| Testing | Vitest | Pairs with Vite, fast |
| CSS | Plain CSS (single file) | App is small enough that a framework adds no value |
| Deploy | GitHub Actions → GitHub Pages | As specified in PRD |

## Architecture

```
src/
  main.ts          — Entry point: init editor, wire up status bar
  editor.ts        — CodeMirror setup: theme, extensions, gutter, decorations
  validator.ts     — Parse JSON via jsonc-parser, return structured errors
  autofix.ts       — Transform text to fix known patterns (trailing commas, quotes, etc.)
  status.ts        — Bottom bar state management and DOM updates
  theme.ts         — CodeMirror theme (vaporwave dark, pastel colors)
  types.ts         — Shared types (ValidationResult, Issue, Status)
index.html         — Shell: top bar, editor container, bottom bar
styles.css         — Layout, top/bottom bars, vaporwave aesthetic, scrollbar
```

**Data flow:**
```
User input (paste/type)
  → debounce (0ms for paste, 1000ms for type)
  → validator.ts: parse with jsonc-parser, collect errors with line/char positions
  → returns ValidationResult { issues: Issue[], fixableCount: number }
  → editor.ts: apply gutter markers + inline decorations to CodeMirror
  → status.ts: update badge, counts, magic fix button state
```

## Design decisions

- Accepts any valid JSON value (objects, arrays, strings, numbers, booleans, null) — not just `{}`
- Auto-fixable issues: trailing commas, single quotes → double, unquoted keys, comments, missing commas
- Editor is fully editable (type, paste, delete — not paste-only)
- No framework — vanilla TypeScript, state is simple enough

## Tasks

### Task 1: Project scaffolding
- [ ] `npm create vite@latest` with vanilla-ts template (or manual init)
- [ ] Install deps: `codemirror`, `@codemirror/view`, `@codemirror/state`, `@codemirror/lang-json`, `@codemirror/language`, `jsonc-parser`
- [ ] Install dev deps: `vitest`
- [ ] Set up `index.html` with three-zone layout (top bar, editor container, bottom bar) as empty shells
- [ ] Add `styles.css` with dark background (`#1a1a2e` or similar), 24px gutters, fixed top/bottom bars, flex layout for the editor to fill remaining space
- [ ] Wire `src/main.ts` as entry point
- [ ] Verify `npm run dev` serves the page

### Task 2: CodeMirror editor setup
- [ ] Create `src/theme.ts` — CodeMirror theme: dark background, vaporwave pastels (cyan/pink/green text), monospaced font (JetBrains Mono via Google Fonts, fallback to system monospace)
- [ ] Create `src/editor.ts` — init CodeMirror 6 in the `#editor-container` div with: the custom theme, line numbers gutter, JSON syntax highlighting (`@codemirror/lang-json`), no focus outline (`&.cm-focused { outline: none }`), placeholder text ("Paste JSON here to validate..."), autofocus on load
- [ ] Style the CM scrollbar: thin, dark, pastel-colored thumb, hidden unless content overflows
- [ ] Export: `getContent(): string`, `setContent(text: string)`, `onChange(callback)` — callback receives the full text on every edit
- [ ] Editor should fill all vertical space between top and bottom bars

### Task 3: JSON validator engine
- [ ] Create `src/types.ts`:
  ```ts
  interface Issue {
    line: number        // 1-based
    startChar: number   // 0-based offset within the line
    endChar: number     // 0-based offset within the line
    message: string     // human-readable description
    fixable: boolean    // can autofix handle this?
  }
  interface ValidationResult {
    valid: boolean
    issues: Issue[]
  }
  ```
- [ ] Create `src/validator.ts`: implement `validate(text: string): ValidationResult`
- [ ] Use `jsonc-parser`'s `parse()` with error collection to get all errors with offsets
- [ ] Convert absolute offsets to line/character positions
- [ ] Map `jsonc-parser` error codes to human-readable messages
- [ ] Mark fixable error types: trailing commas (fixable), comments (fixable), expected-comma (fixable), others (not fixable)
- [ ] Edge cases: empty/whitespace-only → `{ valid: false, issues: [] }` (handled as "no content" by status bar)
- [ ] Write Vitest tests: valid JSON, trailing comma, multiple errors, empty input, non-object valid JSON (arrays, strings)

### Task 4: Auto-fix engine
- [ ] Create `src/autofix.ts`: implement `autofix(text: string): { fixed: string, fixCount: number }`
- [ ] Fix trailing commas: remove comma before `}` or `]` (accounting for whitespace between)
- [ ] Fix single-quoted strings: convert `'value'` → `"value"`, handling escaped quotes inside
- [ ] Fix unquoted keys: `{ key: "value" }` → `{ "key": "value" }`
- [ ] Strip comments: remove `// line comments` and `/* block comments */`
- [ ] Insert missing commas: detect `"value"\n"key"` patterns where a comma is needed
- [ ] Apply fixes iteratively if needed (some fixes may reveal new fixable issues), cap at 10 iterations to prevent loops
- [ ] Return total count of fixes applied across all iterations
- [ ] Write Vitest tests for each fix type individually and in combination

### Task 5: Wire validation to editor
- [ ] In `src/main.ts`, register onChange callback on the editor
- [ ] Detect paste vs type: listen for `paste` event on the CM dom → set a flag, clear it after the next onChange fires
- [ ] Debounce: 0ms delay when paste flag is set, 1000ms for typing. Cancel pending debounce on each new input
- [ ] On validation complete: call into editor to apply decorations
- [ ] In `src/editor.ts`, add functions to:
  - Set gutter markers on error lines (colored dot or icon, styled with pastel red/pink)
  - Add inline decorations highlighting problem character ranges (underline or background tint)
  - Create tooltips on gutter markers — show issue message on hover
  - Make gutter markers focusable (`tabindex="0"`) so keyboard users can Tab through them and see tooltips on focus
- [ ] On validation complete: also call into status bar (Task 6) with the result

### Task 6: Status bar
- [ ] Create `src/status.ts` — manages the bottom bar DOM
- [ ] Status badge — four states, styled as color-coded pills:
  - `Empty` — grey, shown when editor has no content
  - `Checking` — amber/yellow, shown during debounce
  - `Valid` — green, shown when JSON is valid
  - `Invalid` — red/pink, shown when JSON has errors
- [ ] When invalid: show error count ("3 issues") and fixable info
- [ ] If fixable issues exist: show count + "Fix" button (e.g., "2 fixable · ✨ Fix")
- [ ] If no fixable issues: show "No issues can be fixed magically"
- [ ] If valid or empty: hide the fixable section entirely
- [ ] Magic fix click handler:
  1. Call `autofix()` with current editor content
  2. Replace editor content with fixed result (this triggers re-validation)
  3. Show summary message "N issues fixed with magic" for 3 seconds
  4. After 3s, revert to normal state (which now reflects the re-validated content)
- [ ] Style with white border, vaporwave ornamentation, matching font

### Task 7: Top bar and visual polish
- [ ] Style top bar: title "JSON Validator" + tagline (e.g., "Your data never leaves this browser.") on left side, white bounding box border
- [ ] Add vaporwave ornamentation: decorative chevrons `›`, brackets `[ ]`, subtle border patterns
- [ ] Tune all colors for consistency: editor background, gutter, status badges, text, borders — should feel cohesive
- [ ] Ensure layout works at various viewport widths (desktop-first, but don't break on tablet/narrow)
- [ ] Test scrollbar appearance with large JSON payloads (1000+ lines)
- [ ] Review all microcopy for clarity

### Task 8: Accessibility pass
- [ ] Color contrast: verify all text meets 4.5:1 ratio, large text/UI elements meet 3:1 (use a contrast checker)
- [ ] Keyboard nav: Tab through gutter markers, Enter/Space triggers tooltip, Tab to magic fix button, Enter activates it
- [ ] Accessible names: magic fix button has `aria-label`, gutter markers have `aria-label` with the error message
- [ ] `aria-live="polite"` on status bar so screen readers announce state changes
- [ ] Confirm the only WCAG AA exception is the editor focus outline (intentional per PRD)
- [ ] Test with VoiceOver on macOS

### Task 9: GitHub Pages deployment
- [ ] Create `.github/workflows/deploy.yml`: trigger on push to `main`, `npm ci`, `npm run build`, deploy `dist/` to GitHub Pages
- [ ] Set `base` in `vite.config.ts` to the correct GitHub Pages path (repo name)
- [ ] Verify build produces correct static output

### Task 10: Final integration tests
- [ ] Paste valid JSON → status shows "Valid", no gutter markers
- [ ] Paste invalid JSON → status shows "Invalid", correct error count, gutter markers on correct lines
- [ ] Click magic fix → fixable issues resolved, summary message appears for 3s, counts update to reflect remaining issues
- [ ] Type into editor → status shows "Checking" immediately → after 1s debounce → result appears
- [ ] Empty editor → status shows "Empty"
- [ ] Verify no network requests during any operation (privacy requirement)

## Review
_(to be filled after implementation)_
