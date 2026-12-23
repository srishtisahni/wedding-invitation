// Event cards ported from wedding-invitation-2/src/components/CelebrationsSection.jsx
// (peacock dome arch, line-art drawing animation), with per-event doodles and a
// swaying forest of cypresses, palms and flowering branches added on top. Styles live under
// "Event cards" in index.css; the SVG symbols they reference are in EventsDefs.jsx.
import { useEffect, useId, useRef, useState } from 'react'
import c from '../weddingConfig'
import { Divider, Mandala, Reveal, Toran } from './Deco'
import EventsDefs from './EventsDefs'

const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

// '2027-02-02' -> 'TUE · 02 FEB 2027'
function formatDate(iso) {
  const [y, m, d] = String(iso).split('-').map(Number)
  if (!y || !m || !d) return iso || ''
  const day = new Date(Date.UTC(y, m - 1, d)).getUTCDay()
  return `${DAYS[day]} · ${String(d).padStart(2, '0')} ${MONTHS[m - 1]} ${y}`
}

// venue lines (e.g. "Poolside / Trinantara Resort and Spa") on each card
const SHOW_VENUE = true
// "View on Map" button on each card (off; the Location section further down has the map)
const SHOW_MAP_BUTTON = false

const mapsLink = (place) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`

const DOME_RIBS = [
  { qx: 120, endX: 92, delay: '0.12s' },
  { qx: 135, endX: 114, delay: '0.14s' },
  { qx: 150, endX: 136, delay: '0.16s' },
  { qx: 165, endX: 158, delay: '0.18s' },
  { qx: 180, endX: 180, delay: '0.20s' },
  { qx: 195, endX: 202, delay: '0.21s' },
  { qx: 210, endX: 224, delay: '0.23s' },
  { qx: 225, endX: 246, delay: '0.25s' },
  { qx: 240, endX: 268, delay: '0.27s' },
]

const SCALLOPS = Array.from({ length: 16 }, (_, i) => ({
  x: 86 + i * 12,
  delay: `${(0.29 + i * 0.018).toFixed(2)}s`,
}))

const CORNICE_DOTS = Array.from({ length: 13 }, (_, i) => ({
  cx: 96 + i * 14,
  delay: `${(0.58 + i * 0.018).toFixed(2)}s`,
}))

const DIYAS = Array.from({ length: 13 }, (_, i) => ({
  x: 48 + i * 21,
  delay: `${(0.81 + i * 0.018).toFixed(2)}s`,
}))

function EventIcon({ type }) {
  const cls = 'ico draw -mt-1 mb-[2px] h-[62px] w-[62px]'
  switch (type) {
    case 'rings':
      return (
        <svg className={cls} viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="26" cy="40" r="13" pathLength="1" style={{ '--d': '0.05s' }} />
          <circle cx="40" cy="40" r="13" pathLength="1" style={{ '--d': '0.29s' }} />
          <path d="M40 27 L35 21 L40 14 L45 21 Z" pathLength="1" style={{ '--d': '0.53s' }} />
          <path d="M35 21 H45" pathLength="1" style={{ '--d': '0.77s' }} />
          <path d="M50 12 L54 8 M52 17 H57 M47 9 V4" pathLength="1" style={{ '--d': '1.01s' }} />
        </svg>
      )
    case 'mehendi':
      return (
        <svg className={cls} viewBox="0 0 64 64" aria-hidden="true">
          <path d="M44 8 L56 20 L26 46 L18 46 L18 38 Z" pathLength="1" style={{ '--d': '0.05s' }} />
          <path d="M40 14 L50 24" pathLength="1" style={{ '--d': '0.20s' }} />
          <path d="M18 46 L12 52" pathLength="1" style={{ '--d': '0.35s' }} />
          <path d="M12 52 C6 58 14 63 20 58 C25 54 31 57 30 61" pathLength="1" style={{ '--d': '0.50s' }} />
          <circle cx="36" cy="57" r="1.5" pathLength="1" style={{ '--d': '0.65s' }} />
          <circle cx="42" cy="54" r="1.5" pathLength="1" style={{ '--d': '0.80s' }} />
          <path d="M8 20 C14 16 18 20 16 26 C12 26 8 24 8 20Z" pathLength="1" style={{ '--d': '0.95s' }} />
          <path d="M14 30 C18 30 20 34 18 38" pathLength="1" style={{ '--d': '1.10s' }} />
        </svg>
      )
    case 'haldi':
      return (
        <svg className={cls} viewBox="0 0 64 64" aria-hidden="true">
          <path d="M8 34 H56 C54 48 44 54 32 54 C20 54 10 48 8 34 Z" pathLength="1" style={{ '--d': '0.05s' }} />
          <path d="M24 54 L22 59 H42 L40 54" pathLength="1" style={{ '--d': '0.18s' }} />
          <path d="M16 34 C20 27 44 27 48 34" pathLength="1" style={{ '--d': '0.32s' }} />
          <circle cx="24" cy="22" r="5" pathLength="1" style={{ '--d': '0.45s' }} />
          <circle cx="24" cy="22" r="2" pathLength="1" style={{ '--d': '0.58s' }} />
          <circle cx="36" cy="18" r="6" pathLength="1" style={{ '--d': '0.72s' }} />
          <circle cx="36" cy="18" r="2.4" pathLength="1" style={{ '--d': '0.85s' }} />
          <circle cx="47" cy="25" r="4" pathLength="1" style={{ '--d': '0.98s' }} />
          <path d="M14 42 C20 46 26 46 32 44" pathLength="1" style={{ '--d': '1.12s' }} />
        </svg>
      )
    case 'sangeet':
      return (
        <svg className={cls} viewBox="0 0 64 64" aria-hidden="true">
          <path d="M14 28 V44 C14 52 46 52 46 44 V28" pathLength="1" style={{ '--d': '0.05s' }} />
          <ellipse cx="30" cy="28" rx="16" ry="5" pathLength="1" style={{ '--d': '0.18s' }} />
          <path d="M14 32 L22 48 L30 33 L38 48 L46 32" pathLength="1" style={{ '--d': '0.32s' }} />
          <path d="M53 8 V24" pathLength="1" style={{ '--d': '0.45s' }} />
          <circle cx="50" cy="24" r="3" pathLength="1" style={{ '--d': '0.58s' }} />
          <path d="M53 8 L59 11" pathLength="1" style={{ '--d': '0.72s' }} />
          <path d="M8 8 V17" pathLength="1" style={{ '--d': '0.85s' }} />
          <circle cx="6" cy="17" r="2.4" pathLength="1" style={{ '--d': '0.98s' }} />
          <path d="M8 8 L13 10" pathLength="1" style={{ '--d': '1.12s' }} />
        </svg>
      )
    case 'mandap':
      return (
        <svg className={cls} viewBox="0 0 64 64" aria-hidden="true">
          <path d="M14 58 V26 M50 58 V26" pathLength="1" style={{ '--d': '0.05s' }} />
          <path d="M10 26 H54" pathLength="1" style={{ '--d': '0.22s' }} />
          <path d="M12 26 C12 14 26 10 32 4 C38 10 52 14 52 26" pathLength="1" style={{ '--d': '0.39s' }} />
          <path d="M14 31 Q23 39 32 31 Q41 39 50 31" pathLength="1" style={{ '--d': '0.56s' }} />
          <path d="M24 58 H40 L37 52 H27 Z" pathLength="1" style={{ '--d': '0.74s' }} />
          <path d="M32 51 C26 45 30 40 32 34 C34 40 38 45 32 51Z" pathLength="1" style={{ '--d': '0.91s' }} />
          <circle cx="32" cy="3" r="1.6" pathLength="1" style={{ '--d': '1.08s' }} />
        </svg>
      )
    case 'diya':
    default:
      return (
        <svg className={cls} viewBox="0 0 64 64" aria-hidden="true">
          <path d="M14 42 Q32 60 50 42 Z" pathLength="1" style={{ '--d': '0.05s' }} />
          <path d="M28 51 L26 58 H38 L36 51" pathLength="1" style={{ '--d': '0.29s' }} />
          <path d="M32 40 C26 32 30 24 32 16 C34 24 38 32 32 40Z" pathLength="1" style={{ '--d': '0.53s' }} />
          <path d="M14 18 L10 14 M50 18 L54 14 M32 8 V3 M20 10 L18 6 M44 10 L46 6" pathLength="1" style={{ '--d': '0.77s' }} />
          <path d="M8 30 L12 30 M10 28 V32 M52 30 H56 M54 28 V32" pathLength="1" style={{ '--d': '1.01s' }} />
        </svg>
      )
  }
}

// Event doodle that appears as if painted on in a few broad brush strokes.
// A mask of thick white strokes (with ragged, displaced edges) sweeps across the
// picture left-right-left; a final fill guarantees nothing is left unpainted.
// Animation starts with the card's `play` class (see "Painted doodle" in index.css).
const PAINT_STROKES = [
  { d: 'M-30 22 Q150 6 330 26', delay: '0.55s' },
  { d: 'M330 62 Q150 48 -30 66', delay: '0.80s' },
  { d: 'M-30 102 Q150 88 330 106', delay: '1.05s' },
  { d: 'M330 142 Q150 128 -30 146', delay: '1.30s' },
  { d: 'M-30 180 Q150 166 330 184', delay: '1.55s' },
]

function PaintedImage({ src, alt }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg className="paint my-2 block h-auto w-full max-w-[280px]" viewBox="0 0 300 190" role="img" aria-label={alt}>
      <defs>
        <filter id={`rough-${id}`} x="-10%" y="-20%" width="120%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="22" />
        </filter>
        <mask id={`paint-${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="190">
          <g filter={`url(#rough-${id})`}>
            {PAINT_STROKES.map((s, i) => (
              <path key={i} className="paint-stroke" d={s.d} pathLength="1" strokeWidth="52" style={{ '--d': s.delay }} />
            ))}
          </g>
          <rect className="paint-fill" width="300" height="190" fill="#fff" style={{ '--d': '2.15s' }} />
        </mask>
      </defs>
      <image href={src} width="300" height="190" preserveAspectRatio="xMidYMid meet" mask={`url(#paint-${id})`} />
    </svg>
  )
}

