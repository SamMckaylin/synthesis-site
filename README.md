# synthesis-site

The website for [Synthesis](https://synthesisbioconsulting.com), served by GitHub Pages from the root of the `main` branch. Any change pushed to `main` is live within a minute or two.

Every page is a real HTML file at its own address. The pages are generated, so **edit the files in `src/`, not the `index.html` files**, then build and commit both:

```
npm run build   # writes every page and sitemap.xml
npm run check   # one h1 per page, titles, links, sitemap, social tags
```

Both need Node 18 or later and nothing else. There is nothing to install.

| To change | Edit |
| --- | --- |
| Contact form endpoint, booking link, regulatory list | `src/config.mjs` |
| A page's words, title or description | `src/pages/<page>.html` |
| The services | `src/services.mjs` |
| Header, footer, contact section, meta tags | `src/layout.mjs` |
| Styles, animations, form behaviour | `assets/site.css`, `assets/site.js` |
| The social preview image | `src/og-image.html`, then re-save `og-image.png` |

- `CNAME` sets the custom domain. Don't delete it.
- `404.html` sends unknown addresses to the homepage. Old `/#team`-style links are redirected by a short script on the homepage.
- If you rename or remove a page, delete its old folder too. `npm run check` will tell you if you forget.
