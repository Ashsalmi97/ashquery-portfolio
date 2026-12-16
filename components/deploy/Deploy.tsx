"use client";

import { AnimatePresence, m, useAnimate, useMotionValueEvent, useTransform } from "motion/react";
import { RotateCcw } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { spring } from "@/lib/motion";
import { useHold } from "@/lib/useHold";
import { TwoTone } from "../ui/TwoTone";

const BURST = ["✓", "▲", "●", "{}", "✓", "■", "◆", "✓", "★", "()", "✓", "▲"];
const LOGS = ["dbt deps", "dbt seed", "dbt run --select marts", "dbt test", "docker push", "airflow trigger"];

export function Deploy() {
  const [done, setDone] = useState(false);
  const shaking = useRef(false);
  const [scope, animate] = useAnimate();

  const onComplete = useCallback(() => {
    setDone(true);
    shaking.current = false;
    navigator.vibrate?.(30);
  }, []);

  const { progress, handlers, reset } = useHold({ duration: 1.6, onComplete, disabled: done });
  const log = useTransform(progress, (v) => (v === 0 ? "press & hold, the pipeline answers" : `$ ${LOGS[Math.min(LOGS.length - 1, Math.floor(v * LOGS.length))]}`));
  const pct = useTransform(progress, (v) => `${Math.round(v * 100)}%`);

  useMotionValueEvent(progress, "change", (v) => {
    const should = v > 0.6 && v < 1;
    if (should === shaking.current || !scope.current) return;
    shaking.current = should;
    if (should) animate(scope.current, { x: [0, -2, 2, -2, 2, 0] }, { duration: 0.25, repeat: Infinity });
    else animate(scope.current, { x: 0 }, { duration: 0.1 });
  });

  return (
    <section id="ship" aria-labelledby="ship-title" className="mx-auto w-full max-w-[1000px] px-4 py-24 text-center md:py-28">
      <TwoTone id="ship-title" first="Deploy on a Friday?" second="Hold my coffee." />

      <div className="dots relative mx-auto mt-12 grid h-[340px] place-items-center overflow-hidden rounded-[24px] border border-line bg-paper-2">
        <AnimatePresence mode="wait" initial={false}>
          {!done ? (
            <m.div key="idle" exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.18 }} className="flex flex-col items-center gap-4">
              <m.button
                ref={scope}
                type="button"
                {...handlers}
                whileTap={{ scale: 0.96 }}
                transition={spring.snappy}
                aria-label="Hold to run pipeline. Press and hold, or hold Space or Enter."
                className="relative h-14 w-[280px] touch-none select-none overflow-hidden rounded-full bg-ink text-[15px] font-semibold text-paper shadow-[0_6px_0_0_#000]"
              >
                <m.span aria-hidden className="absolute inset-0 origin-left bg-accent" style={{ scaleX: progress }} />
                <span className="relative z-10 text-white mix-blend-difference">↑ Hold to run pipeline</span>
              </m.button>
              <p className="flex gap-3 font-mono text-[12px] text-ink-3" aria-hidden>
                <m.span>{log}</m.span>
                <m.span className="tnum text-ink-2">{pct}</m.span>
              </p>
            </m.div>
          ) : (
            <m.div
              key="done"
              role="status"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={spring.bouncy}
              className="relative flex flex-col items-center gap-3"
            >
              {BURST.map((g, i) => {
                const a = (i / BURST.length) * Math.PI * 2;
                return (
                  <m.span
                    key={i}
                    aria-hidden
                    className="pointer-events-none absolute left-1/2 top-1/2 font-mono text-[15px] font-bold text-ink"
                    initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
                    animate={{ x: Math.cos(a) * 220, y: Math.sin(a) * 120, opacity: 0, scale: 1.3, rotate: i * 40 }}
                    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {g}
                  </m.span>
                );
              })}
              <span className="pill px-6 py-3 text-[16px]">
                <span className="grid size-6 place-items-center rounded-full bg-accent text-[13px]">✓</span>
                128/128 dbt tests passed · Shipped!
              </span>
              <button type="button" onClick={() => (reset(), setDone(false))} className="inline-flex items-center gap-1.5 font-mono text-[12px] text-ink-2 hover:text-ink">
                <RotateCcw size={12} aria-hidden /> run it back
              </button>
            </m.div>
          )}
        </AnimatePresence>
      </div>
      <p className="mt-5 text-[14px] text-ink-2">
        <b className="text-ink">Ship it properly.</b> Tests, review, then prod. The button is just for fun.
      </p>
    </section>
  );
}