// Per-event flower palette (echoing the PDF borders), used by the flowering branches.
// Recreated from the PDF page borders: a large "hero" bloom, a smaller second flower, and
// white jasmine-like fillers, on sage-green leaves.
const PLANTS = {
  mehendi: { hero: ['peony', '#f6b3c4', '#e07a99'], second: ['peony', '#f9c9d5', '#ec98b0'] }, // pink peonies
  rings: { hero: ['lotus', '#3d7fe0', '#1d55b8'], second: ['blossom', '#5b95e6', '#a9cdf5'] }, // blue lotus
  haldi: { hero: ['lotus', '#f7a332', '#e07812'], second: ['marigold', '#f39a1e', '#ffcf40'] }, // orange lotus + marigolds
  mandap: { hero: ['cabbage', '#f5b3c0', '#de7b93'], second: ['bud', '#c8233f', '#c8233f'] }, // pink roses + red buds
}
const LEAF = '#7f9f5c'
const LEAF2 = '#5d7f43'

// Forest of Mughal cypresses and palms across the base of the card, drawn back to front.
// [kind, centre x, height] in the 360×120 bottom artwork, all standing on the ground at y=119.
// Tall trees stay at the sides (beside the pillars); the centre ones stay short so they
// don't reach the "View on Map" button.
const GROUND = 119
const FOREST = [
  ['palm', 14, 150], ['palm', 346, 150],
  ['cypress', 48, 128], ['cypress', 312, 128],
  ['palm', 92, 92], ['palm', 268, 92],
  ['cypress', 74, 96], ['cypress', 286, 96],
  ['cypress', 124, 64], ['cypress', 236, 64],
  ['palm', 152, 58], ['palm', 208, 58],
  ['cypress', 180, 60],
  ['cypress', 26, 70], ['cypress', 334, 70],
  ['cypress', 104, 50], ['cypress', 256, 50],
]
const TREE_RATIO = { cypress: 50 / 160, palm: 118 / 167, branch: 118 / 167 }
const BRANCH_TYPES = Object.keys(PLANTS)

