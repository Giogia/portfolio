# Portfolio — Giovanni Tommasi

Personal portfolio site for **Giovanni Tommasi**, Product & Design Engineer (Milan, IT).

**Live:** https://giogia.github.io/portfolio/

## About

A single-page portfolio covering work, experience, stack, photography, video and
music, plus a downloadable CV. Designed in [Claude Design](https://claude.ai/design)
and deployed as a static site on GitHub Pages.

Agent- and ATS-friendly text lives alongside the visual site:

- [`resume.md`](resume.md) — plain Markdown resume
- [`llms.txt`](llms.txt) — crawler / LLM index
- [`content/profile.json`](content/profile.json) — structured source of truth

## Stack

- **React 18** (local production UMD in `vendor/`) — JSX precompiled to `dist/` (no Babel in the browser)
- Custom **WebGL** hero background (`faulty-terminal.js`)
- Live **Instagram** (lazy-loaded), **YouTube** and **iTunes preview** embeds
- Print-ready CV on a `<doc-page>` web component, exported to PDF

## Structure

```
index.html              Entry (meta, JSON-LD, crawlable agent profile, React shell)
styles.css              Site styles
faulty-terminal.js      WebGL hero background
app.jsx / *.jsx         UI sources (edit these)
dist/*.js               Precompiled modules (npm run generate)
content/profile.json    Agent/ATS source of truth
resume.md / llms.txt    Generated text artifacts
vendor/                 Local React production builds
assets/                 Portrait, logos, tool icons, document PDFs
cv/
  Giovanni-Tommasi-CV.html   CV source (semantic HTML, same visual design)
  Giovanni-Tommasi-CV.pdf    CV export for the Download button
  doc-page.js                Paged-document web component
```

## Develop locally

```bash
npm install          # installs deps + enables husky pre-commit
npm run generate     # refresh dist/, resume.md, llms.txt, index agent block
npm run serve        # http://localhost:8080/
# or: npm run dev
```

Commits run `npm run generate` automatically via `.husky/pre-commit` and restage generated files.

Serve over HTTP (not `file://`) so modules and CV assets load correctly.

### How to verify enhancements

| Check | URL / action |
| --- | --- |
| Visual site unchanged | http://localhost:8080/ — hero, about, work, photos, video, music |
| Semantic CV | http://localhost:8080/cv/Giovanni-Tommasi-CV.html — same look; View Source for `<main>`, `<h2>`, `<article>` |
| Markdown resume | http://localhost:8080/resume.md |
| Agent index | http://localhost:8080/llms.txt |
| Profile JSON | http://localhost:8080/content/profile.json |
| Crawlable HTML | View Source on `/` — `#agent-profile` + `application/ld+json` |
| No Babel in network | DevTools → Network: no `@babel/standalone`; scripts from `vendor/` + `dist/` |
| Instagram lazy load | Network: `embed.js` should appear only after scrolling near Photos |
| PDF download | About → Download CV |

Disable JS briefly (or `curl -s localhost:8080/ | head`) to confirm the agent profile text is still in the HTML.

## CV download

The **Download CV** button serves `cv/Giovanni-Tommasi-CV.pdf`. After editing the HTML:

```bash
npm run pdf
```

Or the Chrome headless command documented previously in git history.

## Agent workflow

See [`AGENTS.md`](AGENTS.md). Prefer editing `content/profile.json` then `npm run generate` for factual / positioning updates that should stay in sync across `resume.md`, `llms.txt`, and JSON-LD.
