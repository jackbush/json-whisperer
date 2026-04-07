# JSON Whisperer

A fast, private JSON validator. Paste JSON, get instant feedback. Nothing leaves your browser.

## What it does

- Validates any JSON value (objects, arrays, strings, numbers, booleans, null)
- Shows error indicators per line with tooltips describing what's wrong
- Highlights the specific characters causing issues where confident
- Attempts to auto-fix common problems with one click: trailing commas, comments, single-quoted strings, unquoted keys

## Stack

Vanilla TypeScript + Vite + CodeMirror 6 + `jsonc-parser`. No framework or backend.

## Running locally

```
npm install
npm run dev
npm test        # unit tests
npm run build   # production build → dist/
```
