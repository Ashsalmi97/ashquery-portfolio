"use client";

import { m, useScroll, useSpring, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { site } from "@/content/site";
import { ease, spring } from "@/lib/motion";
import { AsciiPortrait } from "./AsciiPortrait";
import { AshTag } from "./AshTag";
import { GreenLenses } from "./GreenLenses";
import { FloatingTokens } from "./FloatingTokens";

const fade = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease, delay },
});

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.4 });

  // headline drifts up and out
  const headY = useTransform(p, [0, 0.3], [0, -70]);
  const headO = useTransform(p, [0, 0.22], [1, 0]);
  // scroll: beanie lifts, tilts and grows a touch; glasses follow at a slower rate (layered parallax)
  const beanieY = useTransform(p, [0.03, 0.55], [0, -140]);
  const beanieRot = useTransform(p, [0.03, 0.55], [0, -8]);
  const beanieScale = useTransform(p, [0.03, 0.55], [1, 1.06]);
  const glassesY = useTransform(p, [0.03, 0.55], [0, -55]);
  const glassesRot = useTransform(p, [0.03, 0.55], [0, 5]);
  // hover: magnetic tilt toward the cursor (beanie ±5px/±2°, glasses ±3px/±1.5°)
  const mx = useSpring(0, spring.soft);
  const my = useSpring(0, spring.soft);
  const bHx = useTransform(mx, (v) => v * 10);
  const bHy = useTransform(my, (v) => v * 8);
  const bHr = useTransform(mx, (v) => v * 4);
  const gHx = useTransform(mx, (v) => v * 6);
  const gHy = useTransform(my, (v) => v * 5);
  const gHr = useTransform(mx, (v) => v * -3);
  // "that's me" line arrives as the hat leaves
  const meO = useTransform(p, [0.42, 0.62], [0, 1]);
  const meY = useTransform(p, [0.42, 0.62], [30, 0]);
  const noteO = useTransform(p, [0, 0.18], [1, 0]);
  const tokensO = useTransform(p, [0, 0.8], [1, 0.35]);

  const [tip, setTip] = useState(0);

  return (
    <section ref={ref} id="top" aria-labelledby="hero-title" className="relative h-[210vh]">
      <div className="sticky top-0 flex h-dvh flex-col items-center overflow-hidden">
        <FloatingTokens opacity={tokensO} />

        {/* headline */}
        <m.div style={{ y: headY, opacity: headO }} className="relative z-10 mt-[max(92px,11vh)] px-5 text-center">
          <h1 id="hero-title" className="display text-[clamp(2.2rem,4.4vw,3.6rem)] text-balance">
            <m.span className="block" {...fade(0.1)}>
              I turn messy data into
            </m.span>
            <m.span className="block text-ink-3" {...fade(0.2)}>
              dashboards people open.
            </m.span>
          </h1>
          <m.p {...fade(0.35)} className="mx-auto mt-4 max-w-xl text-[clamp(1rem,1.4vw,1.15rem)] leading-relaxed text-ink-2">
            Hi, I&apos;m {site.formal}. {site.role}, now doing an MSc in Applied Informatics.
          </m.p>
        </m.div>

        {/* "that's me" */}
        <m.p
          aria-hidden
          style={{ opacity: meO, y: meY }}
          className="display pointer-events-none absolute inset-x-0 top-[max(96px,12vh)] z-10 text-center text-[clamp(2rem,4.2vw,3.4rem)]"
        >
          That&apos;s me.
          <span className="block text-ink-3">Here&apos;s how I work.</span>
        </m.p>

        {/* portrait: takes the height left under the subtitle; the top padding is open air reserved for the beanie */}
        <div className="flex min-h-0 w-full flex-1 items-end justify-center pb-[4vh] pt-[clamp(4.5rem,13vh,7.5rem)]">
        <div
          className="relative z-10 aspect-[550/760] h-full max-h-[min(440px,100vw)]"
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse") return;
            const r = e.currentTarget.getBoundingClientRect();
            mx.set((e.clientX - r.left) / r.width - 0.5);
            my.set((e.clientY - r.top) / r.height - 0.5);
          }}
          onPointerLeave={() => {
            mx.set(0);
            my.set(0);
          }}
        >
          <m.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 110, damping: 18, delay: 0.3 }}>
            <AsciiPortrait label={`Portrait of ${site.name} engraved in fine ink dots, wearing a beanie and green-tinted glasses`} />
          </m.div>

          {/* both webp layers share one 840×1286 frame: lens centres sit on the pupils (Img1.jpeg, scale 0.974) */}
          <div aria-hidden className="pointer-events-none absolute left-[-21.88%] top-[-56.79%] z-20 h-[164.81%] w-[148.76%]">
            <m.div style={{ y: glassesY, rotate: glassesRot }} className="absolute inset-0 origin-[48%_62%] will-change-transform">
              <m.div style={{ x: gHx, y: gHy, rotate: gHr }} className="absolute inset-0 origin-[48%_62%] will-change-transform">
                <m.div
                  initial={{ opacity: 0, y: -24, scale: 1.08 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ ...spring.bouncy, delay: 1.05 }}
                  className="absolute inset-0 origin-[48%_62%]"
                >
                  <GreenLenses className="absolute inset-0 size-full" />
                  <m.img src="/glasses-840.webp" alt="" width={840} height={1286} draggable={false} className="absolute inset-0 size-full select-none" />
                </m.div>
              </m.div>
            </m.div>

            <m.div style={{ y: beanieY, rotate: beanieRot, scale: beanieScale }} className="absolute inset-0 origin-[49%_42%] will-change-transform">
              <m.div style={{ x: bHx, y: bHy, rotate: bHr }} className="absolute inset-0 origin-[49%_42%] will-change-transform">
                {/* beanie + Ash label share one wrapper, so the label lifts, tilts and hops with the hat */}
                <m.div
                  key={tip}
                  initial={tip ? false : { opacity: 0, y: -80 }}
                  animate={tip ? { opacity: 1, y: [0, -46, 0], rotate: [0, -9, 0] } : { opacity: 1, y: 0 }}
                  transition={tip ? { duration: 0.6, ease: [0.34, 1.56, 0.64, 1] } : { ...spring.bouncy, delay: 0.75 }}
                  className="relative size-full origin-[49%_42%]"
                >
                  {/* fit: 91% size, pivoting on the cuff's bottom centre (x 409, y 707 of 840×1286) so the cuff
                      stays snug on the forehead, then lifted a hair */}
                  <div className="absolute inset-0 origin-[48.7%_55%] [transform:translateY(-0.55%)_scale(0.91)]">
                    <m.img src="/beanie-840.webp" alt="" width={840} height={1286} draggable={false} className="absolute inset-0 size-full select-none" />
                    <AshTag className="absolute inset-0 size-full" />
                  </div>
                </m.div>
              </m.div>
            </m.div>
          </div>

          {/* say hi / tip the hat */}
          <m.button
            type="button"
            onClick={() => setTip((t) => t + 1)}
            style={{ opacity: noteO }}
            initial={{ opacity: 0, scale: 0.6, rotate: -8 }}
            animate={{ opacity: 1, scale: 1, rotate: 4 }}
            whileHover={{ rotate: 0, scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            transition={{ ...spring.bouncy, delay: 0.9 }}
            className="pill absolute right-[-12%] top-[-15%] z-30 h-10 whitespace-nowrap px-4 text-[14px] sm:right-[calc(-40%-12px)] sm:top-[16%]"
            aria-label="Hi, I'm AS. Tip the hat"
          >
            Hi, I&apos;m AS <span className="inline-block origin-[70%_70%] animate-[wave_1.6s_ease-in-out_2]">👋</span>
          </m.button>

          {/* handwritten note */}
          <m.div
            aria-hidden
            style={{ opacity: noteO }}
            className="pointer-events-none absolute right-[calc(100%-0.5rem)] top-[40%] z-30 hidden whitespace-nowrap -rotate-6 font-hand text-[26px] leading-[0.95] text-signal sm:block"
          >
            Achraf Salmi,
            <br />
            if we&apos;re being formal
            <svg viewBox="0 0 120 50" className="ml-16 mt-1 h-10 w-24 text-signal" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M4 8 C 30 40, 70 44, 110 30" />
              <path d="M98 22 L 111 30 L 99 39" />
            </svg>
          </m.div>
        </div>
        </div>
      </div>
    </section>
  );
}
