// Builds the site: src/ in, one real HTML file per route out, plus sitemap.xml.
// Output goes to the repository root because GitHub Pages serves it from there.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as config from './src/config.mjs';
import { SERVICES } from './src/services.mjs';
import { render } from './src/layout.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const read = f => readFileSync(join(ROOT, f), 'utf8');
const hash = f => createHash('sha256').update(read(f)).digest('hex').slice(0, 8);

const serviceList = (h, cls = '') => `<ul class="svc"${cls}>
${SERVICES.map((s, k) => `    <li><canvas class="sg" data-k="${k}" aria-hidden="true"></canvas><div><${h}><a href="/services/${s.slug}/">${s.name}</a></${h}><p>${s.lead}</p></div></li>`).join('\n')}
  </ul>`;

// {{name}} in a page is replaced with one of these
const PARTS = {
  'services-h2': serviceList('h2', ' style="margin-top:clamp(40px,6vw,90px)"'),
  'services-h3': serviceList('h3'),
  frameworks: config.REGULATORY_FRAMEWORKS.map(f => `<li>${f}</li>`).join(''),
  processor: config.FORM_PROCESSOR,
};

const servicePage = (s, k) => ({
  path: `/services/${s.slug}/`,
  title: `${s.title || s.name} | Synthesis`,
  description: s.description,
  body: `<main class="view solid">
  <p class="n"><a href="/services/">Services</a></p>
  <h1 class="ch">${s.name}</h1>
  <div class="demo" style="margin-top:clamp(40px,6vw,90px);align-items:start">
    <div>
      <p class="lead">${s.lead}</p>
${s.proof ? `      <div class="proof"><h2 class="n">${s.proofLabel || 'What we have done'}</h2><p>${s.proof}</p></div>\n` : ''}      <ul class="covers">${s.covers.map(c => `<li>${c}</li>`).join('')}</ul>
      <p class="out">You leave with <b>${s.leave}</b></p>
${s.caseStudy ? `      <p class="out">Case study <b><a href="/case-studies/#${s.caseStudy[0]}">${s.caseStudy[1]}</a></b></p>\n` : ''}      <a class="btn" href="/contact/" style="margin-top:28px">Bring us one question</a>
    </div>
    <canvas class="sg big" data-k="${k}" aria-hidden="true"></canvas>
  </div>
  <div class="more"><span class="n">Also</span>${SERVICES.filter(o => o !== s).map(o => `<a class="soft" href="/services/${o.slug}/">${o.name}</a>`).join('')}</div>
</main>`,
});

// a page file is a few "key: value" lines between --- marks, then HTML
const pageFile = f => {
  const m = read(`src/pages/${f}`).match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`src/pages/${f}: missing the --- block at the top`);
  const meta = Object.fromEntries(m[1].split('\n').map(l => { const i = l.indexOf(': '); return [l.slice(0, i), l.slice(i + 2)]; }));
  for (const k of ['path', 'title', 'description']) if (!meta[k]) throw new Error(`src/pages/${f}: missing "${k}"`);
  const body = m[2].replace(/\{\{([\w-]+)\}\}/g, (_, k) => { if (!(k in PARTS)) throw new Error(`src/pages/${f}: unknown {{${k}}}`); return PARTS[k]; });
  return { ...meta, body };
};

const pages = [...readdirSync(join(ROOT, 'src/pages')).filter(f => f.endsWith('.html')).map(pageFile), ...SERVICES.map(servicePage)]
  .sort((a, b) => a.path < b.path ? -1 : 1);

const v = { css: hash('assets/site.css'), js: hash('assets/site.js') };
for (const page of pages) {
  const out = join(ROOT, page.path, 'index.html');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, render(page, { services: SERVICES, v }));
}
writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p => `  <url><loc>${config.SITE}${p.path}</loc></url>`).join('\n')}
</urlset>
`);

console.log(`Built ${pages.length} pages and sitemap.xml`);
const todo = [
  !config.FORM_ENDPOINT && 'FORM_ENDPOINT is empty: the contact form cannot send yet',
  !config.BOOKING_URL && 'BOOKING_URL is empty: the booking button is hidden',
  !config.REGULATORY_CONFIRMED && 'REGULATORY_FRAMEWORKS is still marked unconfirmed',
].filter(Boolean);
if (todo.length) console.log(`\nStill to fill in, in src/config.mjs:\n${todo.map(t => `  - ${t}`).join('\n')}`);
