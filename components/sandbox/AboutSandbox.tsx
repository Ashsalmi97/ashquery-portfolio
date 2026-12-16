"use client";

import { AnimatePresence, animate, m, useMotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { stickers, type StickerDef } from "@/content/sandbox";
import { spring } from "@/lib/motion";
import { TwoTone } from "../ui/TwoTone";

const W = 104;
const H = 118;

type Size = { w: number; h: number };
type Target = { x: number; y: number; r: number };

function targetFor(i: number, s: StickerDef, tidy: boolean, size: Size): Target {
  if (!tidy) {
    return {
      x: Math.min(size.w - W - 12, Math.max(12, (s.mess.x / 100) * size.w)),
      y: Math.min(size.h - H - 12, Math.max(56, (s.mess.y / 100) * size.h + 40)),
      r: s.mess.r * 1.4,
    };
  }
  const cols = size.w < 560 ? 2 : 4;
  const rows = Math.ceil(stickers.length / cols);
  const col = i % cols;
  const row = Math.floor(i / cols);
  const top = 60;
  const usableH = size.h - top - 70;
  const cw = size.w / cols;
  const ch = usableH / rows;
  return { x: col * cw + (cw - W) / 2, y: top + row * ch + (ch - H) / 2, r: 0 };
}

function Thing({
  s,
  i,
  target,
  ready,
  delay,
  limits,
  tidy,
  version,
  open,
  onToggle,
  onMoved,
}: {
  s: StickerDef;
  i: number;
  target: Target;
  ready: boolean;
  delay: number;
  limits: { left: number; top: number; right: number; bottom: number };
  tidy: boolean;
  version: number;
  open: boolean;
  onToggle: () => void;
  onMoved: () => void;
}) {
  const x = useMotionValue(target.x);
  const y = useMotionValue(target.y);
  const rotate = useMotionValue(target.r);
  const dragged = useRef(false);
  const placed = useRef(false);

  useEffect(() => {
    if (!ready) return;
    const opts = placed.current ? { ...spring.bouncy, delay } : { type: "spring" as const, stiffness: 140, damping: 14, delay: delay * 2 };
    placed.current = true;
    const a = [animate(x, target.x, opts), animate(y, target.y, opts), animate(rotate, target.r, opts)];
    return () => a.forEach((c) => c.stop());
  }, [ready, target.x, target.y, target.r, delay, x, y, rotate, version]);

  const nudge = (dx: number, dy: number) => {
    animate(x, Math.min(limits.right, Math.max(limits.left, x.get() + dx)), spring.snappy);
    animate(y, Math.min(limits.bottom, Math.max(limits.top, y.get() + dy)), spring.snappy);
    onMoved();
  };

  return (
    <m.div
      className="absolute left-0 top-0 touch-none"
      style={{ x, y, rotate, width: W, height: H, zIndex: open ? 30 : undefined, opacity: ready ? 1 : 0 }}
      drag
      dragConstraints={limits}
      dragElastic={0.15}
      dragMomentum
      onDragStart={() => {
        dragged.current = true;
      }}
      onDragEnd={onMoved}
      whileDrag={{ scale: 1.12, rotate: 0, zIndex: 40 }}
    >
      <m.button
        type="button"
        onClick={() => {
          if (dragged.current) {
            dragged.current = false;
            return;
          }
          onToggle();
        }}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 48 : 16;
          const map: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
          const d = map[e.key];
          if (d) {
            e.preventDefault();
            nudge(d[0], d[1]);
          }
        }}
        whileHover={{ scale: 1.08, rotate: -3 }}
        whileTap={{ scale: 0.95 }}
        aria-expanded={open}
        aria-label={`${s.label}. Click for a note; drag or use arrow keys to move.`}
        className="flex size-full cursor-grab select-none flex-col items-center justify-start gap-2 rounded-2xl active:cursor-grabbing"
      >
        <span className="text-[58px] leading-none drop-shadow-[0_10px_8px_rgb(20_20_20/0.22)]" aria-hidden>
          {s.emoji}
        </span>
        <AnimatePresence>
          {tidy && (
            <m.span
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.25 + i * 0.03 }}
              className="flex items-center gap-1.5 whitespace-nowrap font-mono text-[10.5px] text-ink-2"
            >
              <span className="rounded bg-accent px-1 text-ink">{String(i + 1).padStart(2, "0")}</span>
              {s.label.toLowerCase()}
            </m.span>
          )}
        </AnimatePresence>
      </m.button>

      <AnimatePresence>
        {open && (
          <m.div
            role="status"
            initial={{ opacity: 0, y: 6, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.95 }}
            transition={spring.snappy}
            className="pointer-events-none absolute bottom-full left-1/2 mb-1 w-[210px] -translate-x-1/2 rounded-xl border-2 border-ink bg-card px-3 py-2 text-center text-[13px] font-medium leading-snug shadow-[0_3px_0_0_var(--ink)]"
          >
            <span className="block font-mono text-[10px] uppercase text-ink-3">{s.label}</span>
            {s.quip}
          </m.div>
        )}
      </AnimatePresence>
    </m.div>
  );
}

