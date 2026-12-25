import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {AnimatePresence,motion,useMotionValueEvent,useScroll,useTransform,useReducedMotion} from 'framer-motion'
import {ChevronDown} from 'lucide-react'
import c from '../weddingConfig'
import {Mandala,Divider} from './Deco'
import Countdown from './Countdown'

const MANTRA=['वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ।','निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥']

// Opening sequence after "Enter invitation" (seconds):
//  intro: only the mandala; Ganesha fades in large at the centre of the screen, then each line of
//         the mantra is revealed letter by letter, left to right
//  move:  Ganesha + mantra shrink and glide up to their place at the top, together
//  done:  the rest of the section appears as before
const T={ganesha:1.2,line:2.6,pause:.5,move:1.4}
// Extra enlargement during the intro, on top of the block's own (SCALE_BASIS sets that, so the
// block's scale doesn't change when these are tweaked):
const SCALE_BASIS=1.25      // mantra width used to size the intro
const TEXT_BOOST=1.25*0.7   // mantra while centred
const GANESHA_BOOST=1.5     // Ganesha while centred
const LINE1_AT=T.ganesha, LINE2_AT=LINE1_AT+T.line, MOVE_AT=LINE2_AT+T.line+T.pause, DONE_AT=MOVE_AT+T.move

// A line that fades/rises in once `show` is true. z-[1] keeps it above the mandala.
function In({d=0,show=true,children,className=''}){
  return <motion.div className={`relative z-[1] ${className}`} initial={{opacity:0,y:30}}
    animate={show?{opacity:1,y:0}:{opacity:0,y:30}} transition={{delay:show?d:0,duration:1.1}}>{children}</motion.div>
}

// Mantra line revealed left to right (clip-path wipe), so the Devanagari conjuncts stay intact
// while it appears letter by letter. Lines are wrapped so the wipe follows each line's own width.
function MantraLine({text,at,instant}){
  return <motion.span className="inline-block"
    initial={instant?false:{clipPath:'inset(-40% 100% -40% 0)'}}
    animate={{clipPath:'inset(-40% 0% -40% 0)'}}
    transition={{delay:at,duration:T.line,ease:'linear'}}>{text}</motion.span>
}

