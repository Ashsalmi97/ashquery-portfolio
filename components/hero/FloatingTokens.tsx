"use client";

import { m, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect } from "react";
import { heroTokens } from "@/content/site";

// Tokens hug the outer edges so they never sit behind the headline or portrait.
// side: anchored to the left or right edge; e: inset from that edge (%); y in %; d: depth 0 (far) … 1 (near).
// m: also shown on phones (short labels in the lower corners, clear of the text).
const layout: { side: "l" | "r"; e: number; y: number; d: number; m?: boolean }[] = [
  { side: "l", e: 3, y: 22, d: 0.9 }, { side: "l", e: 9, y: 40, d: 0.4 }, { side: "r", e: 4, y: 20, d: 0.7 }, { side: "r", e: 3, y: 56, d: 1, m: true },
  { side: "l", e: 4, y: 74, d: 0.6, m: true }, { side: "r", e: 8, y: 78, d: 0.5 }, { side: "l", e: 12, y: 12, d: 0.2 }, { side: "r", e: 12, y: 10, d: 0.3 },
  { side: "l", e: 2, y: 56, d: 0.3 }, { side: "r", e: 3, y: 90, d: 0.8, m: true }, { side: "l", e: 6, y: 90, d: 0.9, m: true }, { side: "r", e: 14, y: 94, d: 0.25 },
  { side: "r", e: 10, y: 34, d: 0.15 }, { side: "l", e: 14, y: 64, d: 0.15 }, { side: "r", e: 14, y: 66, d: 0.2 }, { side: "r", e: 2, y: 40, d: 0.5 },
];

function Token({ label, i, mx, my }: { label: string; i: number; mx: MotionValue<number>; my: MotionValue<number> }) {
  const c = layout[i % layout.length];
  const x = useTransform(mx, (v) => v * 36 * c.d);
  const y = useTransform(my, (v) => v * 24 * c.d);
  const blur = (1 - c.d) * 3.2;
  return (
    <m.span
      className={`absolute font-mono font-medium tracking-tight text-ink-3 ${c.m ? "hidden sm:block" : "hidden lg:block"}`}
      style={{
        [c.side === "l" ? "left" : "right"]: `${c.e}%`,
        top: `${c.y}%`,
        x,
        y,
        fontSize: `${12 + c.d * 12}px`,
        opacity: 0.2 + c.d * 0.15,
        filter: blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : undefined,
      }}
    >
      <span
        className="block animate-drift whitespace-nowrap will-change-transform"
        style={
          {
            // staggered so no two tokens move in step: 6–10s loops, ±6–10px sway, 10–16px bob, ±1.5–3° tilt
            "--dur": `${6 + ((i * 7) % 9) * 0.5}s`,
            "--dx": `${(i % 2 ? 1 : -1) * (6 + (i % 3) * 2)}px`,
            "--dy": `${-10 - (i % 4) * 2}px`,
            "--rot": `${(i % 3 === 1 ? -1 : 1) * (1.5 + (i % 4) * 0.5)}deg`,
            animationDelay: `${-i * 0.9}s`,
          } as React.CSSProperties
        }
      >
        {label}
      </span>
    </m.span>
  );
}

export function FloatingTokens({ opacity }: { opacity?: MotionValue<number> }) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const mx = useSpring(rawX, { stiffness: 50, damping: 18 });
  const my = useSpring(rawY, { stiffness: 50, damping: 18 });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;
    const onMove = (e: PointerEvent) => {
      rawX.set(e.clientX / window.innerWidth - 0.5);
      rawY.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [rawX, rawY]);

  return (
    <m.div aria-hidden className="pointer-events-none absolute inset-0 z-0 select-none" style={{ opacity }}>
      {heroTokens.map((t, i) => (
        <Token key={t} label={t} i={i} mx={mx} my={my} />
      ))}
    </m.div>
  );
}