// Small seeded random generator: each event gets its own branch layout, stable across reloads
function seeded(str) {
  let h = 2166136261
  for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}

// Eight flowering branches scattered evenly across the card (one per slot, nudged a little so
// it doesn't look gridded), two of each flower type. Each half of the card gets all four
// colours and neighbours never share a colour; the colour order and nudges vary per event.
// Heights follow the forest's valley shape, staying short near the centre (below the map button).
function forestFor(seed) {
  const rand = seeded(seed)
  const order = [...BRANCH_TYPES].sort(() => rand() - 0.5) // e.g. [a, b, c, d]
  const types = [...order, order[2], order[3], order[0], order[1]] // a b c d | c d a b
  const branches = types.map((t, i) => {
    const x = 20 + i * (320 / 7) + (rand() - 0.5) * 14
    const edge = Math.abs(x - 180) / 180 // 0 at the centre, 1 at the card edge
    const h = 42 + edge * 48 + (rand() - 0.5) * 10
    return [`branch-${t}`, x, h]
  })
  // draw tallest first so shorter plants sit in front of taller ones
  return [...FOREST, ...branches].sort((a, b) => b[2] - a[2])
}

// Painted base for a card (matching the PDF borders): a soft watercolour wash in the event's
// colour behind the text, a flower cluster in each bottom corner (one image, mirrored for the
// right) and a small arch ornament in the centre. Styles under "Painted flora" in index.css.
function Flora({ flora }) {
  // Own trigger: fades in when the bottom of the card (where the flowers are) scrolls into view,
  // not when the top of the card does
  const ref = useRef(null)
  const [shown, setShown] = useState(() => typeof IntersectionObserver === 'undefined')
  useEffect(() => {
    if (shown) return
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true)
          observer.disconnect()
        }
      },
      { threshold: 0.35 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [shown])

  const cls = shown ? ' shown' : ''
  // optional per-event size tweak (default corner width is 37.5% of the card, set in index.css)
  const cornerSize = flora.cornerScale ? { width: `${37.5 * flora.cornerScale}%` } : undefined
  return (
    <>
      {flora.wash && <div className={`flora-wash${cls}`} style={{ '--wash': flora.wash }} aria-hidden="true" />}
      <div ref={ref} className={`flora pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[30%]${cls}`} aria-hidden="true">
        {/* centre arch first, so the corner clusters sit in front of it */}
        {flora.center && <img src={flora.center} alt="" className="flora-center" />}
        <img src={flora.corner} alt="" className="flora-corner l" style={cornerSize} />
        <img src={flora.corner} alt="" className="flora-corner r" style={cornerSize} />
      </div>
    </>
  )
}

