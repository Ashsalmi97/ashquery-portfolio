/**
 * Emerald woven label for /beanie-840.webp. Shares the beanie's 840×1286 viewBox and sits exactly
 * over the original blue tag (measured at x 656–684, y 608–686), a few px larger so no blue shows.
 */
export function AshTag({ className = "" }: { className?: string }) {
  const x = 652;
  const y = 603;
  const w = 37;
  const h = 89;
  const cx = x + w / 2;
  const cy = y + h / 2;
  return (
    <svg viewBox="0 0 840 1286" className={className} aria-hidden>
      <defs>
        <linearGradient id="ash-fill" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#0c9a6c" />
          <stop offset="0.45" stopColor="#10b981" />
          <stop offset="1" stopColor="#0a8a61" />
        </linearGradient>
        <pattern id="ash-weave" width="3" height="3" patternUnits="userSpaceOnUse">
          <path d="M0 1.5 H3" stroke="#000" strokeOpacity="0.12" strokeWidth="0.8" />
        </pattern>
        <filter id="ash-depth" x="-30%" y="-15%" width="160%" height="130%">
          <feDropShadow dx="1.5" dy="2.5" stdDeviation="1.8" floodColor="#000" floodOpacity="0.35" />
        </filter>
      </defs>

      {/* label body, woven texture, soft top highlight */}
      <g filter="url(#ash-depth)">
        <rect x={x} y={y} width={w} height={h} rx="5" fill="url(#ash-fill)" />
      </g>
      <rect x={x} y={y} width={w} height={h} rx="5" fill="url(#ash-weave)" />
      <rect x={x + 1} y={y + 1} width={w - 2} height={h * 0.35} rx="4" fill="#fff" opacity="0.1" />

      {/* stitching */}
      <rect
        x={x + 3.5}
        y={y + 3.5}
        width={w - 7}
        height={h - 7}
        rx="3"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.6"
        strokeWidth="1.2"
        strokeDasharray="3 2.4"
      />

      <text
        x={cx}
        y={cy}
        transform={`rotate(90 ${cx} ${cy})`}
        textAnchor="middle"
        dominantBaseline="central"
        fill="#fff"
        fontSize="19"
        fontWeight="800"
        letterSpacing="1.5"
        style={{ fontFamily: "var(--font-jetbrains), ui-monospace, monospace" }}
      >
        Ash
      </text>
    </svg>
  );
}
