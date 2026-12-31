import { SITE, EMAIL, FORM_ENDPOINT, BOOKING_URL } from './config.mjs';

const NAV = [['/', 'Home', 'hm'], ['/case-studies/', 'Work'], ['/services/', 'Services'], ['/team/', 'Team'], ['/investors/', 'Investors'], ['/contact/', 'Contact']];
const FOOTER_NAV = [['/', 'Home'], ['/case-studies/', 'Work'], ['/services/', 'Services'], ['/team/', 'Team'], ['/who-we-work-with/', 'Who we work with'], ['/investors/', 'Investors'], ['/regulatory/', 'Regulatory'], ['/open-source/', 'Open source'], ['/contact/', 'Contact'], ['/privacy/', 'Privacy']];
const link = (page, [href, label], cls = '') => `<a${cls && ` class="${cls}"`} href="${href}"${href === page.path ? ' aria-current="page"' : href !== '/' && page.path.startsWith(href) ? ' aria-current="true"' : ''}>${label}</a>`;
const attr = s => s.replace(/"/g, '&quot;');

const OG_IMAGE = `${SITE}/og-image.png`;
const OG_ALT = 'synthesis. Translational AI for life sciences.';

// The site used to switch views on the address after #. Send those old links to the real pages.
const HASHES = ['services', 'case-studies', 'team', 'investors', 'who-we-work-with', 'regulatory', 'open-source', 'privacy', 'contact'];
const hashRedirect = services => {
  const map = Object.fromEntries(HASHES.map(h => [h, `/${h}/`]));
  for (const s of services) map[`svc-${s.slug === 'samd' ? 'medical-device-software' : s.slug}`] = `/services/${s.slug}/`;
  for (const id of ['case-mtb', 'case-paed']) map[id] = `/case-studies/#${id}`;
  return `<script>(function(m){function go(){var p=m[location.hash.slice(1)];if(p)location.replace(p)}addEventListener('hashchange',go);go()})(${JSON.stringify(map)})</script>\n`;
};

const jsonLd = services => `<script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org',
  '@type': ['Organization', 'ProfessionalService'],
  '@id': `${SITE}/#organization`,
  name: 'Synthesis',
  url: `${SITE}/`,
  email: EMAIL,
  logo: { '@type': 'ImageObject', url: `${SITE}/icon-512.png`, width: 512, height: 512 },
  image: OG_IMAGE,
  slogan: 'Translational AI for life sciences.',
  description: 'Translational AI consultancy for life sciences: machine learning for drug discovery, omics data analysis, medical imaging AI, software as a medical device, analytical pipelines and technical due diligence.',
  knowsAbout: ['Machine learning for drug discovery', 'Omics data analysis', 'Medical imaging AI', 'Software as a medical device', 'Clinical decision support', 'Technical due diligence'],
  founder: [{ '@type': 'Person', name: 'Sam McKaylin' }, { '@type': 'Person', name: 'Kristofer Linton-Reid' }],
  contactPoint: { '@type': 'ContactPoint', contactType: 'sales', email: EMAIL, url: `${SITE}/contact/` },
  hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Services', itemListElement: services.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, url: `${SITE}/services/${s.slug}/` } })) },
}).replace(/</g, '\\u003c')}</script>\n`;

// The coral section that closes every page. On /contact/ it is the page, so its heading is the h1.
const contact = page => {
  const isContact = page.path === '/contact/', h = isContact ? 'h1' : 'h2', tag = isContact ? 'main' : 'section';
  const action = FORM_ENDPOINT ? `action="${attr(FORM_ENDPOINT)}" method="post"` : `action="mailto:${EMAIL}" method="post" enctype="text/plain"`;
  return `<${tag} class="close${isContact ? ' page' : ''}" id="contact">
  <div class="cgrid">
    <div>
      <${h}>Bring us one question.</${h}>
      <p>The first conversation is free. Tell us where you are and we&rsquo;ll tell you what we would do next.</p>
    </div>
    <div>
      <form id="ask" ${action} data-endpoint="${attr(FORM_ENDPOINT)}" data-email="${EMAIL}">
        <div class="f"><label for="f-sci">What&rsquo;s the science?</label><textarea id="f-sci" name="whats_the_science" rows="3" required aria-describedby="e-sci"></textarea><p class="err" id="e-sci" hidden>Tell us a little about the science first.</p></div>
        <div class="f"><label for="f-stage">Where are you?</label><select id="f-stage" name="where_are_you"><option>Preclinical</option><option>Clinical stage</option><option>Investor looking at a company</option></select></div>
        <div class="f"><label for="f-prove">What do you need to prove, and by when?</label><input id="f-prove" name="what_to_prove_and_by_when" type="text"></div>
        <div class="f"><label for="f-email">Where should we reply?</label><input id="f-email" name="email" type="email" autocomplete="email" placeholder="you@company.com" required aria-describedby="e-email"><p class="err" id="e-email" hidden>We need an email address we can reply to.</p></div>
        <input type="hidden" name="_subject" value="New enquiry via synthesisbioconsulting.com">
        <input class="vh" type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">
        <button class="btn dark" type="submit">Send enquiry</button>
      </form>
      <div class="fstate" id="f-fail" role="alert"></div>
      <div class="fstate" id="f-sent" tabindex="-1" hidden></div>
      <div class="alt">
${BOOKING_URL ? `        <a class="btn line" id="book" href="${attr(BOOKING_URL)}" target="_blank" rel="noopener">Book a 20-minute intro call</a>\n` : ''}        <p class="fnote">Or write to us: <a href="mailto:${EMAIL}">${EMAIL}</a></p>
      </div>
    </div>
  </div>
</${tag}>`;
};

export const render = (page, { services, v }) => {
  const url = SITE + page.path, title = attr(page.title), description = attr(page.description);
  return `<!DOCTYPE html>
<html lang="en">
<!-- Generated by build.mjs. Edit the files in src/ and run "npm run build". -->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${page.path === '/' ? hashRedirect(services) : ''}<title>${page.title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#15110E">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Synthesis">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${OG_IMAGE}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${OG_ALT}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${OG_IMAGE}">
<meta name="twitter:image:alt" content="${OG_ALT}">
${page.path === '/' ? jsonLd(services) : ''}<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200..800&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css?v=${v.css}">
<script defer src="/assets/site.js?v=${v.js}"></script>
</head>
<body>
<header class="top"><a class="wm" href="/" aria-label="Synthesis, home">synthesis<i>.</i></a><nav aria-label="Main">${NAV.map(n => link(page, n, n[2] ? `c ${n[2]}` : 'c')).join('')}</nav></header>
${page.body.trim()}${page.body.trim() && '\n'}${contact(page)}
<footer>
  <nav class="fnav" aria-label="Site">${FOOTER_NAV.map(n => link(page, n)).join('')}</nav>
  <p>Synthesis. Translational AI for life sciences. The animations and the tools are illustrative simulations.</p>
</footer>
</body>
</html>
`;
};
