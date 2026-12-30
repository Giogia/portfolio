# Design System — Giovanni Tommasi Portfolio

Single-source specification extracted verbatim from the live `/design-system` implementation (`src/styles/tokens.css`, `src/styles/base.css`, `src/pages/design-system/*`, and `src/components/bricks/*`).

---

## 01. Principles

- **Editorial product craft:** Name and work lead; bold typographic hierarchy carries structure without boxes or heavy chrome.
- **Monochrome fixed chrome, chroma for motion:** Fixed UI surfaces remain strictly warm paper / near-black ink (`--paper`, `--paper-2`, `--tonal-1..3`, `--ink`, `--muted`). Saturated Tech Brick tokens appear only inside live kinetic animations, palette swatches, and product media.
- **Borderless first:** Separate content using vertical breath and flat tonal fills — no structural divider lines, card borders, or drop shadows. Reserve frosted glass strictly for the floating `.glass-bar` control bar.
- **Accessibility & contrast:** All Tech Brick background/foreground pairs target WCAG AA+ contrast (≥ 5.2:1). Inline `BrickWord` replacements expose the full plain text via `aria-label` with decorative bricks marked `aria-hidden="true"`.
- **Reduced motion:** Every CSS transition, keyframe, scroll reveal, `KineticBrickStage`, `BrickWord`, `TechBrick` cycle, `TiledMediaCanvas`, and `ReactiveCursor` respects `@media (prefers-reduced-motion: reduce)` with a clean static fallback.

---

## 02. Color Surfaces (Light / Dark)

Controlled via `:root` / `[data-theme='light']` and `[data-theme='dark']`:

| Token | Light | Dark | Role |
| :--- | :--- | :--- | :--- |
| `--paper` | `#faf9f6` | `#0a0a0a` | Primary page canvas |
| `--paper-2` | `#f3f1eb` | `#121212` | Alternate tonal surface |
| `--ink` | `#141414` | `#f3f0e8` | Primary text & active fill |
| `--muted` | `rgba(20, 20, 20, 0.62)` | `rgba(243, 240, 232, 0.68)` | Secondary text & metadata |
| `--tonal-1` | `#f4f2ec` | `#121212` | Subtle panel fill |
| `--tonal-2` | `#e5e1d6` | `#1a1a1a` | Hover / elevated tonal fill |
| `--tonal-3` | `#d8d3c7` | `#242424` | Strongest flat tonal step |
| `--glass` | `rgba(228, 224, 214, 0.55)` | `color-mix(in srgb, var(--paper) 72%, rgba(243, 240, 232, 0.1))` | Floating `.glass-bar` only |
| `--focus` | `#141414` | `#f3f0e8` | `2px solid` `:focus-visible` ring |

---

## 03. Tech Brick Tokens & Multi-Color Palettes

### 16 Color Tokens (`--brick-<id>-bg` / `--brick-<id>-fg`)

High-luminance tones pair with `#0a0a0a` ink; deep anchor tones pair with `#f4f1ea` chalk.

| Token ID | Label | Tile BG | Icon / Ink FG | Role |
| :--- | :--- | :--- | :--- | :--- |
| `obsidian` | Midnight Navy | `#013357` | `#F5F3EF` | Deep thermal shadow |
| `deep-espresso` | Deep Espresso | `#211B14` | `#F5F3EF` | Warm dark ground |
| `plum-maroon` | Deep Violet | `#580E98` | `#F5F3EF` | Ultraviolet shadow |
| `moss-olive` | Deep Olive | `#3B4400` | `#F5F3EF` | Dark olive field |
| `forest-moss` | Forest Moss | `#3A601F` | `#F5F3EF` | Botanical midtone |
| `petrol-teal` | Petrol Teal | `#227487` | `#F5F3EF` | Industrial slate-teal |
| `cobalt-ink` | Electric Blue | `#0578FF` | `#0A0A0A` | Core blue field |
| `cyan-pulse` | Periwinkle Sky | `#5F95F0` | `#0A0A0A` | Pastel sky band |
| `electric-violet` | Pastel Orchid | `#D27DE3` | `#0A0A0A` | Pastel thermal orchid |
| `bubble-pink` | Pastel Blossom | `#FE7AAA` | `#0A0A0A` | Pastel pink highlight |
| `crimson-core` | Deep Rust | `#A6360D` | `#F5F3EF` | Burnt copper midtone |
| `aws-tangerine` | Vivid Orange | `#FF6200` | `#0A0A0A` | High-energy orange pop |
| `sun-amber` | Vivid Gold | `#F3C300` | `#0A0A0A` | Thermal yellow highlight |
| `warm-tan` | Warm Stone | `#7E7A72` | `#0A0A0A` | Neutral studio ground |
| `volt-lime` | Neon Lime | `#6EE750` | `#0A0A0A` | High-energy lime pop |
| `chalk` | Warm Chalk | `#F5F3EF` | `#0A0A0A` | Editorial paper bridge |

