# Srishti & Vaibhav: Wedding Invitation

This is the personal wedding invitation website for **Srishti Sahni & Vaibhav Aggarwal**
(2 February 2027, Trinantara Resort and Spa, Jim Corbett).

**View the invitation:** https://srishtisahni.github.io/wedding-invitation/
(moving to https://www.vaibhav-srishti.com)

This is a personal site, not a template; the names, photos and details are ours.

It's a single-page site built with React, Vite, Tailwind CSS and Framer Motion.
Originally based on [NandiniTele/indian-wedding-invitation](https://github.com/NandiniTele/indian-wedding-invitation),
with the event cards and link-preview setup adapted from a second template.

## Run it locally

```bash
npm install
npm run dev       # opens on http://localhost:5173
npm run build     # production files in dist/
npm run preview   # serve the built dist/ locally
```

## Where things live

| What | Where |
|---|---|
| All wording, dates, events, venue, RSVP settings | `src/weddingConfig.js` |
| Photos and music | `public/` (`bride.JPG`, `groom.JPG`, `music.mp3`, `og-image.jpg`) |
| Page order | `src/main.jsx` |
| Colours and fonts | `tailwind.config.js`, `src/index.css`, `index.html` |
| WhatsApp / social link preview | generated in `vite.config.js` from `share` in the config |
| RSVP backend (Google Sheet + Drive) | `apps-script/Code.gs`, setup steps in `apps-script/SETUP.md` |

Page sections, top to bottom: opening doors → names & countdown → couple & families →
our story → event cards → venue & map → RSVP → footer.

## RSVP

Guests choose attendance and 1–3 guests, upload an Aadhaar photo or PDF per guest, and can
ask for driver accommodation. Submissions go to a Google Sheet; files go to a private Drive
folder named `<ID>_<guest>.jpg|pdf`. Set `rsvp.endpoint` in the config to the Apps Script
web-app URL (see `apps-script/SETUP.md`).

## Link preview

Set `share.siteUrl` in the config (or `VITE_SITE_URL` at build time) to the live address so
WhatsApp can show `public/og-image.jpg`. Vercel deployments fill this in automatically.

The image is a still of the opening screen, designed in `scripts/og-image.html`. To regenerate
it (needs Google Chrome and an internet connection for the fonts), run from the project folder:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars \
  --force-device-scale-factor=1 --window-size=1200,630 --virtual-time-budget=5000 \
  --screenshot="$PWD/og.png" "file://$PWD/scripts/og-image.html"
sips -s format jpeg -s formatOptions 85 og.png --out public/og-image.jpg && rm og.png
```

## Deploy

Any static host works (Vercel, Netlify, Cloudflare Pages). Build command `npm run build`,
output folder `dist`.