export default function HeroSection(){
  const {scrollY}=useScroll(),y=useTransform(scrollY,[0,800],[0,200]),still=useReducedMotion()
  const [phase,setPhase]=useState(still?'done':'intro') // intro → move → done
  const blockRef=useRef(null),textRef=useRef(null),imgRef=useRef(null)
  const [start,setStart]=useState(null) // {y,scale}: where the Ganesha block sits during the intro

  // Work out how far to move/scale the (small, in-place) Ganesha block so it sits big in the
  // middle of the screen during the intro; it then animates back to its place.
  useLayoutEffect(()=>{
    if(still)return
    const el=blockRef.current; if(!el)return
    const r=el.getBoundingClientRect()
    const tr=textRef.current?.getBoundingClientRect(),gr=imgRef.current?.getBoundingClientRect()
    const tw=tr?tr.width*SCALE_BASIS:0
    const scale=Math.min(2.2,(window.innerWidth-32)/Math.max(r.width,tw))
    // the Ganesha grows upward (GANESHA_BOOST) and the mantra changes size downward (TEXT_BOOST),
    // so shift by half the difference to keep the whole block centred on screen
    // Ganesha while centred: a fixed share of the screen (about 40% of its height, at most 340px)
    // so he's big on phones too, rather than tied to the mantra's width
    const gh=gr?gr.height:80
    const gBoost=Math.max(GANESHA_BOOST,Math.min(window.innerHeight*.4,340,window.innerWidth*.8/c.ganeshaAspect)/(gh*scale))
    const up=gh*(gBoost-1), down=tr?tr.height*(TEXT_BOOST-1):0
    setStart({y:window.innerHeight/2-(r.top+r.height/2)-scale*(down-up)/2,scale,gBoost})
  },[still])

  // Step through the phases, and keep the page from scrolling until the sequence finishes
  useEffect(()=>{
    if(still)return
    const html=document.documentElement,prev=html.style.overflow
    html.style.overflow='hidden'; window.scrollTo(0,0)
    const t1=setTimeout(()=>setPhase('move'),MOVE_AT*1000)
    const t2=setTimeout(()=>{setPhase('done');html.style.overflow=prev},DONE_AT*1000)
    return ()=>{clearTimeout(t1);clearTimeout(t2);html.style.overflow=prev}
  },[still])

  const done=phase==='done'
  const glow='[text-shadow:0_0_6px_rgba(197,160,90,0.55),0_0_14px_rgba(222,186,110,0.6),0_0_26px_rgba(232,200,122,0.5)]'

  return <header className="paper relative min-h-screen flex flex-col items-center justify-start text-center px-6 pt-2 pb-20 overflow-hidden">
  <div className="relative z-10">
    {/* Ganesha and the Vakratunda mantra in gold. Laid out small at the top; during the intro it is
        moved to the screen centre and enlarged, then glides back (shrink + move together).
        No CSS filter on this block: phone browsers flatten a filtered + scaled block into a small
        bitmap and stretch it, which pixelates the Ganesha. Glows are on the text / halo instead. */}
    <motion.div ref={blockRef} className="relative z-[2] mb-6 flex flex-col items-center text-[#a8802f]"
      initial={false}
      animate={still||!start?{y:0,scale:1}:phase==='intro'?{y:start.y,scale:start.scale}:{y:0,scale:1}}
      transition={phase==='intro'?{duration:0}:{duration:T.move,ease:[.65,0,.35,1]}}
      style={{opacity:start||still?1:0}}>
      <motion.div initial={still?false:{opacity:0,scale:.9}} animate={{opacity:1,scale:1}} transition={{duration:T.ganesha,ease:'easeOut'}}>
        {/* bigger (GANESHA_BOOST×) while centred, growing up from its base; shrinks back on the move */}
        <motion.div ref={imgRef} className="relative"
          style={{transformOrigin:'50% 100%'}} initial={false}
          animate={{scale:!still&&phase==='intro'?(start?.gBoost||GANESHA_BOOST):1}}
          transition={phase==='intro'?{duration:0}:{duration:T.move,ease:[.65,0,.35,1]}}>
          {/* soft golden halo behind the Ganesha (scales and moves with him) */}
          <span aria-hidden="true" className="ganesha-halo pointer-events-none absolute left-1/2 top-[45%] -z-10 h-[150%] aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full"/>
          {/* Drawn at 5× its box size and scaled down to fit (scale .2), so the browser rasterises it
              large: it stays sharp when enlarged for the intro instead of blowing up a small copy */}
          <div className="relative h-20 sm:h-24" style={{aspectRatio:c.ganeshaAspect}}>
            <img src={c.ganeshaImage} alt="Lord Ganesha" fetchpriority="high"
              className="absolute bottom-0 left-1/2 h-[500%] w-auto max-w-none origin-bottom -translate-x-1/2 scale-[.2]"/>
          </div>
        </motion.div>
      </motion.div>
      {/* final size 12px; during the intro it's shown at TEXT_BOOST× this on top of the block's
          own enlargement, so it reads at the earlier size while centred */}
      <motion.p ref={textRef} lang="sa" className="mt-1.5 font-devanagari text-[12px] leading-relaxed [text-shadow:0_0_6px_rgba(232,200,122,0.6)]"
        style={{transformOrigin:'50% 0%'}}
        initial={false}
        animate={{scale:!still&&phase==='intro'?TEXT_BOOST:1}}
        transition={phase==='intro'?{duration:0}:{duration:T.move,ease:[.65,0,.35,1]}}>
        <MantraLine text={MANTRA[0]} at={LINE1_AT} instant={still}/><br/>
        <MantraLine text={MANTRA[1]} at={LINE2_AT} instant={still}/>
      </motion.p>
    </motion.div>

    {/* gap so the mandala circle (centred on the "&") starts below the mantra */}
    <In d={.2} show={done} className="mt-[110px] sm:mt-[100px]"><p className={`font-display italic font-bold text-xl sm:text-2xl tracking-wide text-maroon ${glow}`}>Together with their families</p></In>
    <h2 className="bride-groom-names text-[60px] sm:text-7xl md:text-8xl my-4 drop-shadow-[0_2px_20px_rgba(232,214,172,0.85)]">
      <In d={.5} show={done} className="shimmer">{c.bride.split(' ')[0]}</In>
      {/* the mandala is centred exactly on the "&" and shows from the start (only the "&" waits) */}
      <div className="relative z-0">
        <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 -z-10 -translate-x-1/2 -translate-y-1/2">
          <motion.div style={{y:still?0:y}} initial={{opacity:0}} animate={{opacity:.3}} transition={{duration:1}} className="w-[520px] h-[520px] sm:w-[640px] sm:h-[640px]"><Mandala className="spin w-full h-full"/></motion.div>
        </span>
        <In d={.8} show={done} className="font-display italic font-medium text-3xl sm:text-4xl md:text-5xl text-gold my-1">&amp;</In>
      </div>
      <In d={1.1} show={done} className="shimmer">{c.groom.split(' ')[0]}</In>
    </h2>
    <motion.div initial={{opacity:0}} animate={{opacity:done?1:0}} transition={{delay:done?1.3:0,duration:.8}}><Divider/></motion.div>
    <In d={1.4} show={done}><p className="max-w-md mx-auto leading-relaxed italic text-maroon/90">{c.invite}</p><p className="font-display font-semibold text-2xl sm:text-3xl mt-5 tracking-wider">{c.dateText}</p></In>
  </div>
  {done&&<ScrollHint/>}</header>
}

// "Scroll down" cue pinned to the bottom centre of the screen. Appears after the names have
// animated in, and fades away for good as soon as the guest starts scrolling.
function ScrollHint(){const {scrollY}=useScroll(),[gone,setGone]=useState(()=>typeof window!=='undefined'&&window.scrollY>40)
useMotionValueEvent(scrollY,'change',v=>{if(v>40)setGone(true)})
// (outer div does the centring; framer-motion's own transform on the inner div would override it)
return <div className="fixed bottom-6 inset-x-0 z-30 flex justify-center pointer-events-none" aria-hidden="true"><AnimatePresence>{!gone&&<motion.div key="hint"
 initial={{opacity:0,y:8}} animate={{opacity:1,y:0,transition:{delay:2.6,duration:.9}}} exit={{opacity:0,y:8,transition:{duration:.6}}}
 className="flex items-center gap-2 whitespace-nowrap rounded-full border border-gold/70 bg-ivory/85 backdrop-blur-sm px-5 py-2 shadow-[0_8px_24px_-10px_rgba(87,13,37,.45)]">
  <span className="font-display italic text-base tracking-[0.12em] text-maroon">Scroll down</span>
  <ChevronDown size={18} strokeWidth={1.6} className="hint-bob text-gold"/>
 </motion.div>}</AnimatePresence></div>}
export const CountdownBand=()=><section className="velvet text-center px-4 py-16"><h2 className="h">Counting the moments</h2><Countdown/></section>
