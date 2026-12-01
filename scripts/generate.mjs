#!/usr/bin/env node
/**
 * Generate agent-readable artifacts + precompile JSX → dist/*.js
 * Source of truth for agent docs: content/profile.json
 * Site UI modules remain the *.jsx sources (visual appearance unchanged).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import babel from '@babel/core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const profile = JSON.parse(
  fs.readFileSync(path.join(root, 'content', 'profile.json'), 'utf8')
);

function write(rel, body) {
  const abs = path.join(root, rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, body.endsWith('\n') ? body : body + '\n');
  console.log('wrote', rel);
}

function resumeMd(p) {
  const lines = [];
  lines.push(`# ${p.name}`);
  lines.push('');
  lines.push(`**${p.headline}** · ${p.location}`);
  lines.push('');
  lines.push(p.summary);
  lines.push('');
  if (p.seeking) lines.push(`**Looking for:** ${p.seeking}`);
  if (p.work_preferences) lines.push(`**Work preferences:** ${p.work_preferences}`);
  if (p.seeking || p.work_preferences) lines.push('');
  lines.push(`Email: ${p.contact.email}  `);
  lines.push(`Phone: ${p.contact.phone}  `);
  lines.push(`GitHub: ${p.contact.github}  `);
  lines.push(`LinkedIn: ${p.contact.linkedin}  `);
  lines.push(`Portfolio: ${p.site_url}  `);
  lines.push(`CV (HTML): ${p.cv_html}  `);
  lines.push(`CV (PDF): ${p.cv_pdf}`);
  lines.push('');
  lines.push('## Experience');
  lines.push('');
  for (const job of p.experience) {
    lines.push(`### ${job.company} — ${job.role}`);
    lines.push(`*${job.period}*`);
    lines.push('');
    for (const h of job.highlights) lines.push(`- ${h}`);
    lines.push('');
    lines.push(`Stack: ${job.stack.join(', ')}`);
    lines.push('');
  }
  lines.push('## Featured projects');
  lines.push('');
  for (const proj of p.featured_projects) {
    lines.push(`### ${proj.name} (${proj.year})`);
    lines.push(`- Problem: ${proj.problem}`);
    lines.push(`- Stack: ${proj.stack}`);
    lines.push(`- Outcome: ${proj.outcome}`);
    if (proj.url) lines.push(`- URL: ${proj.url}`);
    lines.push('');
  }
  lines.push('## Research & achievements');
  lines.push('');
  for (const r of p.research) {
    lines.push(`### ${r.title}`);
    lines.push(`*${r.kind}*`);
    lines.push('');
    lines.push(r.description);
    if (r.stack) lines.push(`Stack: ${r.stack.join(' · ')}`);
    if (r.url) lines.push(`URL: ${r.url}`);
    if (r.file) lines.push(`File: ${r.file}`);
    lines.push('');
  }
  lines.push('## Education');
  lines.push('');
  for (const e of p.education) {
    lines.push(`### ${e.school}`);
    lines.push(`*${e.degree}* · ${e.period}`);
    lines.push('');
    lines.push(e.details);
    lines.push('');
  }
  lines.push('## Skills');
  lines.push('');
  lines.push(`- Primary: ${p.skills.primary.join(', ')}`);
  lines.push(`- Design systems: ${p.skills.design_systems.join(', ')}`);
  lines.push(`- Backend & data: ${p.skills.backend_data.join(', ')}`);
  lines.push(`- Media & creative: ${p.skills.media_creative.join(', ')}`);
  lines.push(`- AI / ML (supporting): ${p.skills.ai_ml_supporting.join(', ')}`);
  lines.push(`- Other: ${p.skills.other.join(', ')}`);
  lines.push('');
  return lines.join('\n');
}

function llmsTxt(p) {
  return [
    `# ${p.name}`,
    '',
    `> ${p.headline}`,
    '',
    p.summary,
    '',
    '## Looking for',
    p.seeking || '',
    '',
    '## Work preferences',
    p.work_preferences || '',
    '',
    '## Contact',
    `- Email: ${p.contact.email}`,
    `- GitHub: ${p.contact.github}`,
    `- LinkedIn: ${p.contact.linkedin}`,
    `- Location: ${p.location}`,
    '',
    '## Prefer these files (fetch sparingly; keep concurrent requests low)',
    `- [Markdown resume](${p.resume_md}): plain-text CV for agents and ATS`,
    `- [HTML CV](${p.cv_html}): print-ready curriculum vitae`,
    `- [PDF CV](${p.cv_pdf}): downloadable curriculum vitae`,
    `- [Structured profile](${p.site_url}content/profile.json): machine-readable source`,
    `- [Portfolio](${p.site_url}): visual site (React SPA; prefer resume.md for facts)`,
    '',
    '## Experience (short)',
    ...p.experience.map(
      (j) => `- ${j.period_display}: ${j.role} @ ${j.company} — ${j.highlights[0]}`
    ),
    '',
    '## Featured projects',
    ...p.featured_projects.map(
      (proj) =>
        `- ${proj.name} (${proj.year}): ${proj.outcome}${proj.url ? ` — ${proj.url}` : ''}`
    ),
    '',
    '## Primary skills',
    p.skills.primary.join(', '),
    '',
    '## Optional',
    `- Tags: ${p.tags.join(', ')}`,
    `- Availability: ${p.availability}`,
    '',
  ].join('\n');
}

function agentStaticHtml(p) {
  const jobLis = p.experience
    .map(
      (j) => `      <li><strong>${j.company}</strong> — ${j.role} (${j.period_display}): ${j.highlights[0]}</li>`
    )
    .join('\n');
  const projLis = p.featured_projects
    .map((proj) => {
      const link = proj.url
        ? `<a href="${proj.url}">${proj.name}</a>`
        : proj.name;
      return `      <li>${link} (${proj.year}) — ${proj.problem} Stack: ${proj.stack}. Outcome: ${proj.outcome}</li>`;
    })
    .join('\n');

  return `<!-- generated by scripts/generate.mjs — do not edit by hand -->
<section id="agent-profile" class="agent-profile" aria-label="Machine-readable profile">
  <h1>${p.name}</h1>
  <p><strong>${p.headline}</strong> · ${p.location}</p>
  <p>${p.summary}</p>
  <h2>Looking for</h2>
  <p>${p.seeking || ''}</p>
  <h2>Work preferences</h2>
  <p>${p.work_preferences || ''}</p>
  <h2>Contact</h2>
  <ul>
    <li>Email: <a href="mailto:${p.contact.email}">${p.contact.email}</a></li>
    <li>GitHub: <a href="${p.contact.github}">${p.contact.github_label}</a></li>
    <li>LinkedIn: <a href="${p.contact.linkedin}">${p.contact.linkedin_label}</a></li>
    <li>Resume (Markdown): <a href="resume.md">resume.md</a></li>
    <li>CV (HTML): <a href="cv/Giovanni-Tommasi-CV.html">Giovanni-Tommasi-CV.html</a></li>
    <li>CV (PDF): <a href="cv/Giovanni-Tommasi-CV.pdf">Giovanni-Tommasi-CV.pdf</a></li>
    <li>Profile JSON: <a href="content/profile.json">content/profile.json</a></li>
    <li>llms.txt: <a href="llms.txt">llms.txt</a></li>
  </ul>
  <h2>Experience</h2>
  <ul>
${jobLis}
  </ul>
  <h2>Featured projects</h2>
  <ul>
${projLis}
  </ul>
  <h2>Skills</h2>
  <p>${p.skills.primary.join(', ')}</p>
</section>
`;
}

function jsonLd(p) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: p.name,
    jobTitle: p.role_short,
    // summary already embeds work_preferences; append seeking once for agents
    description: [p.summary, p.seeking].filter(Boolean).join(' '),
    url: p.site_url,
    email: p.contact.email,
    telephone: p.contact.phone,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Milan',
      addressCountry: 'IT',
    },
    sameAs: p.same_as,
    knowsAbout: p.skills.primary,
    alumniOf: p.education.map((e) => ({
      '@type': 'CollegeOrUniversity',
      name: e.school,
    })),
    hasCredential: p.featured_projects.slice(0, 3).map((proj) => ({
      '@type': 'CreativeWork',
      name: proj.name,
      description: proj.outcome,
      url: proj.url || p.site_url,
      dateCreated: proj.year,
    })),
  };
}

function compileJsx() {
  const sources = [
    'data.jsx',
    'chrome.jsx',
    'top-sections.jsx',
    'bottom-sections.jsx',
    'app.jsx',
  ];
  const outDir = path.join(root, 'dist');
  fs.mkdirSync(outDir, { recursive: true });

  for (const src of sources) {
    const code = fs.readFileSync(path.join(root, src), 'utf8');
    const result = babel.transformSync(code, {
      filename: src,
      presets: [
        [
          '@babel/preset-react',
          { runtime: 'classic', development: false },
        ],
      ],
      babelrc: false,
      configFile: false,
      compact: true,
    });
    const outName = src.replace(/\.jsx$/, '.js');
    // Wrap each file in an IIFE so top-level const/let (e.g. useState) don't
    // collide across classic <script> tags in the shared script environment.
    const wrapped = `(function () {\n${result.code}\n})();\n`;
    fs.writeFileSync(path.join(outDir, outName), wrapped);
    console.log('compiled', src, '→', `dist/${outName}`);
  }
}

const ld = JSON.stringify(jsonLd(profile), null, 2);
const agent = agentStaticHtml(profile).trimEnd();

write('resume.md', resumeMd(profile));
write('llms.txt', llmsTxt(profile));
compileJsx();

function patchIndex() {
  const indexPath = path.join(root, 'index.html');
  let html = fs.readFileSync(indexPath, 'utf8');
  html = html.replace(
    /<!-- AGENT_PROFILE_START -->[\s\S]*?<!-- AGENT_PROFILE_END -->/,
    `<!-- AGENT_PROFILE_START -->\n${agent}\n  <!-- AGENT_PROFILE_END -->`
  );
  html = html.replace(
    /<!-- JSON_LD_START -->[\s\S]*?<!-- JSON_LD_END -->/,
    `<!-- JSON_LD_START -->\n  <script type="application/ld+json">\n${ld}\n  </script>\n  <!-- JSON_LD_END -->`
  );
  fs.writeFileSync(indexPath, html.endsWith('\n') ? html : html + '\n');
  console.log('patched index.html agent profile + JSON-LD');
}

patchIndex();
console.log('generate complete');