export function AboutSandbox() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size | null>(null);
  const [tidy, setTidy] = useState(false); // which layout the items aim for
  const [moved, setMoved] = useState(false); // someone dragged since the last layout
  const [version, setVersion] = useState(0); // bump to re-snap even if the layout didn't change
  const [open, setOpen] = useState<string | null>(null);
  const isTidy = tidy && !moved;

  useEffect(() => {
    const el = ref.current!;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const set = (v: boolean) => {
    setTidy(v);
    setMoved(false);
    setVersion((n) => n + 1);
    setOpen(null);
  };
  const limits = { left: 0, top: 48, right: Math.max(0, (size?.w ?? W) - W), bottom: Math.max(0, (size?.h ?? H) - H) };

  return (
    <section id="about" aria-labelledby="about-title" className="mx-auto w-full max-w-[1240px] px-4 py-28 text-center md:py-32">
      <span className="pill pill-sm mb-6 px-4 py-1.5 text-[13px]">About me</span>
      <TwoTone id="about-title" first="Everything in its place." second="Mostly." className="[&>span]:mr-[0.25em] md:[&>span]:inline" />
      <p className="mx-auto mt-4 max-w-md text-ink-2">Things I like outside of SQL. Drag to make a mess, click anything for a note.</p>

      <div
        ref={ref}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(null);
        }}
        className="relative mt-10 h-[620px] overflow-hidden rounded-[28px] border border-line bg-card text-left sm:h-[520px]"
      >
        <div className="absolute inset-x-4 top-4 z-20 flex items-center justify-between">
          <span className="whitespace-nowrap rounded-full bg-paper-2 px-3 py-1.5 font-mono text-[11px] text-ink-2"><span className="hidden sm:inline">status: </span>{isTidy ? "suspiciously tidy" : "organized chaos"}</span>
          <button type="button" role="switch" aria-checked={isTidy} onClick={() => set(!isTidy)} className="pill pill-sm h-9 gap-2 whitespace-nowrap px-3 text-[12.5px]">
            Auto layout
            <span className={`relative h-5 w-9 rounded-full transition-colors ${isTidy ? "bg-ink" : "bg-paper-2"}`}>
              <m.span
                className="absolute top-0.5 left-0 size-4 rounded-full shadow"
                animate={{ x: isTidy ? 18 : 2, backgroundColor: isTidy ? "#c6f432" : "#ffffff" }}
                transition={spring.snappy}
              />
            </span>
          </button>
        </div>

        {stickers.map((s, i) => (
          <Thing
            key={s.id}
            s={s}
            i={i}
            ready={!!size}
            target={size ? targetFor(i, s, tidy, size) : { x: 0, y: 0, r: 0 }}
            delay={tidy ? i * 0.04 : (stickers.length - i) * 0.03}
            limits={limits}
            tidy={tidy}
            version={version}
            open={open === s.id}
            onToggle={() => setOpen((o) => (o === s.id ? null : s.id))}
            onMoved={() => setMoved(true)}
          />
        ))}

        <AnimatePresence>
          {!isTidy && (
            <m.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={spring.bouncy}
              className="absolute inset-x-0 bottom-5 z-20 flex justify-center"
            >
              <button type="button" onClick={() => set(true)} className="pill h-11 px-5 text-[14px]">
                ✨ Click to tidy up
              </button>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
