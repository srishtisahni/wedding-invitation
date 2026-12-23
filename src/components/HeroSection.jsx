import {useState} from 'react'; import {AnimatePresence,motion,useMotionValueEvent,useScroll,useTransform,useReducedMotion} from 'framer-motion'; import {ChevronDown} from 'lucide-react'; import c from '../weddingConfig'; import {Mandala,Divider} from './Deco'; import Countdown from './Countdown'
export default function HeroSection(){const {scrollY}=useScroll(),y=useTransform(scrollY,[0,800],[0,200]),still=useReducedMotion()
const In=({d,children,className})=><motion.div className={className} initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} transition={{delay:d,duration:1.1}}>{children}</motion.div>
return <header className="paper relative min-h-screen flex flex-col items-center justify-center text-center px-6 py-20 overflow-hidden">
<motion.div style={{y:still?0:y}} className="absolute top-0 w-[640px] h-[640px] opacity-30"><Mandala className="spin w-full h-full"/></motion.div>
<div className="relative z-10"><In d={.6}><p className="font-display italic font-bold text-xl sm:text-2xl tracking-wide text-maroon [text-shadow:0_0_6px_rgba(197,160,90,0.55),0_0_14px_rgba(222,186,110,0.6),0_0_26px_rgba(232,200,122,0.5)]">Together with their families</p></In>
<h2 className="bride-groom-names text-5xl sm:text-7xl md:text-8xl my-4 drop-shadow-[0_2px_20px_rgba(232,214,172,0.85)]"><In d={.9} className="shimmer">{c.bride.split(' ')[0]}</In><In d={1.2} className="font-display italic font-medium text-3xl sm:text-4xl md:text-5xl text-gold my-1">&amp;</In><In d={1.5} className="shimmer">{c.groom.split(' ')[0]}</In></h2>
<Divider/><In d={1.8}><p className="max-w-md mx-auto leading-relaxed italic text-maroon/90">{c.invite}</p><p className="font-display font-semibold text-2xl sm:text-3xl mt-5 tracking-wider">{c.dateText}</p></In></div><ScrollHint/></header>}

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
