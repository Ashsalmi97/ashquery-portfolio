"use client";

import { AnimatePresence, m, useMotionValueEvent, useScroll } from "motion/react";
import { BarChart3, Database, Eraser, Timer, Workflow } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { asks, steps } from "@/content/asks";
import { spring } from "@/lib/motion";
import { scrollToTarget, useLenis } from "../providers/Providers";
import { BeanieGlyph } from "../ui/BeanieGlyph";
import { AutomateVisual, CleanVisual, DbtVisual, VisualizeVisual } from "./StepVisuals";

const icons = [Database, Eraser, Workflow, Timer, BarChart3];
const badges = ["10 new requests", "6 that matter", "128 / 128 tests", "3 jobs scheduled", "live · refreshed 06:00"];

function Note({ a, step, box }: { a: (typeof asks)[number]; step: number; box: { w: number; h: number } }) {
  const filtered = step >= 1;
  const gone = filtered && !a.matters;
  const showOutcome = step >= 4 && a.outcome;
  // rails hug the window edges (and overlap them, on purpose)
  const pct =
    filtered && a.rail
      ? { x: a.rail.side === "l" ? -9 : 85, y: 10 + a.rail.row * 29, r: a.rail.side === "l" ? -2 : 2 }
      : { x: a.pos.x, y: a.pos.y, r: a.pos.r };

  return (
    <m.div
      className="note absolute left-0 top-0 w-[clamp(170px,17vw,210px)] p-3 will-change-transform [backface-visibility:hidden]"
      initial={false}
      animate={{
        x: (pct.x / 100) * box.w,
        y: (pct.y / 100) * box.h + (gone ? 60 : 0),
        rotate: pct.r,
        opacity: box.w ? (gone ? 0 : 1) : 0,
        scale: gone ? 0.85 : 1,
      }}
      transition={spring.soft}
      style={{ zIndex: a.matters ? 2 : 1 }}
      aria-hidden={gone || undefined}
    >
      <p className="font-mono text-[10px] uppercase tracking-wider text-ink-3">{a.team}</p>
      <p className="mt-1 text-[13px] font-semibold leading-snug">{a.ask}</p>
      <AnimatePresence initial={false}>
        {showOutcome && (
          <m.div
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={spring.soft}
            className="origin-top"
          >
            <div className="mt-2 flex items-baseline gap-2 rounded-md bg-accent-2 px-2 py-1">
              <span className="display tnum text-[18px] text-[#3a6b00]">{a.outcome!.value}</span>
              <span className="text-[11px] leading-tight text-ink-2">{a.outcome!.label}</span>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </m.div>
  );
}

export function Process() {
  const ref = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [step, setStep] = useState(0);
  const notesRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = notesRef.current!;
    let raf = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() =>
        setBox((b) => (b.w === el.clientWidth && b.h === el.clientHeight ? b : { w: el.clientWidth, h: el.clientHeight })),
      );
    });
    ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);
  // only touch React state when the step actually changes, not on every scroll frame
  const stepRef = useRef(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const next = Math.min(steps.length - 1, Math.max(0, Math.floor(v * steps.length * 0.999)));
    if (next !== stepRef.current) {
      stepRef.current = next;
      setStep(next);
    }
  });

  const jump = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const range = el.offsetHeight - window.innerHeight;
    scrollToTarget(lenis, top + range * ((i + 0.5) / steps.length) + 80);
  };

  const s = steps[step];

  return (
    <section ref={ref} id="process" aria-labelledby="process-title" className="relative h-[460vh] scroll-mt-0">
      <div className="sticky top-0 flex h-dvh flex-col [contain:layout_paint] items-center justify-center gap-[2.2vh] px-4 pt-16">
        {/* heading */}
        <div className="flex items-center gap-4">
          <BeanieGlyph className="hidden h-16 w-20 shrink-0 sm:block" />
          <h2 id="process-title" className="display text-[clamp(1.8rem,3.4vw,2.9rem)]">
            One pipeline,
            <span className="block text-ink-3">
              one job: <span className="text-ink">numbers people trust.</span>
            </span>
          </h2>
        </div>

        {/* step tabs */}
        <ol className="flex max-w-full items-center gap-1 overflow-x-auto px-1 pb-1.5 sm:gap-2">
          {steps.map((st, i) => {
            const Icon = icons[i];
            const active = i === step;
            return (
              <li key={st.id} className="flex items-center gap-1 sm:gap-2">
                <button
                  type="button"
                  onClick={() => jump(i)}
                  aria-current={active ? "step" : undefined}
                  className={`relative flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition-colors ${active ? "text-ink" : "text-ink-3 hover:text-ink-2"}`}
                >
                  {active && <m.span layoutId="step-pill" className="pill absolute inset-0 -z-0" transition={spring.snappy} />}
                  <Icon size={15} className="relative" aria-hidden />
                  <span className={`relative ${active ? "" : "hidden sm:inline"}`}>{st.label}</span>
                </button>
                {i < steps.length - 1 && <span aria-hidden className="h-px w-3 bg-line sm:w-8" />}
              </li>
            );
          })}
        </ol>

        {/* canvas window */}
        <div className="relative h-[min(56vh,540px)] w-[min(1000px,90vw)] rounded-[20px] [contain:layout] [transform:translateZ(0)] border border-line bg-card shadow-[0_30px_60px_-30px_rgb(20_20_20/0.35)]">
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="flex gap-1" aria-hidden>
                <span className="size-2.5 rounded-full bg-line" />
                <span className="size-2.5 rounded-full bg-line" />
                <span className="size-2.5 rounded-full bg-line" />
              </span>
              <span className="hidden font-mono text-[11px] text-ink-3 sm:inline">warehouse · sample project</span>
            </div>
            <AnimatePresence mode="popLayout" initial={false}>
              <m.span
                key={badges[step]}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="rounded-full bg-ink px-2.5 py-1 font-mono text-[11px] text-paper"
              >
                {badges[step]}
              </m.span>
            </AnimatePresence>
          </div>

          <div className="dots absolute inset-x-0 bottom-0 top-[42px] grid place-items-center rounded-b-[20px]">
            <AnimatePresence mode="wait">
              <m.div key={s.id} exit={{ opacity: 0, y: -10, transition: { duration: 0.18 } }} className="grid place-items-center px-4">
                {step === 1 && <CleanVisual />}
                {step === 2 && <DbtVisual />}
                {step === 3 && <AutomateVisual />}
                {step === 4 && <VisualizeVisual />}
              </m.div>
            </AnimatePresence>
          </div>

          {/* sticky-note asks (desktop) */}
          <div ref={notesRef} className="pointer-events-none absolute inset-x-[2%] bottom-[2%] top-[48px] hidden md:block">
            {asks.map((a) => (
              <Note key={a.id} a={a} step={step} box={box} />
            ))}
          </div>

          {/* mobile: asks as a compact stack */}
          {step === 0 && (
            <ul className="absolute inset-x-3 bottom-3 top-[52px] flex flex-col gap-2 overflow-hidden md:hidden">
              {asks.slice(0, 5).map((a, i) => (
                <m.li key={a.id} {...{ initial: { opacity: 0, x: -10 }, animate: { opacity: 1, x: 0 }, transition: { delay: i * 0.05 } }} className="note px-3 py-2" style={{ rotate: `${a.pos.r / 2}deg` }}>
                  <span className="font-mono text-[10px] uppercase text-ink-3">{a.team} · </span>
                  <span className="text-[13px] font-semibold">{a.ask}</span>
                </m.li>
              ))}
            </ul>
          )}
        </div>

        {/* caption */}
        <AnimatePresence mode="wait">
          <m.p
            key={s.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="max-w-xl text-center text-[14px] text-ink-2"
            aria-live="polite"
          >
            <b className="text-ink">{s.label}.</b> {s.caption}
          </m.p>
        </AnimatePresence>
      </div>
    </section>
  );
}
