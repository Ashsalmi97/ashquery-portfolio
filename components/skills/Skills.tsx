"use client";

import { AnimatePresence, LayoutGroup, m } from "motion/react";
import { useMemo, useState } from "react";
import { skillCategories } from "@/content/skills";
import { spring } from "@/lib/motion";
import { TwoTone } from "../ui/TwoTone";

type Filter = "all" | string;

export function Skills() {
  const [filter, setFilter] = useState<Filter>("all");
  const items = useMemo(
    () =>
      skillCategories
        .filter((c) => filter === "all" || c.id === filter)
        .flatMap((c) => c.skills.map((s) => ({ key: `${c.id}-${s}`, skill: s, cat: c.id }))),
    [filter],
  );
  const tabs = [{ id: "all", label: "All" }, ...skillCategories.map((c) => ({ id: c.id, label: c.short }))];

  return (
    <section id="stack" aria-labelledby="stack-title" className="mx-auto w-full max-w-[1000px] px-4 py-28 text-center md:py-32">
      <TwoTone id="stack-title" first="The toolbox." second="Filter it like a WHERE clause." />
      <p className="mx-auto mt-5 max-w-md text-ink-2">From the warehouse to the boardroom slide, and the engineering degree in between.</p>

      <div className="mt-10 flex justify-center">
        <div role="radiogroup" aria-label="Filter skills" className="pill flex-wrap justify-center gap-0 p-1">
          {tabs.map((t) => {
            const active = filter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setFilter(t.id)}
                className={`relative rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${active ? "text-paper" : "text-ink-2 hover:text-ink"}`}
              >
                {active && <m.span layoutId="skills-tab" className="absolute inset-0 rounded-full bg-ink" transition={spring.snappy} />}
                <span className="relative">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <LayoutGroup>
        <m.ul layout className="mx-auto mt-8 flex max-w-[900px] flex-wrap justify-center gap-2" aria-live="polite">
          <AnimatePresence mode="popLayout" initial={false}>
            {items.map(({ key, skill, cat }) => (
              <m.li
                key={key}
                layout
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={spring.snappy}
                whileHover={{ y: -3, rotate: -1.5 }}
                className={`cursor-default rounded-full border px-3.5 py-1.5 text-[14px] font-medium ${
                  cat === "stack" ? "border-ink bg-accent-2" : "border-line bg-card"
                }`}
              >
                {skill}
              </m.li>
            ))}
          </AnimatePresence>
        </m.ul>
      </LayoutGroup>
      <p className="mt-6 font-mono text-[12px] text-ink-3">{items.length} skills · modern data stack highlighted</p>
    </section>
  );
}
