/**
 * Green lens tint for /glasses-840.webp. Shares its 840×1286 viewBox; the two paths are the
 * transparent openings inside the frame, traced from the image's alpha channel.
 */
const LENSES = [
  "M299 755 L270 759 L257 763 L251 767 L249 771 L247 775 L247 779 L247 783 L247 787 L247 791 L247 795 L248 799 L249 803 L250 807 L251 811 L252 815 L254 819 L256 823 L258 827 L260 831 L263 835 L266 839 L269 843 L274 847 L281 851 L299 855 L330 855 L344 851 L350 847 L353 843 L356 839 L359 835 L361 831 L363 827 L365 823 L366 819 L367 815 L368 811 L369 807 L370 803 L370 799 L370 795 L370 791 L370 787 L369 783 L367 779 L365 775 L361 771 L356 767 L349 763 L338 759 L306 755 Z",
  "M508 755 L473 759 L462 763 L455 767 L450 771 L447 775 L444 779 L442 783 L441 787 L441 791 L441 795 L441 799 L441 803 L442 807 L443 811 L444 815 L445 819 L446 823 L448 827 L450 831 L452 835 L455 839 L458 843 L462 847 L467 851 L481 855 L512 855 L530 851 L537 847 L542 843 L545 839 L549 835 L551 831 L554 827 L556 823 L557 819 L559 815 L560 811 L561 807 L562 803 L563 799 L564 795 L564 791 L564 787 L565 783 L564 779 L564 775 L562 771 L560 767 L554 763 L542 759 L513 755 Z",
];

export function GreenLenses({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 840 1286" className={className} style={{ mixBlendMode: "multiply" }} aria-hidden>
      <defs>
        <radialGradient id="lens-tint" cx="40%" cy="38%" r="75%">
          <stop offset="0" stopColor="rgb(16,185,129)" stopOpacity="0.24" />
          <stop offset="1" stopColor="rgb(5,150,105)" stopOpacity="0.14" />
        </radialGradient>
        <clipPath id="lens-clip">
          {LENSES.map((d) => (
            <path key={d} d={d} />
          ))}
        </clipPath>
      </defs>
      <g>
        {LENSES.map((d) => (
          <path key={d} d={d} fill="url(#lens-tint)" />
        ))}
      </g>
      {/* short glare streaks tucked into the upper outer corners, clear of the pupils */}
      <g clipPath="url(#lens-clip)" opacity="0.6">
        <path d="M249 792 L281 755 L289 755 L252 798 Z M520 755 L530 755 L561 791 L558 797 Z" fill="#fff" />
      </g>
      {/* crisp inner edge so the tint reads as glass, not a blur */}
      {LENSES.map((d) => (
        <path key={`edge-${d}`} d={d} fill="none" stroke="rgb(5,150,105)" strokeOpacity="0.35" strokeWidth="2" />
      ))}
    </svg>
  );
}
