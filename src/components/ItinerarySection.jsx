// Itinerary: maroon section with one cream arch per day. Inside each arch the events alternate
// sides (illustration / name & time) around a column of hearts, pop in as they reach the screen,
// and a dotted path loops from heart to heart, drawing itself along its length as you scroll.
// Illustrations were cut from the itinerary PDF and live in public/itinerary/.
import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react'
import { motion, useScroll } from 'framer-motion'
import c from '../weddingConfig'
import { Divider, Reveal, Toran } from './Deco'

const IMG = (c.assetBase || '') + 'itinerary/'

// "1st February" -> 1<sup>st</sup> February
const withSup = (s) =>
  String(s).split(/(\d+)(st|nd|rd|th)\b/).map((part, i) => (i % 3 === 2 ? <sup key={i} className="text-[0.5em]">{part}</sup> : part))

function Heart() {
  // wrapped in a span so its position can be measured (SVG elements have no offsetTop/offsetLeft)
  return (
    <span className="itin-heart relative z-[1] mx-auto block h-4 w-4" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="16" height="16" className="block">
        <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.5 3 5 6.4 5c2.1 0 3.6 1.3 4.6 2.7C12 6.3 13.5 5 15.6 5 19 5 21.1 8.5 19.6 11.8 17.5 16.4 12 21 12 21z" fill="#9e2a3c" />
      </svg>
    </span>
  )
}

function Text({ name, time }) {
  return (
    <div className="px-1.5">
      {/* name and time share one size; Great Vibes has a single weight, so bold is browser-thickened */}
      <div className="font-script text-[1.1rem] font-bold leading-[1.1] text-[#a8325a] whitespace-pre-line">{name}</div>
      {/* time in the event cards' font (Cinzel, capitals); anything after AM/PM ("Onwards") goes on
          its own line in Cormorant italic, written as in the config */}
      {(() => {
        const m = String(time).match(/^(.*?[AP]M)\s*(.*)$/i)
        const main = m ? m[1] : time
        const extra = m ? m[2] : ''
        return (
          <>
            <div className="font-cinzel uppercase text-[0.85rem] leading-[1.2] tracking-[0.06em] text-ev-gold">{main}</div>
            {extra && <div className="font-display italic text-[0.95rem] leading-[1.1] text-ev-gold">{extra}</div>}
          </>
        )
      })()}
    </div>
  )
}

function Icons({ icons, onLoad }) {
  const two = icons.length > 1
  return (
    <div className="flex items-end justify-center gap-1">
      {icons.map((i) => (
        <img key={i} src={`${IMG}${i}.webp`} alt="" onLoad={onLoad} className={`h-auto ${two ? 'w-[74px]' : 'w-[108px]'}`} />
      ))}
    </div>
  )
}

const pop = {
  initial: { opacity: 0, y: 24, scale: 0.94 },
  whileInView: { opacity: 1, y: 0, scale: 1 },
  viewport: { once: true, amount: 0.45 },
  transition: { duration: 0.7, ease: [0.2, 0.7, 0.2, 1] },
}

function Timeline({ items }) {
  const ref = useRef(null)
  const maskId = 'itin-' + useId().replace(/:/g, '')
  const [d, setD] = useState('')

  // Build the looping path through the hearts (layout positions ignore the pop-in transforms)
  const build = useCallback(() => {
    const el = ref.current
    if (!el) return
    const pts = [...el.querySelectorAll('.itin-heart')].map((h) => {
      const row = h.closest('.itin-row')
      return [row.offsetLeft + h.offsetLeft + h.offsetWidth / 2, row.offsetTop + h.offsetTop + h.offsetHeight / 2]
    })
    if (!pts.length) return
    let path = `M${pts[0][0]} ${pts[0][1] - 40} L${pts[0][0]} ${pts[0][1]}`
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1]
      const [x1, y1] = pts[i]
      const dy = y1 - y0
      const s = i % 2 ? 1 : -1
      path += ` C${x0 + 70 * s} ${y0 + dy * 0.35} ${x1 + 70 * s} ${y1 - dy * 0.35} ${x1} ${y1}`
    }
    setD(path)
  }, [])

  useLayoutEffect(() => {
    build()
    const ro = new ResizeObserver(build)
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [build])

  // 0 → 1 as the timeline scrolls up through the screen
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 70%'] })

  return (
    <div ref={ref} className="relative">
      {d && (
        <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
          <defs>
            <mask id={maskId} maskUnits="userSpaceOnUse">
              <motion.path d={d} fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" style={{ pathLength: scrollYProgress }} />
            </mask>
          </defs>
          <path d={d} fill="none" stroke="#c47a93" strokeOpacity="0.9" strokeWidth="1.8" strokeDasharray="6 6" strokeLinecap="round" mask={`url(#${maskId})`} />
        </svg>
      )}

      {items.map((it, i) =>
        it.pair ? (
          <motion.div key={i} {...pop} className="itin-row relative grid min-h-[128px] grid-cols-[1fr_34px_1fr] items-center">
            {it.pair.map((p, k) => (
              <div key={k} className="grid justify-items-center gap-1 px-1" style={{ gridColumn: k ? 3 : 1, gridRow: 1 }}>
                <img src={`${IMG}${p.icon}.webp`} alt="" onLoad={build} className="h-auto w-[86px]" />
                <Text name={p.name} time={p.time} />
              </div>
            ))}
            <div style={{ gridColumn: 2, gridRow: 1 }}>
              <Heart />
            </div>
          </motion.div>
        ) : (
          <motion.div key={i} {...pop} className="itin-row relative grid min-h-[128px] grid-cols-[1fr_34px_1fr] items-center">
            {i % 2 === 0 ? (
              <>
                <Icons icons={it.icons} onLoad={build} />
                <Heart />
                <Text name={it.name} time={it.time} />
              </>
            ) : (
              <>
                <Text name={it.name} time={it.time} />
                <Heart />
                <Icons icons={it.icons} onLoad={build} />
              </>
            )}
          </motion.div>
        ),
      )}
    </div>
  )
}

export default function ItinerarySection() {
  const it = c.itinerary
  if (!it?.days?.length) return null
  return (
    <section className="velvet relative overflow-hidden text-center">
      {/* same marigold garland as the top of the events section */}
      <Toran />
      <div className="mx-auto max-w-[430px] px-3.5 pt-20 pb-16">
        {/* subtitle / glowing title / separator, matching the Our Story heading */}
        <Reveal>
          {it.eyebrow && <p className="mb-2 text-xs uppercase tracking-[0.28em] text-champagne/80">{it.eyebrow}</p>}
          <h2 className="h !mb-2 shimmer-gold">{it.heading || 'Itinerary'}</h2>
          <Divider dark />
        </Reveal>

        {it.days.map((day) => (
          // one cream arch per day (same arch style as the portraits / RSVP)
          <div key={day.label} className="arch paper relative mx-1 mt-14 px-2 pt-[92px] pb-9">
            <div className="mb-3.5 flex items-center justify-center gap-2.5">
              <img src={`${IMG}sprig.webp`} alt="" className="w-11" />
              <span className="font-script text-[2.25rem] text-[#a8325a]">{withSup(day.label)}</span>
              <img src={`${IMG}sprig.webp`} alt="" className="w-11 -scale-x-100" />
            </div>
            <Timeline items={day.items} />
          </div>
        ))}
      </div>
    </section>
  )
}
