# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Jason** (JSON Whisperer) is a client-side JSON validator. Privacy-first — all processing in the browser, no backend, no external APIs. Deploys to GitHub Pages.

- `readme.md` — Product requirements, UX spec, and design direction
- `tasks/todo.md` — Build plan with stack decisions, architecture, and task breakdown

## Current State

Pre-implementation. The project has a PRD and a detailed build plan but no code yet. Stack is decided: Vite + vanilla TypeScript + CodeMirror 6 + `jsonc-parser` + Vitest. No `package.json` exists yet — Task 1 (scaffolding) is the starting point.

## Commands

> Update this section once the project is scaffolded (Task 1).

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

GitHub Pages via GitHub Actions workflow. Static files only.
