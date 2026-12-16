"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { scrollToTarget, useLenis } from "../providers/Providers";
import { WorldClocks } from "./WorldClocks";

export function Footer() {
  const lenis = useLenis();

  const links = [
    { href: site.linkedin, label: "LinkedIn ↗" },
    { href: site.github, label: "GitHub ↗" },
    { href: `mailto:${site.email}`, label: "Email ↗" },
  ];

  return (
    <footer id="contact" className="px-3 pb-3">
      <div className="relative overflow-hidden rounded-[36px] bg-ink px-6 pt-14 text-paper md:px-12 md:pt-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.25fr] lg:items-start">
          <h2 className="display text-[clamp(2rem,3.6vw,3rem)]">
            Based in Kaunas 🇱🇹.
            <span className="block text-paper/45">Working with London, New York &amp; Casablanca, on their time too.</span>
          </h2>
          <div>
            <WorldClocks />
            <p className="mt-5 inline-flex rounded-full bg-accent px-3 py-1 font-mono text-[11.5px] text-ink">✦ all four overlap 16:00–18:00 Kaunas time</p>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {links.map((l) => (
              <a key={l.label} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="pill h-10 px-4 text-[13.5px]">
                {l.label}
              </a>
            ))}
          </div>
          <button type="button" onClick={() => scrollToTarget(lenis, 0)} className="pill h-10 px-4 text-[13.5px]">
            <ArrowUp size={14} aria-hidden /> Back to top
          </button>
        </div>

        <FooterName name={site.name} />

        <div className="relative -mx-6 flex flex-wrap items-center justify-between gap-2 border-t border-paper/10 bg-ink px-6 py-4 font-mono text-[11.5px] text-paper/55 md:-mx-12 md:px-12">
          <span>© 2026 Achraf Salmi</span>
          <span>Built with curiosity, SQL, and too much coffee.</span>
        </div>
      </div>
    </footer>
  );
}

/**
 * Big footer name: letters rise in one after another once the word is 30% on screen, and the beanie
 * drops onto the top of the first letter. Plays once; transform + opacity only.
 */
function FooterName({ name }: { name: string }) {
  const wordRef = useRef<HTMLDivElement>(null);
  const firstRef = useRef<HTMLSpanElement>(null);
  const hatRef = useRef<HTMLImageElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const w = wordRef.current!;
    const first = firstRef.current!;
    const hat = hatRef.current!;

    // seat the hat's cuff (77% down the image) on the ink top of the first letter, centred on its peak
    const place = () => {
      const cs = getComputedStyle(w);
      const fs = parseFloat(cs.fontSize);
      const lh = parseFloat(getComputedStyle(first).lineHeight) || fs * 0.8;
      const c = document.createElement("canvas");
      const pad = Math.ceil(fs * 0.2);
      const cw = Math.ceil(fs * 1.4);
      const base = Math.ceil(fs * 1.2);
      c.width = cw;
      c.height = Math.ceil(fs * 1.6);
      const x = c.getContext("2d", { willReadFrequently: true })!;
      x.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
      const ch = first.textContent ?? "";
      x.fillText(ch, pad, base);
      const mt = x.measureText(ch);
      const row = x.getImageData(0, Math.round(base - mt.actualBoundingBoxAscent * 0.9), cw, 1).data;
      let l = -1;
      let r = -1;
      for (let i = 0; i < cw; i++)
        if (row[i * 4 + 3] > 128) {
          if (l < 0) l = i;
          r = i;
        }
      if (l < 0) return;
      const peak = (l + r) / 2 - pad;
      const A = mt.fontBoundingBoxAscent;
      const D = mt.fontBoundingBoxDescent;
      const inkTop = (lh - (A + D)) / 2 + A - mt.actualBoundingBoxAscent;
      w.style.setProperty("--hx", `${first.offsetLeft + peak - hat.offsetWidth * 0.5}px`);
      w.style.setProperty("--hy", `${first.offsetTop + inkTop + fs * 0.045 - hat.offsetHeight * 0.77}px`);
    };

    const io = new IntersectionObserver(
      ([e], o) => {
        if (e.isIntersecting) {
          place();
          setInView(true);
          o.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(w);
    window.addEventListener("resize", place);
    document.fonts?.ready.then(place);
    return () => {
      io.disconnect();
      window.removeEventListener("resize", place);
    };
  }, []);

  return (
    <div
      ref={wordRef}
      aria-hidden
      className={`ft-word display pointer-events-none relative mt-20 md:mt-24 select-none whitespace-nowrap text-center text-[13.6vw] leading-[0.8] md:text-[clamp(4rem,15.5vw,15rem)] tracking-[-0.05em] text-paper ${inView ? "in" : ""}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative, sized in em */}
      <img ref={hatRef} src="/beanie-footer.webp" alt="" width={383} height={300} draggable={false} className="ft-hat" />
      {[...name].map((c, k) =>
        c === " " ? (
          <span key={k} className="ft-sp" style={{ "--k": k } as React.CSSProperties} />
        ) : (
          <span key={k} ref={k === 0 ? firstRef : undefined} style={{ "--k": k } as React.CSSProperties}>
            {c}
          </span>
        ),
      )}
    </div>
  );
}
