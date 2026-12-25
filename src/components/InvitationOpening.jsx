import {useEffect,useState} from 'react'; import {AnimatePresence,motion,useReducedMotion} from 'framer-motion'; import c from '../weddingConfig'; import {Mandala,Ambient} from './Deco'; import {startMusic} from './MusicController'
// First name on line 1, surname on line 2, so both names always break the same way
export const twoLines=(n)=>{const i=n.indexOf(' ');return i<0?n:<>{n.slice(0,i)}<br/>{n.slice(i+1)}</>}
// While the doors are showing, paint the page and the browser's bars maroon
// (Safari/Chrome tint their top and bottom bars from these), then restore cream.
// same shade as inside the arch card (bg-deep at 95% over the velvet doors)
const OPENER_BG='#5a0f27',PAGE_BG='#fff9ef'
function useBrowserChrome(open){useEffect(()=>{
 const color=open?PAGE_BG:OPENER_BG
 document.documentElement.style.backgroundColor=color;document.body.style.backgroundColor=color
 let meta=document.querySelector('meta[name="theme-color"]')
 if(!meta){meta=document.createElement('meta');meta.name='theme-color';document.head.appendChild(meta)}
 meta.content=color},[open])}
// Start downloading the Ganesha while guests are still on the doors screen, so it's ready
// (decoded) by the time they tap "Enter invitation" and the intro begins
function usePreloadGanesha(){useEffect(()=>{if(!c.ganeshaImage)return
 const img=new Image();img.decoding='async';img.src=c.ganeshaImage;img.decode?.().catch(()=>{})},[])}
export default function InvitationOpening({open,onOpen}){const still=useReducedMotion(),[go,setGo]=useState(false);useBrowserChrome(open);usePreloadGanesha()
const enter=()=>{if(go)return;setGo(true);startMusic();setTimeout(onOpen,still?0:800)}
const name=(t,d)=><motion.span className="block" initial={{opacity:0,y:20,filter:'blur(8px)'}} animate={{opacity:1,y:0,filter:'blur(0px)'}} transition={{delay:d,duration:1.2}}>{t}</motion.span>
return <AnimatePresence>{!open&&<motion.div key="o" className="fixed inset-0 z-50 overflow-hidden" exit={{opacity:.99}} transition={{duration:1.9}}>
{[-1,1].map(s=><motion.div key={s} exit={still?{opacity:0}:{x:s*102+'%'}} transition={{duration:1.8,ease:[.7,0,.2,1]}} className={`velvet absolute inset-y-0 w-1/2 overflow-hidden border-gold ${s<0?'left-0 border-r-4':'right-0 border-l-4'} border-double`}>
<div className={`absolute top-1/2 -translate-y-1/2 w-[120vmin] h-[120vmin] opacity-30 ${s<0?'-right-[60vmin]':'-left-[60vmin]'}`}><Mandala className="spin w-full h-full"/></div></motion.div>)}
<Ambient/>
<motion.div exit={{opacity:0,scale:1.15}} transition={{duration:.8}} className="relative h-full overflow-y-auto flex text-ivory text-center p-6">
<motion.div animate={{boxShadow:go?'0 0 90px 20px #c5a05a':'0 0 30px 0 #c5a05a44'}} className="frame m-auto bg-deep/95 rounded-t-[999px] px-6 pt-20 pb-10 w-full max-w-sm">
<p className="font-display italic text-champagne text-lg sm:text-xl tracking-wide">You are invited to the wedding of</p>
<h1 className="bride-groom-names text-4xl sm:text-5xl my-4 text-champagne drop-shadow-[0_2px_14px_rgba(232,214,172,0.45)]">{name(twoLines(c.bride),.4)}{name(<span className="font-display italic font-medium text-2xl sm:text-3xl text-gold my-1">&amp;</span>,.9)}{name(twoLines(c.groom),1.3)}</h1><p className="font-display text-xl sm:text-2xl tracking-wider text-champagne/95">{c.dateText}</p>
<button onClick={enter} className="btn !bg-gradient-to-r from-champagne to-gold !text-deep font-semibold tracking-wide mt-7">Enter invitation</button></motion.div></motion.div>
{go&&!still&&[...Array(24)].map((_,i)=><motion.i key={i} className="absolute left-1/2 top-1/2 w-2 h-2 rounded-full bg-champagne" animate={{x:Math.cos(i)*(90+i*9),y:Math.sin(i)*(90+i*9),opacity:0}} transition={{duration:1.4}}/>)}
</motion.div>}</AnimatePresence>}