function Forest({ seed }) {
  return (
    <g className="f">
      {forestFor(seed).map(([kind, cx, h], i) => {
        const isBranch = kind.startsWith('branch-')
        const w = h * TREE_RATIO[isBranch ? 'branch' : kind]
        return (
          // each tree sways on its own timing so the forest doesn't move in lockstep
          <g key={i} className="sway" style={{ animationDuration: `${3.4 + (i % 5) * 0.45}s`, animationDelay: `${-i * 0.7}s` }}>
            <use href={isBranch ? `#${kind}` : `#${kind}Sym`} x={cx - w / 2} y={GROUND - h} width={w} height={h} />
          </g>
        )
      })}
    </g>
  )
}

// Flowering branch (118×167 box, ground at y=164) in each event's flowers, placed in the forest
const BRANCH_STEMS = [
  'M59 164 C58 130 52 100 54 62 C55 46 50 34 46 22',
  'M57 122 C44 110 30 102 20 86',
  'M58 102 C70 90 82 80 92 66',
  'M56 142 C44 138 36 130 30 118',
  'M55 80 C62 70 66 60 66 48',
]
const BRANCH_LEAVES = [
  [52, 142, -40], [63, 130, 35], [48, 110, -30], [66, 96, 40], [50, 78, -35], [61, 64, 30],
  [38, 104, -60], [80, 80, 50], [28, 96, -50], [42, 126, -70], [72, 88, 20], [49, 44, -25],
]
// [x, y, radius, role]; role picks the hero bloom, the second flower or a jasmine filler
const BRANCH_FLOWERS = [
  [46, 22, 11, 'hero'], [20, 86, 10, 'hero'], [92, 66, 10, 'hero'],
  [30, 118, 7, 'second'], [66, 48, 7, 'second'], [74, 104, 6, 'second'],
  [40, 60, 4, 'filler'], [62, 120, 4, 'filler'], [34, 72, 3.4, 'filler'], [80, 90, 3.4, 'filler'],
  [56, 36, 3.2, 'filler'], [24, 104, 3.2, 'filler'], [84, 76, 3, 'filler'], [10, 92, 3, 'filler'],
]

