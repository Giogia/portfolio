# Portfolio Restructuring Plan

**Goal:** Restructure Giovanni Tommasi's portfolio (`http://localhost:8080/` → `https://giogia.github.io/portfolio/`) for **Google / Big Tech UX Engineer (UXE), Design Engineer, and Product SWE** roles, featuring a Koto AWS-inspired **Tech Brick** system, a Prototype Lab to choose the winning layout, a single-source static JSON data layer (ready for `/cv` and a future read-only MCP server), and strict Fankee NDA compliance.

---

## Phased PR Roadmap

### PR 0 — Repo Audit & Scaffolding *(Current Turn)*
- Read-only audit of current stack, router, dependencies, and existing tokens in `design-system.html` and `styles.css`.
- Create/update [`AGENTS.md`](./AGENTS.md) and [`PORTFOLIO_PLAN.md`](./PORTFOLIO_PLAN.md).
- No application code modified. Output concise audit + exact PR 1 file-level plan and pause for approval.

### PR 1 — Vite + React + TS Bootstrap & Complete `/design-system` Tokens
- Migrate build/dev tooling to **Vite + React + TypeScript** (port `8080`, `base: '/portfolio/'`, GitHub Pages SPA fallback `404.html` or HashRouter/BrowserRouter strategy) while preserving `#agent-profile`, JSON-LD, `llms.txt`, and `resume.md`.
- Extract and complete the design tokens in `src/styles/tokens.css` (preserving light/dark editorial paper/ink/tonal/glass/radius/easing tokens and `Space Grotesk` + `JetBrains Mono` typography from `design-system.html`) and add **WCAG AA Tech Brick category color tokens** (`frontend`, `graphics`, `systems`, `ai`, `design`, `mobile`).
- Build the live `/design-system` route showcasing color swatches, typography scale, spacing/radii, tonal surfaces, contrast checks, and light/dark theme toggle.

### PR 2 — Tech Brick Library (`TechBrick`, Icon Registry, `BrickWord`, `BrickMosaic`)
- Build the modular Koto AWS-inspired 1:1 squared **Tech Brick** component (`src/components/bricks/TechBrick.tsx`) with centered **monocolor SVG icons** (`src/components/bricks/iconRegistry.tsx` — React, TypeScript, JavaScript, WebGL, Python, Swift, Figma, Node, GraphQL, PyTorch, Tailwind, Storybook, etc.) on saturated WCAG AA category fills.
- Build **`BrickWord.tsx`** for inline typographic letter-swaps with accessible `aria-label` on the word and `aria-hidden="true"` on visual glyphs.
- Build **`BrickMosaic.tsx`** for pixel-art / wave mosaics & subtle hover/scroll animations, fully respecting `prefers-reduced-motion`.
- Support **3 intensity modes** (`subtle` | `hero-loud` | `full-system`) via React context/CSS data attribute (`data-brick-intensity`), plus interactive click-to-filter callbacks.
- Add an interactive Tech Brick playground section to `/design-system`.

### PR 3 — Canonical TypeScript Schema & Mock JSON Dataset
- Define `src/data/schema.ts` with canonical TypeScript interfaces (`ProfileData`, `TechBrickDef`, `ProjectCaseStudy`, `ShowcaseModule`, `McpContractHints`).
- Create static single-source JSON files in `public/data/` (copied verbatim to `dist/data/` by Vite):
  - `public/data/bricks.json` — full Tech Brick catalog with categories, icon keys, labels, and contrast-verified tokens.
  - `public/data/profile.json` — canonical profile, experience (Fankee NDA-safe), education, skills, links.
  - `public/data/projects.json` — 4 realistic Phase 1 mock case studies:
    1. **Fankee** (public web/mobile fan platform — strictly NDA-safe, generic role/ownership only)
    2. **App Store iOS App** (native Swift showcase card mock)
    3. **MSc Thesis — Neural Scene Rendering** (video presentation player mock)
    4. **Interactive WebGL Room / Graphics Demo** (click-to-activate live iframe/WebGL mock)
