/** Flat little beanie: used for the nav logo and section marks. */
export function BeanieGlyph({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 48" className={className} aria-hidden>
      <path d="M8 34 C 8 14, 20 4, 32 4 C 44 4, 56 14, 56 34 Z" fill="#3a3a3a" />
      <g stroke="#2a2a2a" strokeWidth="1.4" opacity="0.7">
        <path d="M18 33 C 18 18, 24 9, 31 7" fill="none" />
        <path d="M26 33 C 26 18, 29 9, 33 6" fill="none" />
        <path d="M38 33 C 38 18, 36 9, 34 6" fill="none" />
        <path d="M46 33 C 46 18, 41 9, 35 7" fill="none" />
      </g>
      <rect x="5" y="30" width="54" height="13" rx="6.5" fill="#262626" />
      <g stroke="#3d3d3d" strokeWidth="1.6">
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1={10 + i * 4.3} y1="32" x2={10 + i * 4.3} y2="41" />
        ))}
      </g>
      <rect x="50" y="31" width="4" height="9" rx="1" fill="#c6f432" />
    </svg>
  );
}
