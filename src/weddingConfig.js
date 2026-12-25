const config = {
  bride: 'Srishti Sahni',
  groom: 'Vaibhav Aggarwal',
  // File names are case-sensitive once hosted (.JPG ≠ .jpg)
  bridePhoto: 'bride.JPG',
  groomPhoto: 'groom.JPG',
  // Optional framing inside the arch: position = which part of the photo to keep,
  // zoom = how far to zoom in, origin = point to zoom towards (x% y%)
  brideFrame: { position: '50% 0%', zoom: 1 },
  groomFrame: { position: '50% 100%', zoom: 1.5, origin: '52% 49%' },
  brideLabel: 'The Bride',
  groomLabel: 'The Groom',
  brideLine: 'Grace, warmth, and timeless tradition',
  groomLine: 'Poise, strength, and quiet devotion',
  // reads on from the names: "Together with their families, Srishti & Vaibhav cordially invite you…"
  invite: 'cordially invite you to share in two days of love, laughter and blessings, and to stand beside them as they begin their forever.',
  date: '2027-02-02T19:00:00+05:30',
  countdownTo: '2027-02-01T12:00:00+05:30', // countdown runs to guest check-in (1 Feb, 12:00 PM IST)
  dateText: 'Tuesday, 2 February 2027',
  families: [
    {
      side: 'Bride',
      parents: 'Smt. Ritika & Sh. Rajeev Sahni',
      grandparents: 'Late Smt. Kamlesh & Late Sh. Satish Chandra Sahni',    },
    {
      side: 'Groom',
      parents: 'Smt. Manju & Sh. Rajkumar Aggarwal',
      grandparents: 'Late Smt. Sumitra Devi & Late Sh. Laxmi Narayan Aggarwal',    },
  ],
  // Itinerary section (after the events). icons = file names in public/itinerary/ (without .webp);
  // use "\n" in a name to force a line break. A "pair" shows two events side by side.
  // only: 'bride' | 'groom' shows an item on that invite only (no "only" = both invites).
  itinerary: {
    eyebrow: 'Two days of fun',
    heading: 'Itinerary',
    days: [
      {
        label: '1st February',
        items: [
          { icons: ['checkin'], name: 'Guest Check-in', time: '12:00 PM' },
          { icons: ['mehendi-hand'], name: 'Welcome Lunch\n& Mehendi', time: '1:00 PM' },
          { icons: ['hightea-samosa'], name: 'High-Tea', time: '5:00 PM' },
          { icons: ['rings'], name: 'Ring Ceremony\n& Sangeet', time: '7:00 PM' },
          { icons: ['disco', 'cocktails'], name: 'After Party', time: '11:00 PM' },
        ],
      },
      {
        label: '2nd February',
        items: [
          { icons: ['breakfast'], name: 'Breakfast', time: '8:00 AM' },
          { icons: ['chooda'], name: 'Bride’s Chooda', time: '8:30 AM', only: 'bride' },
          { icons: ['reetein'], name: 'Groom’s Reetein', time: '8:30 AM', only: 'groom' },
          { icons: ['haldi'], name: 'Haldi Carnival', time: '11:00 AM' },
          { icons: ['ghadoli'], name: 'Bride’s Ghadoli', time: '3:00 PM', only: 'bride' },
          { icons: ['hightea'], name: 'High-Tea', time: '5:00 PM' },
          { icons: ['sehra'], name: 'Sehra Bandhi', time: '6:00 PM', only: 'groom' },
          { icons: ['baraat'], name: 'Baraat', time: '7:00 PM', only: 'groom' },
          { icons: ['mandap'], name: 'Wedding Festivities', time: '7:00 PM' },
        ],
      },
    ],
  },
  // "With Best Compliments From" section (cream, after the itinerary)
  compliments: [
    { side: 'Bride’s Side', names: 'Rahul, Kanika, Sahil & Rudransh' },
    { side: 'Groom’s Side', names: 'Vishesh & Dhairya' },
  ],
  story: [
    {
      stage: 'Chapter I',
      title: 'The First Meeting',
      date: 'August 2016',
      text: 'Week one of college, one row apart in a maths lecture: a whispered conversation that started it all.',
    },
    {
      stage: 'Chapter II',
      title: 'A Beautiful Friendship',
      date: 'September 2016',
      text: 'Classmates became close friends. Shared projects, late-night assignments and endless conversations made the bond grow stronger with time.',
    },
    {
      stage: 'Chapter III',
      title: 'Falling in Love',
      date: '',
      text: 'Over the years, friends became each other’s go-to person, and somewhere along the way, friendship quietly turned into love.',
    },
    {
      stage: 'Chapter IV',
      title: 'The Roka',
      date: '1 May 2026',
      text: 'With the blessings of both families, the bond was made official at an intimate roka ceremony, surrounded by loved ones, laughter and joy.',
    },
    {
      stage: 'Chapter V',
      title: 'Forever Begins',
      date: '2 February 2027',
      text: 'Ten years after that first maths lecture, two classmates take the pheras together, hand in hand towards a lifetime of togetherness.',
    },
  ],
  // Event cards (design from wedding-invitation-2)
  eventsIntro: {
    eyebrow: 'Join us for',
    heading: 'The Celebrations',
  },
  // date: 'YYYY-MM-DD' (shown as "TUE · 02 FEB 2027")
  // icon: 'rings' | 'mehendi' | 'haldi' | 'sangeet' | 'mandap' | 'diya'
  // accent: colour of the icon, dot and glow on that card
  // venue: shown on the card; "View on Map" searches Google Maps for it
  //        (set mapHref to use an exact Google Maps link instead)
  // image: doodle in public/ painted in under the icon; titleColor: colour of the event name
  // flora: { corner, center, wash } painted base images in public/events/flora/ (cards without
  //        it still show the forest)
  // tagline: short bold-italic line under the venue
  // Use '\n' inside time/venue/tagline to force a line break.
  events: [
    {
      name: 'Mehendi',
      icon: 'mehendi',
      image: 'events/mehendi.webp',
      titleColor: '#566a30',
      // painted base (replaces the forest): corner cluster, centre ornament, watercolour wash
      flora: { corner: 'events/flora/mehendi-corner.webp', center: 'events/flora/mehendi-center.webp', wash: '#b9cf9c', cornerScale: 1.1 },
      accent: '#9fd27a',
      date: '2027-02-01',
      time: '1:00 PM',
      venue: 'Poolside\nTrinantara Resort and Spa',
      mapHref: 'https://www.google.com/maps/search/?api=1&query=Trinantara%20Resort%20and%20Spa%2C%20Khempur%20Gebua%20Village%2C%20Jim%20Corbett%2C%20Khempur%2C%20Uttarakhand%20244715',
      tagline: 'Apnon ki mehfil!',
    },
    {
      name: 'Ring Ceremony',
      icon: 'rings',
      image: 'events/ring-ceremony.webp',
      titleColor: '#1278c6',
      flora: { corner: 'events/flora/ring-ceremony-corner.webp', center: 'events/flora/ring-ceremony-center.webp', wash: '#a9c6ee' },
      accent: '#6fa8f0',
      date: '2027-02-01',
      time: '7:00 PM',
      venue: 'Conference Hall\nTrinantara Resort and Spa',
      mapHref: 'https://www.google.com/maps/search/?api=1&query=Trinantara%20Resort%20and%20Spa%2C%20Khempur%20Gebua%20Village%2C%20Jim%20Corbett%2C%20Khempur%2C%20Uttarakhand%20244715',
      tagline: 'Put your sparkle on!',
    },
    {
      name: 'Haldi Carnival',
      icon: 'haldi',
      image: 'events/haldi.webp',
      titleColor: '#f0962a',
      flora: { corner: 'events/flora/haldi-corner.webp', center: 'events/flora/haldi-center.webp', wash: '#f6d982' },
      accent: '#f5c933',
      date: '2027-02-02',
      time: '11:00 AM',
      venue: 'Kingfisher Lawn\nTrinantara Resort and Spa',
      mapHref: 'https://www.google.com/maps/search/?api=1&query=Trinantara%20Resort%20and%20Spa%2C%20Khempur%20Gebua%20Village%2C%20Jim%20Corbett%2C%20Khempur%2C%20Uttarakhand%20244715',
      tagline: 'Rangon ki bahaar!',
    },
    {
      name: 'Wedding Ceremony',
      icon: 'mandap',
      image: 'events/wedding.webp',
      titleColor: '#cc1638',
      flora: { corner: 'events/flora/wedding-corner.webp', center: 'events/flora/wedding-center.webp', wash: '#f4b8c4' },
      accent: '#ff8a5c',
      date: '2027-02-02',
      time: '7:00 PM',
      venue: 'Heartland Lawn\nTrinantara Resort and Spa',
      mapHref: 'https://www.google.com/maps/search/?api=1&query=Trinantara%20Resort%20and%20Spa%2C%20Khempur%20Gebua%20Village%2C%20Jim%20Corbett%2C%20Khempur%2C%20Uttarakhand%20244715',
      tagline: 'A lifetime of love...',
    },
  ],
  venue: {
    name: 'Trinantara Resort and Spa',
    address: 'Jim Corbett, Uttarakhand',
    // full address used for the embedded map and "Get directions" (not shown as text)
    mapQuery: 'Trinantara Resort and Spa, Khempur Gebua Village, Jim Corbett, Khempur, Uttarakhand 244715',
    mapZoom: 9, // embedded map zoom: lower = further out (about 10 = region, 15 = streets)
  },
  // Ganesha at the top of the first section (same on both invites; file in public/).
  // aspect = width ÷ height of the image, so the layout fits it exactly.
  // (Can be split per invite later: ganesha: { bride: {...}, groom: {...} })
  ganesha: { src: 'ganesha.webp', aspect: 1249 / 1400 }, // watercolour
  instagram: 'vaibhavandsrishti', // shown at the bottom of the page; '' hides it
  hashtag: '#SribhavWedding', // shown under the Instagram handle in the footer; '' hides it
  music: 'music.mp3', // Gallan Do (Rangle Sardar, Hargun Kaur), in public/; empty plays a soft built-in melody
  // WhatsApp / social link preview (Open Graph). Ported from wedding-invitation-2.
  share: {
    // Your live address, e.g. 'https://srishtiwedsvaibhav.com'. WhatsApp needs a full
    // https:// link to show the preview image, so the image only appears once this is set
    // (or VITE_SITE_URL is set at build time, or the site is built on Vercel).
    siteUrl: 'https://www.vaibhav-srishti.com',
    image: 'og-image-bride.jpg', // 1200×630 picture in public/ for the bride page; skipped if the file doesn't exist
    imageAlt: 'Srishti & Vaibhav wedding invitation',
    // preview for <site>/groom-invite/ (names in the groom-first order)
    imageGroom: 'og-image-groom.jpg',
    imageAltGroom: 'Vaibhav & Srishti wedding invitation',
    description: '', // empty = built automatically from names and date
  },
  rsvp: {
    // Paste the Google Apps Script web-app URL here (see apps-script/SETUP.md).
    endpoint: 'https://script.google.com/macros/s/AKfycbxxdT_U7KdCaEm0XqpUYzulUqIrK7SgS7sGECpi-9W9sSEeb3_h7cwCnBZrzMywFYlu/exec',
    whatsapp: '',
    deadline: '10th January 2027', // shown as "Please let us know by …"
    aadhaarNote: 'Please upload a photo or PDF for hotel check-in.',
  },
}

