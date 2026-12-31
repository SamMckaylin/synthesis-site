// Checks the built site. Run after `npm run build`; exits 1 on any problem.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE } from './src/config.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url)), SKIP = new Set(['src', 'assets', 'node_modules']);
const problems = [], bad = (where, what) => problems.push(`${where}: ${what}`);
const walk = dir => readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap(e =>
  e.isDirectory() ? (e.name.startsWith('.') || SKIP.has(e.name) ? [] : walk(`${dir}${e.name}/`)) : e.name === 'index.html' ? [`/${dir}`] : []);
const routes = walk('').sort(), html = Object.fromEntries(routes.map(r => [r, readFileSync(join(ROOT, r, 'index.html'), 'utf8')]));
const one = (r, re, what) => { const m = [...html[r].matchAll(re)]; if (m.length !== 1) bad(r, `expected one ${what}, found ${m.length}`); return m[0]?.[1]; };
const seen = {}, unique = (r, kind, val) => { const k = `${kind}|${val}`; if (seen[k]) bad(r, `same ${kind} as ${seen[k]}`); seen[k] = r; };

for (const r of routes) {
  const h = html[r];
  one(r, /<h1[ >]([\s\S]*?)<\/h1>/g, '<h1>');
  let last = 0; for (const [, n] of h.matchAll(/<h([1-6])[ >]/g)) { if (+n > last + 1) bad(r, `heading jumps from h${last} to h${n}`); last = +n; }
  unique(r, 'title', one(r, /<title>([^<]+)<\/title>/g, 'title'));
  const d = one(r, /<meta name="description" content="([^"]+)">/g, 'description'); unique(r, 'description', d);
  if (one(r, /<link rel="canonical" href="([^"]+)">/g, 'canonical') !== SITE + r) bad(r, 'canonical is not its own URL');
  if (/<meta name="robots"[^>]*noindex/i.test(h)) bad(r, 'is set to noindex');
  if (one(r, /<meta name="twitter:card" content="([^"]+)">/g, 'twitter:card') !== 'summary_large_image') bad(r, 'wrong twitter:card');
  for (const p of ['property="og:image"', 'name="twitter:image"']) if (one(r, new RegExp(`<meta ${p} content="([^"]+)">`, 'g'), p) !== `${SITE}/og-image.png`) bad(r, `wrong ${p}`);
  const ids = [...h.matchAll(/ id="([^"]+)"/g)].map(m => m[1]); if (new Set(ids).size !== ids.length) bad(r, 'has a repeated id');
  for (const [, m] of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) try { JSON.parse(m); } catch { bad(r, 'JSON-LD does not parse'); }
  for (const [, u] of h.matchAll(/ (?:href|src)="([/#][^"]*)"/g)) {
    const [path, frag] = u.split('?')[0].split('#');
    if (!path) { bad(r, `hash-only link ${u}`); continue; }
    if (path.endsWith('/') ? !html[path] : !existsSync(join(ROOT, path))) bad(r, `broken link ${u}`);
    else if (frag && !html[path].includes(` id="${frag}"`)) bad(r, `broken anchor ${u}`);
  }
}
if (!html['/']?.includes('"ProfessionalService"')) bad('/', 'no ProfessionalService JSON-LD');
const locs = [...readFileSync(join(ROOT, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]).sort();
if (locs.join() !== routes.map(r => SITE + r).sort().join()) bad('sitemap.xml', 'does not list exactly the built routes');
const robots = readFileSync(join(ROOT, 'robots.txt'), 'utf8');
if (!robots.includes(`Sitemap: ${SITE}/sitemap.xml`)) bad('robots.txt', 'does not point to the sitemap');
if (/^Disallow:\s*\//m.test(robots)) bad('robots.txt', 'blocks crawling');
const png = readFileSync(join(ROOT, 'og-image.png')); if (png.readUInt32BE(16) !== 1200 || png.readUInt32BE(20) !== 630) bad('og-image.png', 'is not 1200x630');

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`${routes.length} routes checked, no problems`);
