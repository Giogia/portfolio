# Agent notes — portfolio

## What this repo is

Static personal portfolio + print-ready CV for Giovanni Tommasi, deployed on GitHub Pages.

## Source of truth for agent-facing facts

Edit **`content/profile.json`**, then run:

```bash
npm run generate
```

That regenerates:

- `resume.md` — plain Markdown resume (prefer this for facts)
- `llms.txt` — crawler/agent index
- `dist/*.js` — precompiled site modules (from `*.jsx`)
- `index.html` agent profile block + JSON-LD (between markers)

## Visual site vs agent copy

- **Visual UI** lives in `*.jsx` + `styles.css` + `cv/Giovanni-Tommasi-CV.html` CSS/layout. Keep appearance stable unless asked to redesign.
- **Positioning / ATS / agent text** lives in `content/profile.json` → `resume.md` / `llms.txt` / JSON-LD.

## Local preview

```bash
npm install          # also enables husky pre-commit via prepare
npm run generate
npm run serve
# http://localhost:8080/
```

A **pre-commit hook** (`.husky/pre-commit`) runs `npm run generate` and restages `dist/*.js`, `resume.md`, `llms.txt`, and `index.html`.

## CV PDF

Download button serves `cv/Giovanni-Tommasi-CV.pdf`. Regenerate after HTML edits:

```bash
npm run pdf
```

## Crawler / agent fetch etiquette

Prefer a single fetch of `llms.txt` or `resume.md` / `content/profile.json` rather than rapid consecutive hits on the SPA. Those three files are intentionally lightweight and openly allowed in `robots.txt`. Aggressive rate limiting on GitHub Pages can surface as intermittent `PERMISSION_DENIED` under burst traffic — keep agent traffic polite.

## Do not

- Do not push unless the user asks.
- Do not switch back to Babel-in-browser or React development builds for production serving.
- Do not remove the crawlable `#agent-profile` block from `index.html`.