function Flower({ type, x, y, r, c1, c2 }) {
  if (type === 'peony')
    // layered five-petal bloom with a golden centre (PDF Mehendi border)
    return (
      <g transform={`translate(${x} ${y})`}>
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx={r * 0.5} rx={r * 0.56} ry={r * 0.46} transform={`rotate(${a - 90})`} fill={c1} stroke={c2} strokeWidth="0.5" />
        ))}
        {[36, 108, 180, 252, 324].map((a) => (
          <ellipse key={a} cx={r * 0.3} rx={r * 0.34} ry={r * 0.28} transform={`rotate(${a - 90})`} fill={c2} opacity="0.85" />
        ))}
        <circle r={r * 0.22} fill="#f2c94c" />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <circle key={a} cx={r * 0.3} r={r * 0.06} transform={`rotate(${a})`} fill="#c98a1a" />
        ))}
      </g>
    )
  if (type === 'lotus')
    // cup-shaped lotus with pointed petals (PDF Engagement / Haldi borders)
    return (
      <g transform={`translate(${x} ${y + r * 0.45})`}>
        {[-62, 62].map((a) => (
          <path key={a} d={`M0 0 C${r * 0.32} ${-r * 0.35} ${r * 0.24} ${-r * 0.8} 0 ${-r} C${-r * 0.24} ${-r * 0.8} ${-r * 0.32} ${-r * 0.35} 0 0Z`} transform={`rotate(${a})`} fill={c2} />
        ))}
        {[-32, 32].map((a) => (
          <path key={a} d={`M0 0 C${r * 0.36} ${-r * 0.4} ${r * 0.26} ${-r * 0.95} 0 ${-r * 1.15} C${-r * 0.26} ${-r * 0.95} ${-r * 0.36} ${-r * 0.4} 0 0Z`} transform={`rotate(${a})`} fill={c1} stroke={c2} strokeWidth="0.5" />
        ))}
        <path d={`M0 0 C${r * 0.4} ${-r * 0.45} ${r * 0.28} ${-r * 1.05} 0 ${-r * 1.3} C${-r * 0.28} ${-r * 1.05} ${-r * 0.4} ${-r * 0.45} 0 0Z`} fill={c1} stroke={c2} strokeWidth="0.5" />
        <path d={`M${-r * 0.55} ${r * 0.05} Q0 ${r * 0.32} ${r * 0.55} ${r * 0.05}`} fill="none" stroke="#5d7f43" strokeWidth={r * 0.14} strokeLinecap="round" />
      </g>
    )
  if (type === 'cabbage')
    // full garden rose with swirled petals (PDF Wedding border)
    return (
      <g transform={`translate(${x} ${y})`}>
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <circle key={a} cx={r * 0.55} r={r * 0.5} transform={`rotate(${a})`} fill={c1} stroke={c2} strokeWidth="0.4" />
        ))}
        <circle r={r * 0.68} fill={c2} />
        <circle r={r * 0.5} fill={c1} />
        <path d={`M${-r * 0.3} ${r * 0.05} a${r * 0.3} ${r * 0.3} 0 1 1 ${r * 0.36} ${r * 0.24} M${-r * 0.12} 0 a${r * 0.14} ${r * 0.14} 0 1 1 ${r * 0.16} ${r * 0.1}`} fill="none" stroke={c2} strokeWidth={Math.max(0.7, r * 0.1)} strokeLinecap="round" />
      </g>
    )
  if (type === 'bud')
    // small rosebud with green sepals
    return (
      <g transform={`translate(${x} ${y})`}>
        <path d={`M0 ${-r} C${r * 0.8} ${-r * 0.5} ${r * 0.7} ${r * 0.5} 0 ${r * 0.6} C${-r * 0.7} ${r * 0.5} ${-r * 0.8} ${-r * 0.5} 0 ${-r}Z`} fill={c1} />
        <path d={`M${-r * 0.5} ${r * 0.3} L0 ${r * 0.9} L${r * 0.5} ${r * 0.3}`} fill="#5d7f43" />
      </g>
    )
  if (type === 'jasmine')
    // small white filler blossom with a yellow centre (in every PDF border)
    return (
      <g transform={`translate(${x} ${y})`}>
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx={r * 0.55} rx={r * 0.55} ry={r * 0.32} transform={`rotate(${a - 90})`} fill="#fffaf0" stroke="#e3d3b0" strokeWidth="0.4" />
        ))}
        <circle r={r * 0.26} fill="#f2c94c" />
      </g>
    )
  if (type === 'marigold')
    return (
      <g transform={`translate(${x} ${y})`}>
        <circle r={r} fill={c1} stroke="#c96a0a" strokeWidth="0.8" strokeDasharray="2 1.4" />
        <circle r={r * 0.72} fill={c2} stroke="#e08a14" strokeWidth="0.7" strokeDasharray="1.6 1.2" />
        <circle r={r * 0.42} fill={c1} />
        <circle r={r * 0.16} fill="#a5520a" />
      </g>
    )
  if (type === 'blossom')
    return (
      <g transform={`translate(${x} ${y})`}>
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx={r * 0.52} rx={r * 0.55} ry={r * 0.34} transform={`rotate(${a})`} fill={c1} stroke={c2} strokeWidth="0.6" />
        ))}
        <circle r={r * 0.28} fill="#f6d36b" />
      </g>
    )
  // rose
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={c1} />
      <circle r={r * 0.64} fill={c2} />
      <path d={`M${-r * 0.32} 0 a${r * 0.32} ${r * 0.32} 0 1 1 ${r * 0.32} ${r * 0.32}`} fill="none" stroke={c1} strokeWidth="1.2" strokeLinecap="round" />
    </g>
  )
}

