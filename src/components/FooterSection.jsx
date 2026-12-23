import {motion} from 'framer-motion'
import c from '../weddingConfig'
import {Mandala,Divider,Reveal,Toran} from './Deco'
import {Diyas} from './Effects'
import {Instagram} from 'lucide-react'

export default function FooterSection(){
  return <footer className="velvet text-center overflow-hidden">
    <Toran/>
    <div className="px-6 py-28">
      <motion.div initial={{rotate:-90,scale:.4,opacity:0}} whileInView={{rotate:0,scale:1,opacity:1}} viewport={{once:true}} transition={{duration:2.2}} className="w-56 mx-auto">
        <Mandala/>
      </motion.div>
      <Reveal delay={.4}>
        <p className="font-display italic text-xl sm:text-2xl my-6 max-w-md mx-auto leading-relaxed text-ivory/95">Thank you for being part of our story. We can't wait to celebrate with you.</p>        <h2 className="bride-groom-names text-4xl sm:text-6xl text-champagne drop-shadow-[0_2px_16px_rgba(232,214,172,0.4)] py-2">{c.bride.split(' ')[0]} <span className="font-display italic font-medium text-2xl sm:text-3xl text-gold mx-1">&amp;</span> {c.groom.split(' ')[0]}</h2>
        <Divider dark/>
        <p className="font-display font-semibold text-2xl sm:text-3xl tracking-wider text-champagne mt-2">{c.dateText}</p>
        <p className="text-gold text-3xl mt-4" aria-hidden="true">❀ ❦ ❀</p>
        <Diyas/>
        {c.instagram&&(
          <a
            href={`https://www.instagram.com/${c.instagram}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 mt-10 text-champagne hover:text-ivory [filter:drop-shadow(0_0_6px_rgba(232,214,172,0.75))_drop-shadow(0_2px_16px_rgba(232,214,172,0.45))] transition-colors font-display text-xl tracking-wide leading-none"
          >
            <Instagram size={24} strokeWidth={1.6} className="block flex-none" aria-hidden="true"/>
            {/* leading-none + small lift: Cormorant's tall line box otherwise makes the text sit low */}
            <span className="block leading-none -translate-y-[2px]">@{c.instagram}</span>
          </a>
        )}
        {c.hashtag&&(
          // same font and colour as "Srishti & Vaibhav" above, at a smaller size
          <p className="bride-groom-names mt-4 text-2xl sm:text-3xl text-champagne drop-shadow-[0_2px_16px_rgba(232,214,172,0.4)]">{c.hashtag}</p>
        )}
      </Reveal>
    </div>
  </footer>
}
