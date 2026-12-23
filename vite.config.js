import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import c from './src/weddingConfig.js';

// ---- WhatsApp / Open Graph link preview (ported from wedding-invitation-2) ----
const share = c.share || {};
const firstName = (n) => String(n).split(' ')[0];

// Browser tab title: "Srishti & Vaibhav" (the groom page swaps it, see invitePages below)
const title = `${firstName(c.bride)} & ${firstName(c.groom)}`;

// Live site address: VITE_SITE_URL > Vercel's deployment URL > share.siteUrl in weddingConfig.
function resolveSiteUrl() {
  const explicit = process.env.VITE_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, '');
  const vercelHost =
    process.env.VERCEL_ENV === 'production'
      ? process.env.VERCEL_PROJECT_PRODUCTION_URL
      : process.env.VERCEL_URL;
  if (vercelHost) return `https://${vercelHost.replace(/\/+$/, '')}`;
  return String(share.siteUrl || '').trim().replace(/\/+$/, '');
}

// Where WhatsApp downloads the preview image from. On Netlify this is the deploy's own permanent
// https://…netlify.app address (DEPLOY_URL), which always has a valid certificate and is never
// redirected, so the picture works on the netlify.app link and on the custom domain, even while
// the custom domain is still being set up. Elsewhere it's the live site address.
function imageBase() {
  const deployUrl = process.env.DEPLOY_URL?.trim();
  if (process.env.NETLIFY === 'true' && deployUrl) return deployUrl.replace(/\/+$/, '');
  return resolveSiteUrl();
}

const description =
  share.description ||
  `Together with their families, ${firstName(c.bride)} & ${firstName(c.groom)} warmly invite you to celebrate their wedding · ${c.dateText}.`;

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function socialTags() {
  const siteUrl = resolveSiteUrl();
  const imageFile = share.image ? path.resolve('public', share.image) : '';
  const hasImage = Boolean(imageFile && fs.existsSync(imageFile));
  if (share.image && !hasImage) {
    // a missing image silently drops the WhatsApp picture, so say so in the build output
    console.warn(`\n⚠  WhatsApp preview image public/${share.image} not found, so previews will have no picture.\n`);
  }
  // WhatsApp only fetches the preview image from an absolute https:// URL
  const imageUrl = siteUrl && hasImage ? `${imageBase()}/${share.image.replace(/^\/+/, '')}` : '';
  const alt = share.imageAlt || title;

  const tags = [
    ['property', 'og:type', 'website'],
    ['property', 'og:locale', 'en_IN'],
    ['property', 'og:site_name', `${firstName(c.bride)} & ${firstName(c.groom)} Wedding Invite`],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    siteUrl && ['property', 'og:url', `${siteUrl}/`],
    imageUrl && ['property', 'og:image', imageUrl],
    imageUrl && ['property', 'og:image:secure_url', imageUrl],
    imageUrl && ['property', 'og:image:type', /\.png$/i.test(imageUrl) ? 'image/png' : 'image/jpeg'],
    imageUrl && ['property', 'og:image:width', '1200'],
    imageUrl && ['property', 'og:image:height', '630'],
    imageUrl && ['property', 'og:image:alt', alt],
    ['name', 'twitter:card', imageUrl ? 'summary_large_image' : 'summary'],
    ['name', 'twitter:title', title],
    ['name', 'twitter:description', description],
    imageUrl && ['name', 'twitter:image', imageUrl],
    imageUrl && ['name', 'twitter:image:alt', alt],
  ].filter(Boolean);

  const lines = tags.map(([attr, key, value]) => `<meta ${attr}="${key}" content="${esc(value)}">`);
  if (siteUrl) lines.unshift(`<link rel="canonical" href="${esc(siteUrl)}/">`);
  return lines.join('\n');
}

