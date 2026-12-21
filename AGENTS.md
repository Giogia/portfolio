# Agent Rules — Giovanni Tommasi Portfolio

## Purpose & Target Positioning

Static personal portfolio + print-ready CV for Giovanni Tommasi (`https://giogia.github.io/portfolio/`), restructured for **Google / Big Tech UX Engineer (UXE), Design Engineer, and Product SWE** roles.

## Stack & Deployment

- **Target stack:** Vite + React + TypeScript static SPA deployed on GitHub Pages (`base: '/portfolio/'`), migrating cleanly from the legacy Babel-precompiled `*.jsx` + vendored React UMD setup.
- **Local preview:** `http://localhost:8080/` (keep port `8080` in Vite dev/preview config to match current workflow).
- **Pre-commit & agent artifacts:** Preserve `resume.md`, `llms.txt`, `robots.txt`, and the crawlable `#agent-profile` + JSON-LD block in `index.html`. Do not switch back to Babel-in-browser or React development builds in production.
- **CV PDF:** `cv/Giovanni-Tommasi-CV.pdf` (regenerated via `npm run pdf` until superseded by `/cv` print flow in PR 6).

## Credit & Scope Discipline

- Work in **strict small PR slices** following [`PORTFOLIO_PLAN.md`](./PORTFOLIO_PLAN.md). Complete one PR at a time and pause for approval at gates.
- **Do NOT scan** `node_modules`, `dist`, `.lighthouse`, or unrelated directories.
- **Do NOT install** new npm packages unless explicitly justified in `PORTFOLIO_PLAN.md` and approved for that PR.
- Keep components **modular and concise (< ~200 lines each)**.

## Visual, Motion & Accessibility Standards

- **Design tokens:** Preserve the warm paper / near-black editorial palette (`--paper`, `--ink`, `--tonal-1..3`, `--glass`) and `Space Grotesk` + `JetBrains Mono` typography from `design-system.html` and `styles.css`.
- **WCAG AA contrast:** All text, UI controls, and Koto-inspired Tech Brick category backgrounds + monocolor SVG icons must meet WCAG AA contrast (≥ 4.5:1 normal text, ≥ 3:1 large text / UI icons).
- **Reduced motion:** Every CSS animation, scroll reveal, Tech Brick mosaic/wave, and WebGL canvas MUST respect `@media (prefers-reduced-motion: reduce)` with a clean static fallback.
- **Accessible letter-swaps:** Inline `BrickWord` glyph replacements must expose the full plain-text word via `aria-label` (with decorative SVG bricks marked `aria-hidden="true"`).
- **Click-to-activate heavy embeds:** Live demos/iframes and WebGL showcases must never block initial paint; load lazily or on click.

## Single-Source Data Layer

- Keep all profile, Tech Brick, and project data in typed static JSON files (`public/data/profile.json`, `public/data/bricks.json`, `public/data/projects.json`, copied to `dist/data/` on build).
- One source of truth powers: (1) portfolio UI, (2) printable 1-page `/cv` route, (3) agent-facing `resume.md` / `llms.txt` / JSON-LD, and (4) a future read-only portfolio MCP server (`list_projects`, `get_project_case_study`, `filter_by_skill`, `get_cv_profile`).

## Strict NDA Rule — Fankee

- For all **Fankee** work (mobile app, website, artist experiences): describe **publicly visible functionality and generic role/ownership only**.
- **NEVER** include internal product/architecture decisions, private/unpublished metrics, revenue/business figures, or proprietary code/infrastructure details.

## Git & Etiquette

- **Do not push** unless the user explicitly asks.
- Keep crawler/agent traffic polite (prefer single reads of `llms.txt` or `resume.md`).
