"use client";

import { m } from "motion/react";
import { spring } from "@/lib/motion";

const pop = (i: number) => ({
  initial: { opacity: 0, y: 12, scale: 0.96 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { ...spring.soft, delay: 0.05 + i * 0.06 },
});

export function CleanVisual() {
  return (
    <div className="text-center">
      <m.p {...pop(0)} className="display tnum text-[clamp(3.5rem,8vw,6rem)] leading-none">
        6<span className="text-ink-3"> / 10</span>
      </m.p>
      <m.p {...pop(1)} className="mt-3 font-mono text-[13px] text-ink-2">
        asks that move the numbers
      </m.p>
    </div>
  );
}

const dag = [
  ["raw_orders", "raw_crm", "raw_erp"],
  ["stg_orders", "stg_customers"],
  ["fct_revenue", "dim_customer"],
  ["sales_dashboard"],
];

export function DbtVisual() {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex items-center gap-3 md:gap-6">
        {dag.map((col, ci) => (
          <div key={ci} className="flex items-center gap-3 md:gap-6">
            <div className="flex flex-col gap-2">
              {col.map((n, ni) => (
                <m.span
                  key={n}
                  {...pop(ci * 2 + ni)}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] md:text-[12px] ${
                    ci === dag.length - 1 ? "border-ink bg-accent" : "border-line bg-card"
                  }`}
                >
                  <span className="text-[#4d8a00]" aria-hidden>
                    ✓
                  </span>
                  {n}
                </m.span>
              ))}
            </div>
            {ci < dag.length - 1 && (
              <m.span {...pop(ci * 2 + 1)} aria-hidden className="font-mono text-ink-3">
                →
              </m.span>
            )}
          </div>
        ))}
      </div>
      <m.p {...pop(8)} className="pill pill-sm px-4 py-1.5 font-mono text-[13px]">
        ✓ 128 / 128 tests passed
      </m.p>
    </div>
  );
}

const jobs = [
  { tool: "airflow", name: "elt_daily", when: "06:00 daily", ok: true },
  { tool: "github actions", name: "dbt build on every PR", when: "on push", ok: true },
  { tool: "dbt", name: "source freshness", when: "every hour", ok: true },
  { tool: "slack", name: "alert on failure", when: "quiet since March", ok: false },
];

export function AutomateVisual() {
  return (
    <ul className="w-[min(520px,80vw)] divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
      {jobs.map((j, i) => (
        <m.li key={j.name} {...pop(i)} className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink-3">{j.tool}</p>
            <p className="truncate text-[14px] font-semibold">{j.name}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden font-mono text-[12px] text-ink-3 sm:inline">{j.when}</span>
            <span className={`rounded-full px-2.5 py-1 font-mono text-[11px] ${j.ok ? "bg-accent" : "bg-paper-2 text-ink-2"}`}>{j.ok ? "✓ success" : "😴 idle"}</span>
          </div>
        </m.li>
      ))}
    </ul>
  );
}

const bars = [42, 55, 48, 63, 58, 71, 66, 79, 74, 88, 83, 96];

export function VisualizeVisual() {
  return (
    <div className="w-[min(560px,82vw)] rounded-2xl border border-line bg-card p-4 text-left">
      <div className="grid grid-cols-3 gap-2">
        {[
          ["Revenue", "€1.42M", "+11%"],
          ["Orders", "31,904", "+6%"],
          ["Data trust", "100%", "tested"],
        ].map(([k, v, d], i) => (
          <m.div key={k} {...pop(i)} className="rounded-xl bg-paper-2 px-3 py-2.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-ink-3">{k}</p>
            <p className="display tnum text-[clamp(1rem,2vw,1.4rem)]">{v}</p>
            <p className="font-mono text-[11px] text-[#4d8a00]">{d}</p>
          </m.div>
        ))}
      </div>
      <div className="mt-3 flex h-[clamp(70px,12vh,120px)] items-end gap-1.5">
        {bars.map((b, i) => (
          <m.span
            key={i}
            className={`flex-1 origin-bottom rounded-t-[4px] ${i === bars.length - 1 ? "bg-accent outline outline-1 outline-ink" : "bg-ink/85"}`}
            style={{ height: `${b}%` }}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ ...spring.soft, delay: 0.15 + i * 0.03 }}
          />
        ))}
      </div>
      <p className="mt-2 font-mono text-[10px] text-ink-3">sample numbers · no real NDAs were harmed</p>
    </div>
  );
}
