# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Jason** (JSON Whisperer) is a client-side JSON validator. Privacy-first — all processing in the browser, no backend, no external APIs. Deploys to GitHub Pages.

- `readme.md` — Product requirements, UX spec, and design direction

## Current State

Fully implemented. All 10 tasks complete, 30/30 tests passing, build clean. Deploys to `https://jackbush.github.io/json-whisperer/`.

## Commands

```
npm run dev      # local dev server (Vite)
npm run build    # tsc type check + production build → dist/
npm test         # Vitest unit tests (run once)
npm run test:watch  # Vitest in watch mode
npm run preview  # serve dist/ locally
```

## Key Behaviors to Preserve

- Validates any JSON value (objects, arrays, strings, numbers, etc.) — not just `{}`
- Validation triggers **instantly on paste**, debounced ~1000ms on typing
- Status badge has exactly four states: Empty, Checking, Valid, Invalid
- Auto-fixable issues: trailing commas, single quotes, unquoted keys, comments, missing commas
- Line error indicators must be **keyboard accessible** (tabbable, tooltip on hover/focus)
- Main editor must **not** have a browser focus outline (known WCAG AA exception, intentional)
- "Magic fix" flow: click fix → summary message for 3s → revert; all counts update
- No network requests ever — enforce privacy constraint

## Deployment

GitHub Pages (`json-whisperer` repo) via GitHub Actions workflow. `vite.config.ts` base is set to `/json-whisperer/`. Static files only — `dist/` output.