- Add lightweight typed loader hooks (`src/data/usePortfolioData.ts`) and keep `scripts/generate.mjs` synced with `public/data/profile.json` for `resume.md` / `llms.txt`.

### PR 4 — Prototype Lab (`/proto/editorial`, `/proto/spatial`, `/proto/bento`)
- Build 3 distinct, lightweight layout prototypes powered by the PR 3 mock JSON + PR 2 Tech Bricks:
  - `/proto/editorial` — **Editorial Index & Hover Previews** (inspired by Billie Duvalle & Lou Perez).
  - `/proto/spatial` — **Interactive WebGL / Spatial Canvas** (inspired by Kirk Sinner & Rec, with `prefers-reduced-motion` static fallback).
  - `/proto/bento` — **Modular Brick-Grid / Bento Explorer** (inspired by Gaspar + Koto AWS blocks, with click-to-filter Tech Bricks).
- Add a floating **Prototype Control Bar** to switch between `/proto/editorial`, `/proto/spatial`, `/proto/bento`, toggle brick intensity (`subtle` | `hero-loud` | `full-system`), and toggle light/dark theme.
- **Human Decision Gate:** Review all 3 prototypes on `http://localhost:8080/` and pick the winning layout + brick intensity before PR 5.

### PR 5 — Promote Winner to `/` & Interactive Showcase Modules
- Promote the chosen prototype layout to `/` and delete unused `/proto/*` routes and control bar.
- Build modular (< 200 lines each) project case study showcase components:
  - `LiveDemoFrame.tsx` (click-to-activate iframe/demo so initial load stays fast)
  - `ThesisVideoPlayer.tsx` (accessible presentation player with chapters/poster)
  - `AppStoreShowcase.tsx` (App Store badge, device frame, capabilities summary)
  - `EngineeringBreakdown.tsx` (UXE/SWE architecture, interaction craft, and trade-offs)
- Connect Tech Brick click-to-filter across the portfolio index.

### PR 6 — Printable 1-Page `/cv` Route & MCP Static JSON Verification
- Build `/cv` route rendering a crisp, print-optimized 1-page condensed CV directly from `public/data/profile.json` + `projects.json` (`@media print` rules, clean PDF export).
- Verify `dist/data/*.json` static output against the planned read-only portfolio MCP server contract (`list_projects`, `get_project_case_study`, `filter_by_skill`, `get_cv_profile`).
- Run build, contrast, reduced-motion, and GitHub Pages base-path checks.

### PR 7+ — Phase 2 Real Project Hydration (One Project per PR)
- Replace mock entries in `public/data/projects.json` with real assets, demos, thesis video, App Store metadata, and NDA-safe Fankee copy — **one project per PR**.

---

## Justified Minimal Packages (PR 1–PR 4)

| Package | Type | PR | Why it is needed |
| :--- | :--- | :--- | :--- |
| `vite`, `@vitejs/plugin-react` | devDep | PR 1 | Replaces ad-hoc Babel-to-UMD script with fast HMR, TS bundling, `public/data/` → `dist/data/` copy, and GitHub Pages `base` support. |
| `typescript`, `@types/react`, `@types/react-dom` | devDep | PR 1 | Required for typed design tokens, Tech Brick props, and canonical `schema.ts`. |
| `react`, `react-dom` | dep | PR 1 | Replaces vendored UMD globals with tree-shaken ESM React 18/19. |
| `react-router-dom` | dep | PR 1 | Client-side routing for `/`, `/design-system`, `/proto/*`, and `/cv` (supports `HashRouter` or `BrowserRouter` with GH Pages fallback). |

*No heavy UI frameworks, CSS-in-JS runtimes, or animation libraries are needed in PR 1–PR 4 (native CSS custom properties + lightweight WebGL2 / canvas for `/proto/spatial`).*