### 7 Unified Color Combinations (`BRICK_TRIADS` & `TILED_PALETTES`)

Single registry in `brickPalettes.ts` — every combination works across `TechBrick`, `KineticBrickStage`, `BrickWord`, and `TiledMediaCanvas`:

| Palette ID | UI Label | Color Stops |
| :--- | :--- | :--- |
| `cascade` | Cascade | `obsidian`, `petrol-teal`, `cyan-pulse`, `electric-violet`, `aws-tangerine`, `warm-tan` |
| `ultraviolet` | Ultraviolet | `plum-maroon`, `cobalt-ink`, `forest-moss`, `aws-tangerine`, `bubble-pink`, `volt-lime` |
| `olive-thermal` | Olive Thermal | `moss-olive`, `plum-maroon`, `cyan-pulse`, `bubble-pink`, `aws-tangerine`, `volt-lime` |
| `indigo-gold` | Indigo & Gold | `obsidian`, `plum-maroon`, `cobalt-ink`, `forest-moss`, `bubble-pink`, `sun-amber` |
| `studio-stone` | Studio Stone | `warm-tan`, `deep-espresso`, `crimson-core`, `electric-violet`, `volt-lime`, `aws-tangerine` |
| `aws-deployed` | Thermal Indigo | `obsidian`, `cobalt-ink`, `electric-violet`, `bubble-pink`, `aws-tangerine`, `sun-amber`, `volt-lime` |
| `earth-volt` | Khaki & Prism | `deep-espresso`, `moss-olive`, `warm-tan`, `aws-tangerine`, `bubble-pink`, `electric-violet` |

---

## 04. Typography

Two intentional faces — **no Inter**:
- Display & body: `Space Grotesk` (`--f-display`, `--f-body`)
- Indexes & metadata: `JetBrains Mono` (`--f-mono`)

| Level | Spec | Tokens / Class |
| :--- | :--- | :--- |
| **Level 01 · Display** | `Space Grotesk 700` · `-0.035em` · `0.96–0.98` leading | `--text-hero` (`clamp(3.25rem, 11vw, 7.5rem)`), `--text-display` (`clamp(2.25rem, 5.8vw, 4rem)`), `.koto-stat` (`clamp(2.75rem, 6.5vw, 5.25rem)`, `tabular-nums`) |
| **Level 02 · Body** | `Space Grotesk 400` · `16–18px` (`--text-base`) · `62ch` measure · `1.58` leading | `.ds-prose`, `.ds-lead` (`--text-xl`) |
| **Level 03 · Mono / Meta** | `JetBrains Mono 500` · `12px` (`0.75rem`) · uppercase · `+0.06em` | `.mono`, `.koto-stat-caption`, `.koto-tag` |

---

## 05–07. Space, Materials & Corner Radii

- **Space & rhythm:**
  - Layout max width: `--maxw: 1120px` (`--maxw-wide: 1440px`)
  - Horizontal gutter: `--gutter: clamp(20px, 4vw, 64px)`
  - Section padding (`.ds-band`): `clamp(80px, 12vh, 144px) 0`
  - Tech Bricks internal spacing (`#tech-bricks .comp-stack`): `clamp(72px, 10vh, 112px)`
  - Mobile hero (`<= 900px`): `.ds-main { padding-top: 116px; }`, `.ds-hero { min-height: calc(100svh - 116px); min-height: calc(100dvh - 116px); justify-content: center; }`
- **Materials:** Flat tonal elevation only (`--tonal-1`, `--tonal-2`, `--tonal-3`); backdrop glass (`blur(18px) saturate(1.15)`) exclusively on `.glass-bar`.
- **Corner radii:**
  - `0px` (`--brick-radius`) — Tech Bricks, media frames, buttons (`.btn`), work rows, tonal panels, and section cards.
  - `4px` / `8px` / `16px` — Secondary micro, control, and panel surfaces (`--radius-4`, `--radius-8`, `--radius-16`).
  - `999px` (`--radius-pill`) / `18px–22px` — Floating `.glass-bar` and `.seg` pill controls only.

---

## 08. Motion