// One flowering-branch <symbol> per event type, rendered once per section and used by the forest.
function PlantDefs() {
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0 overflow-hidden" width="0" height="0">
      <defs>
        {Object.entries(PLANTS).map(([type, p]) => (
          <symbol key={type} id={`branch-${type}`} viewBox="0 0 118 167" overflow="visible">
            {BRANCH_STEMS.map((d, i) => (
              <path key={i} d={d} fill="none" stroke={LEAF2} strokeWidth={i ? 1.6 : 2.4} strokeLinecap="round" />
            ))}
            {BRANCH_LEAVES.map(([x, y, a], i) => (
              <ellipse key={i} cx={x} cy={y} rx="7" ry="3.2" transform={`rotate(${a} ${x} ${y})`} fill={i % 2 ? LEAF : LEAF2} />
            ))}
            {/* fillers first, so the bigger blooms sit on top of them */}
            {[...BRANCH_FLOWERS].sort((a, b) => a[2] - b[2]).map(([x, y, r, role], i) => {
              const [kind, c1, c2] = role === 'filler' ? ['jasmine'] : p[role]
              return <Flower key={i} type={kind} x={x} y={y} r={r} c1={c1} c2={c2} />
            })}
          </symbol>
        ))}
      </defs>
    </svg>
  )
}


function Peacock({ transform, tailDur, headDur }) {
  return (
    <g className="f pkart" transform={transform}>
      {/* halo in the background colour so the peacock sits cleanly over the arch lines */}
      <use href="#pkPath" fill="#fbf3e2" stroke="#fbf3e2" strokeWidth="16" strokeLinejoin="round" />
      <use href="#pkPath" clipPath="url(#pkMidClip)" />
      <g transform="translate(0 570)">
        <g>
          <animateTransform
            attributeName="transform"
            type="skewX"
            values="-2.4;2.4;-2.4"
            dur={tailDur}
            repeatCount="indefinite"
            calcMode="spline"
            keySplines=".45 0 .55 1;.45 0 .55 1"
          />
          <g transform="translate(0 -570)">
            <use href="#pkPath" clipPath="url(#pkTailClip)" />
          </g>
        </g>
      </g>
      <g>
        <animateTransform
          attributeName="transform"
          type="rotate"
          values="0 395 255;0 395 255;-7 395 255;3 395 255;0 395 255"
          keyTimes="0;.55;.7;.82;1"
          dur={headDur}
          repeatCount="indefinite"
        />
        <use href="#pkPath" clipPath="url(#pkHeadClip)" />
      </g>
    </g>
  )
}