// ---------------------------------------------------------------------------------------------
// Two versions of the invitation from this one config:
//   <site>/bride-invite/  (and <site>/)  bride's details first (as written above)
//   <site>/groom-invite/                 groom's details first
// The page works out which one it is from its address. Everything else is identical.
// ---------------------------------------------------------------------------------------------
const path = typeof window !== 'undefined' ? window.location.pathname : '/'
const match = path.match(/^(.*\/)(bride|groom)-invite(\/|\/index\.html)?$/)

/** 'bride' or 'groom': whose details come first on this page */
export const side = match?.[2] === 'groom' ? 'groom' : 'bride'

// Images and music are relative paths (e.g. "bride.JPG"). On /bride-invite/ and /groom-invite/ they
// must still load from the site's root folder, so prefix them with that folder.
const root = match ? match[1] : ''
const asset = (p) => (p && !/^(https?:|data:|\/)/.test(p) ? root + p : p)

function forPage(cfg) {
  const out = {
    ...cfg,
    assetBase: root,
    bridePhoto: asset(cfg.bridePhoto),
    groomPhoto: asset(cfg.groomPhoto),
    music: asset(cfg.music),
    ganeshaImage: asset((cfg.ganesha?.[side] || cfg.ganesha?.bride || cfg.ganesha)?.src),
    ganeshaAspect: (cfg.ganesha?.[side] || cfg.ganesha?.bride || cfg.ganesha)?.aspect || 0.78,
    // itinerary items marked only: 'bride' / 'groom' appear on that invite alone
    itinerary: cfg.itinerary && {
      ...cfg.itinerary,
      days: cfg.itinerary.days.map((d) => ({ ...d, items: d.items.filter((it) => !it.only || it.only === side) })),
    },
    events: cfg.events.map((e) => ({
      ...e,
      image: asset(e.image),
      flora: e.flora && { ...e.flora, corner: asset(e.flora.corner), center: asset(e.flora.center) },
    })),
  }
  if (side !== 'groom') return out
  // Groom's version: swap every bride/groom pair, so the groom (and his family) come first
  return {
    ...out,
    bride: out.groom, groom: out.bride,
    bridePhoto: out.groomPhoto, groomPhoto: out.bridePhoto,
    brideLabel: out.groomLabel, groomLabel: out.brideLabel,
    brideLine: out.groomLine, groomLine: out.brideLine,
    brideFrame: out.groomFrame, groomFrame: out.brideFrame,
    families: [...out.families].reverse(),
    compliments: [...(out.compliments || [])].reverse(),
    // side-by-side itinerary items (Bride's Chooda | Groom's Reetein) swap sides too
    itinerary: out.itinerary && {
      ...out.itinerary,
      days: out.itinerary.days.map((d) => ({
        ...d,
        items: d.items.map((it) => (it.pair ? { ...it, pair: [...it.pair].reverse() } : it)),
      })),
    },
  }
}

export default forPage(config)