- **Curve & durations:** `--ease: cubic-bezier(0.22, 1, 0.36, 1)` · `--dur-fast: 180ms` · `--dur-base: 320ms` · `--dur-slow: 650ms`.
- **Three motion verbs:**
  1. **Hover lift:** Subtle vertical translate (`-2px` to `-6px`) on buttons and swatches.
  2. **Tonal shift:** Flat background step + `padding-left` slide on index rows (`20px → 24px`).
  3. **Directional step:** 6-axis monocolor SVG logo transitions inside live Tech Bricks (`from-right`, `from-bottom`, `from-left`, `from-top`, `iris-wipe`, `flip-spin`).

---

## 09. Tech Brick Library (`src/components/bricks/*`)

- **`TechBrick` sizes:** Sharp `1:1` squares (`border-radius: 0`), SVG centered at `60%`.
  - `sm`: `32px` · `md`: `48px` · `lg`: `64px` · `xl`: `96px`
  - `inline`: `1cap` (`0.72em` fallback), `display: inline-block; vertical-align: baseline; margin-inline: 0.06em;` with `position: absolute; inset: 0; margin: auto;` SVG so tiles sit flush on cap-height/baseline.
- **14 real monocolor SVG icon IDs (`brickIcons.tsx`):** `react`, `typescript`, `javascript`, `vite`, `css`, `figma`, `webgl`, `threejs`, `canvas`, `python`, `pytorch`, `ai`, `swift`, `node`.
- **`KineticBrickStage`:** Deterministic wave patterns — `staircase`, `conveyor-4x3`, and `harmonic-bar` (dynamic `minHeight = Math.ceil(unitPx * 2.8 * 1.14)` to prevent top whitespace and jitter).
- **`BrickWord`:** Zero-jitter `typewriter` (leading brick cursor + hidden sizer) and full-word `wave` sweep; supports `hoverMode="wave" | "replay" | "none"` and click-to-replay.
- **`TiledMediaCanvas` & `PixelArtFrame`:** Quantizes procedural scenes (`diagonal-wave`, `torus-gear`, `tower-scroll`, `component-blocks`), images, or video into stamped square Tech Bricks (`24px` Macro, `15px` Medium) or ASCII glyphs (`8px` Fine) using the same 7 unified palettes derived from `BRICK_TRIAD_LIST`. Uses `Math.round` row/column counts so tiles stay `1:1` square at any aspect ratio.

---

## 10. Reactive Cursor (`Desktop only`)

Hidden automatically under `@media (max-width: 720px), (hover: none) and (pointer: coarse)` and `prefers-reduced-motion: reduce`. All 8 modes:

| Mode | Shape / Behavior | Target |
| :--- | :--- | :--- |
| `Default` | `34px` ring + `5px` dot | Idle canvas |
| `Lens` | `108px` circle, `cursor: text` (native I-beam for highlighting), linear planar SVG `feDisplacementMap` (`scale="7"`) flat zoom | Body prose |
| `Difference` | `72px` ring (`2px` stroke) + `8px` dot, `mix-blend-mode: difference` | Display titles |
| `Surface` | `140px` soft ring, `mix-blend-mode: difference` | Cards & panels |
| `Action` | Squared `0px` ring, `1px` soft border (`rgba(255,255,255,0.55)`), transparent fill, native `cursor: pointer` hand, magnetic snap + subtle `translate3d` pull (`[data-magnetic]`) | Buttons & CTAs |
| `Link` | `48px` soft tinted ring | Inline links |
| `Row` | `160×3px` pill bar, `mix-blend-mode: difference` | Work index rows |
| `Chip` | `28px` ring (`2px` stroke) | Toolbar & controls |

---

## 11–12. Starter Components & Live Frames

- **Navigation & controls:** `.glass-bar` (floating pill toolbar) wrapping `.seg` groups (`padding: 6px; gap: 6px; border-radius: 20px;` standalone; `12px / 8px / 22px` on mobile; `3px` compact inside `.glass-bar`).
- **Work index:** `.work-list` (`display: grid; gap: 18px;`) of `.work-row` (`72px minmax(0, 1fr) auto`, collapsing cleanly on mobile) with `.work-row__meta` stacking eyebrow label above `.tile-cluster`.
- **CTAs:** Squared `.btn` (`--ink` fill), `.btn.ghost` (`--paper-2` fill), and `.btn--sm` (`padding: 13px 18px; line-height: 1.2;` matching `.seg` height on desktop).
- **Live device frames:** `.device` (`.phone` / `.desktop`) on `var(--tonal-1)` with `padding: 10px`, flush `.device-chrome` (`padding: 0`) placing a single cycling `TechBrick size="sm"` left of the `.url` link.
- **Footer:** `.ds-footer` with `.ds-footer__text` and full-width `.ds-footer__banner` (`TiledMediaCanvas`, `24 / 5` desktop, `12 / 5` mobile for square tiles).