export default defineConfig({
  base: './',
  server: {
    host: 'localhost',
    port: 5173,
    strictPort: false,
  },
  preview: {
    host: 'localhost',
    port: 4173,
  },
  plugins: [
    react(),
    {
      name: 'meta',
      transformIndexHtml: (html) =>
        html
          .replaceAll('%TITLE%', title.replace(/</g, '&lt;'))
          .replaceAll('%DESC%', esc(description))
          .replace('%SOCIAL%', socialTags()),
    },
    invitePages(),
  ],
});

// ---- /bride-invite/ and /groom-invite/ pages ----
// After the build, copy dist/index.html into dist/bride-invite/ and dist/groom-invite/ so both
// addresses work on any static host. The app reads the address to decide whose details come first
// (see the end of src/weddingConfig.js). Each copy gets its own WhatsApp preview: the bride page
// keeps the current one; the groom page swaps the names and uses share.imageGroom.
function invitePages() {
  let outDir = 'dist';
  return {
    name: 'invite-pages',
    apply: 'build',
    configResolved(cfg) {
      outDir = cfg.build.outDir;
    },
    closeBundle() {
      const siteUrl = resolveSiteUrl();
      const orig = fs.readFileSync(path.resolve(outDir, 'index.html'), 'utf8');
      // the copies sit one folder down, so their own script/style links need "../"
      const src = orig.replaceAll('"./assets/', '"../assets/');

      const pageUrl = (slug) => `${esc(siteUrl)}/${slug}/`;
      const withUrl = (html, slug) =>
        siteUrl
          ? html
              .replace(`<link rel="canonical" href="${esc(siteUrl)}/">`, `<link rel="canonical" href="${pageUrl(slug)}">`)
              .replace(`content="${esc(siteUrl)}/"`, `content="${pageUrl(slug)}"`)
          : html;

      // bride: exactly the current page and preview
      write('bride-invite', withUrl(src, 'bride-invite'));

      // groom: names in the other order, and its own preview image if there is one
      const b = firstName(c.bride);
      const g = firstName(c.groom);
      const titleG = `${g} & ${b}`;
      const descG =
        share.description ||
        `Together with their families, ${g} & ${b} warmly invite you to celebrate their wedding · ${c.dateText}.`;
      let groom = withUrl(src, 'groom-invite')
        .replaceAll(title.replace(/</g, '&lt;'), titleG.replace(/</g, '&lt;'))
        .replaceAll(esc(title), esc(titleG))
        .replaceAll(esc(description), esc(descG))
        .replaceAll(esc(`${b} & ${g} Wedding Invite`), esc(`${g} & ${b} Wedding Invite`))
;
      if (share.imageAlt && share.imageAltGroom) groom = groom.replaceAll(esc(share.imageAlt), esc(share.imageAltGroom));
      if (siteUrl && share.imageGroom && share.image) {
        if (fs.existsSync(path.resolve('public', share.imageGroom))) {
          groom = groom.replaceAll(`${imageBase()}/${share.image}`, `${imageBase()}/${share.imageGroom}`);
        } else {
          console.warn(`\n⚠  Groom preview image public/${share.imageGroom} not found, so the groom page uses the bride's image.\n`);
        }
      }
      write('groom-invite', groom);

      // The plain site address now just redirects to /bride-invite/ (keeping any ?query or #hash).
      // It keeps the bride page's title and WhatsApp preview tags, so links to the bare address
      // still preview correctly; the app's own script and styles are dropped from it.
      const redirect = withUrl(orig, 'bride-invite')
        .replace(/<script type="module"[^>]*><\/script>\s*/g, '')
        .replace(/<link rel="(stylesheet|modulepreload)"[^>]*assets\/[^>]*>\s*/g, '')
        .replace(
          '<head>',
          `<head>\n<meta http-equiv="refresh" content="0; url=./bride-invite/">\n` +
            `<script>location.replace('./bride-invite/' + location.search + location.hash)</script>`,
        )
        .replace(/<body>[\s\S]*<\/body>/, '<body><a href="./bride-invite/">Open the invitation</a></body>');
      fs.writeFileSync(path.resolve(outDir, 'index.html'), redirect);
    },
  };

  function write(slug, html) {
    const dir = path.resolve(outDir, slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), html);
  }
}