function EventCard({ event, flip }) {
  const cardRef = useRef(null)
  const [play, setPlay] = useState(() => typeof IntersectionObserver === 'undefined')

  // Start the line-drawing animation when the card scrolls into view
  useEffect(() => {
    if (play) return
    const el = cardRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setPlay(true)
            observer.disconnect()
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -4% 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [play])

  // Track whether the card is on screen right now, so the backdrop mandala only turns while visible
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = cardRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.25 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <article
      ref={cardRef}
      style={{
        '--ev': event.accent || '#ecd59a',
        '--title': event.titleColor || '#701c32',
        // the painted wash colour also tints the top glow and the diyas (see index.css)
        '--wash': event.flora?.wash || event.accent || '#ecd59a',
      }}
      className={`ev relative grid w-full min-w-0 max-w-[380px] grid-cols-[minmax(0,1fr)] ${flip ? 'flip' : ''} ${play ? 'play' : ''} ${inView ? 'inview' : ''}`}
    >
      {/* Top dome & peacock arch */}
      <svg
        className="art draw pointer-events-none relative z-[2] block h-auto w-full overflow-visible"
        viewBox="0 -16 360 227"
        aria-hidden="true"
      >
        <path d="M180 -12 C176 4 174 18 176 30 H184 C186 18 184 4 180 -12 Z" pathLength="1" style={{ '--d': '0.05s' }} />
        <ellipse cx="180" cy="35" rx="8" ry="4" pathLength="1" style={{ '--d': '0.07s' }} />
        <path d="M169 41 H191" pathLength="1" style={{ '--d': '0.09s' }} />
        <path d="M84 120 C84 54 130 41 180 41 C230 41 276 54 276 120" pathLength="1" style={{ '--d': '0.10s' }} />

        {DOME_RIBS.map((rib, idx) => (
          <path key={idx} d={`M180 44 Q${rib.qx} 76 ${rib.endX} 113`} pathLength="1" style={{ '--d': rib.delay }} />
        ))}

        {SCALLOPS.map((sc, idx) => (
          <path key={idx} d={`M${sc.x} 122 Q${sc.x + 6} 109 ${sc.x + 12} 122`} pathLength="1" style={{ '--d': sc.delay }} />
        ))}

        {CORNICE_DOTS.map((dot, idx) => (
          <ellipse key={idx} cx={dot.cx} cy="128" rx="4.6" ry="2.4" pathLength="1" style={{ '--d': dot.delay }} />
        ))}

        {DIYAS.map((diya, idx) => (
          <g key={idx}>
            <path className="f diya" d={`M${diya.x} 150 Q${diya.x + 6} 159 ${diya.x + 12} 150 Z`} />
            <path
              d={`M${diya.x} 150 Q${diya.x + 6} 159 ${diya.x + 12} 150 Z M${diya.x + 6} 149 C${diya.x + 4} 146 ${diya.x + 6} 144 ${diya.x + 6} 142`}
              pathLength="1"
              style={{ '--d': diya.delay }}
            />
          </g>
        ))}

        <path d="M80 122 H280 V134 H80 Z" pathLength="1" style={{ '--d': '1.05s' }} />
        <path d="M82 134 H278 V142 H82 Z" pathLength="1" style={{ '--d': '1.07s' }} />
        <path d="M86 138 H274" pathLength="1" style={{ '--d': '1.09s' }} />
        <path d="M70 142 H290 L332 160 H28 Z" pathLength="1" style={{ '--d': '1.10s' }} />
        <path d="M28 160 H332 V168 H28 Z" pathLength="1" style={{ '--d': '1.12s' }} />
        <path d="M36 168 V176 H60 V168 M300 168 V176 H324 V168" pathLength="1" style={{ '--d': '1.14s' }} />
        <path d="M40 176 V211 M56 176 V211 M304 176 V211 M320 176 V211" pathLength="1" style={{ '--d': '1.16s' }} />
        <path d="M56 208 C56 188 68 176 98 168" pathLength="1" style={{ '--d': '1.18s' }} />
        <path d="M304 208 C304 188 292 176 262 168" pathLength="1" style={{ '--d': '1.20s' }} />
        <path d="M62 196 C64 184 74 177 90 172" pathLength="1" style={{ '--d': '1.21s' }} />
        <path d="M298 196 C296 184 286 177 270 172" pathLength="1" style={{ '--d': '1.23s' }} />

        <Peacock transform="translate(62 150) scale(-0.21 0.21) translate(-431 -556)" tailDur="4.8s" headDur="3.4s" />
        <Peacock transform="translate(238 57) scale(0.13 0.13) translate(-431 -556)" tailDur="6.2s" headDur="4.1s" />
      </svg>

      {/* Details between the twin pillars */}
      {/* Layering: top art (peacocks) and bottom art (forest) z-2 sit in front of the body z-1 */}
      <div className="body relative z-[1] grid justify-items-center gap-[3px] text-center">
        <span className="pillar l" aria-hidden="true" />
        <span className="pillar r" aria-hidden="true" />

        <EventIcon type={event.icon} />

        <div className="font-cinzel text-[0.68rem] tracking-[0.2em] text-ev-gold">{formatDate(event.date)}</div>

        <h3
          className="mt-[2px] whitespace-pre-line font-script font-normal text-maroon"
          style={event.titleColor ? { color: event.titleColor } : undefined}
        >
          {event.name}
        </h3>

        {event.image && <PaintedImage src={event.image} alt={`${event.name} illustration`} />}

        {/* Details, with the hero's spinning mandala sized to sit behind just this text block */}
        <div className="relative isolate grid w-full justify-items-center gap-[3px] py-2">
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 -z-10 aspect-square h-[125%] max-h-[260px] -translate-x-1/2 -translate-y-1/2 opacity-[0.14] [&_svg]:[stroke:var(--ev-ink)]"
            aria-hidden="true"
          >
            <Mandala className="ev-spin h-full w-full" />
          </div>

        <span className="mt-1 mb-[6px] h-px w-[46px] bg-[var(--title)]" aria-hidden="true" />

        {/* --ev-ink = the icon's colour (see index.css) */}
        <div className="whitespace-pre-line font-cinzel text-[0.95rem] tracking-[0.06em] text-[var(--ev-ink)]">{event.time}</div>

        {SHOW_VENUE && <div className="place whitespace-pre-line text-[1rem] leading-[1.3] text-[var(--ev-ink)]">{event.venue}</div>}

        {event.tagline && (
          <div className="mt-[2px] whitespace-pre-line text-[1rem] font-bold italic text-[var(--ev-ink)]">
            {event.tagline}
          </div>
        )}
        </div>

        {SHOW_MAP_BUTTON && event.venue && (
          <a
            className="ev-btn mt-[10px] inline-flex cursor-pointer items-center gap-[6px] rounded-full border border-[var(--title)] bg-transparent px-[14px] py-[9px] font-cinzel text-[0.68rem] tracking-[0.14em] text-[var(--title)] uppercase no-underline transition-colors hover:bg-[var(--title)] hover:text-ivory"
            target="_blank"
            rel="noopener noreferrer"
            href={event.mapHref || mapsLink(event.venue)}
          >
            View on Map
          </a>
        )}
      </div>

      {/* Bottom pedestal, palms & bushes */}
      <svg
        className="art draw pointer-events-none relative z-[2] block h-auto w-full overflow-visible"
        viewBox="0 52 360 68"
        aria-hidden="true"
      >
        <path d="M40 0 V96 M56 0 V96 M304 0 V96 M320 0 V96" pathLength="1" style={{ '--d': '0.05s' }} />
        <path d="M34 96 H62 V106 H34 Z M298 96 H326 V106 H298 Z" pathLength="1" style={{ '--d': '0.35s' }} />
        <path d="M6 114 H354" pathLength="1" style={{ '--d': '0.65s' }} />
        <path d="M40 118 H320" pathLength="1" style={{ '--d': '0.95s' }} />

      </svg>

      {/* Forest of cypresses, palms and flowering branches across the base, in its own SVG
          (not ".draw", so the flowers keep their fills).
          Both bottom SVGs show only y52–120 of the 360×120 artwork, trimming the empty pillar
          section below the "View on Map" button. */}
      {event.flora ? (
        <Flora flora={event.flora} />
      ) : (
        <svg
          className="art pointer-events-none absolute bottom-0 left-0 z-[2] block h-auto w-full overflow-visible"
          viewBox="0 52 360 68"
          aria-hidden="true"
        >
          <Forest seed={event.name} />
        </svg>
      )}
    </article>
  )
}

export default function EventsSection() {
  const events = c.events || []
  if (!events.length) return null
  const { eyebrow = '', heading = 'The Celebrations' } = c.eventsIntro || {}

  return (
    <section className="events-sec paper text-maroon relative overflow-hidden">
      <EventsDefs />
      <PlantDefs />
      <Toran />
      <div className="mx-auto grid w-full max-w-[560px] min-w-0 grid-cols-[minmax(0,1fr)] justify-items-center gap-[14px] px-[6px] pt-20 pb-16 text-center">
        {/* heading copied from "The Celebrated Couple" (FamilySection): subtitle, title, separator */}
        <Reveal className="w-full mb-6">
          {eyebrow && <p className="uppercase tracking-[0.28em] text-xs text-gold mb-2">{eyebrow}</p>}
          <h2 className="h !mb-2">{heading}</h2>
          <Divider />
        </Reveal>

        <div className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)] justify-items-center gap-[46px] pt-[10px]">
          {events.map((event, i) => (
            <EventCard key={event.name + i} event={event} flip={i % 2 === 1} />
          ))}
        </div>
      </div>
    </section>
  )
}
