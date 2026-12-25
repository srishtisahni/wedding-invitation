// Gold line-art Ganesha (head, crown, ears, trunk) for the top of the opening screen.
export default function Ganesha({ className = '' }) {
  return (
    <svg viewBox="0 0 100 104" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {/* crown (mukut) */}
      <path d="M36 34 C37 24 43 16 50 6 C57 16 63 24 64 34" />
      <path d="M38 27 H62 M40 21 H60" strokeWidth="1.1" />
      <circle cx="50" cy="5" r="1.8" fill="currentColor" stroke="none" />
      <path d="M45 30 L50 24 L55 30" strokeWidth="1.1" />
      {/* ears */}
      <path d="M37 36 C27 30 13 34 12 46 C11 58 20 68 34 64" fill="currentColor" fillOpacity=".12" />
      <path d="M63 36 C73 30 87 34 88 46 C89 58 80 68 66 64" fill="currentColor" fillOpacity=".12" />
      <path d="M33 42 C26 41 21 45 21 51 C21 56 25 59 30 58" strokeWidth="1.1" />
      <path d="M67 42 C74 41 79 45 79 51 C79 56 75 59 70 58" strokeWidth="1.1" />
      {/* head */}
      <path d="M36 34 C34 44 35 56 41 62 M64 34 C66 44 65 56 59 62" />
      <path d="M36 34 H64" />
      {/* tilak and eyes */}
      <path d="M50 37 V43" strokeWidth="2" />
      <path d="M41 46 Q44 44 47 46 Q44 48 41 46 Z M53 46 Q56 44 59 46 Q56 48 53 46 Z" fill="currentColor" stroke="none" />
      {/* tusk */}
      <path d="M58 60 C62 62 64 66 63 70" strokeWidth="2.2" />
      {/* trunk, curling to the left */}
      <path d="M46 50 C44 60 43 70 45 78 C47 88 57 92 61 86 C64 81 60 76 56 78 C53 80 54 84 57 84" />
      <path d="M54 50 C54 58 52 66 52 72" strokeWidth="1.1" />
      <path d="M45 62 H49 M45 68 H49" strokeWidth="1" />
      {/* modak base line */}
      <path d="M30 98 Q50 92 70 98" strokeWidth="1.1" />
      <circle cx="50" cy="96" r="2" fill="currentColor" stroke="none" />
    </svg>
  )
}
