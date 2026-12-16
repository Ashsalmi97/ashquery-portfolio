"use client";

import { m } from "motion/react";
import { BriefcaseBusiness, GraduationCap } from "lucide-react";
import { entries } from "@/content/experience";
import { ease } from "@/lib/motion";
import { TwoTone } from "../ui/TwoTone";

/** Career + academic path, kept apart from the project work above it. */
export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="mx-auto w-full max-w-[1120px] px-4 pb-28 md:pb-36">
      <div className="mb-12 text-center">
        <TwoTone id="experience-title" first="The path so far." second="Experience & education." size="text-[clamp(2rem,4.4vw,3.4rem)]" />
      </div>

      <m.ol
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-8% 0px" }}
        transition={{ duration: 0.7, ease }}
        className="mx-auto max-w-[860px] divide-y divide-line overflow-hidden rounded-[24px] border border-line bg-card"
      >
        {entries.map((e) => {
          const Icon = e.kind === "Education" ? GraduationCap : BriefcaseBusiness;
          return (
            <li key={e.id} className="flex items-start gap-4 px-5 py-5 transition-colors hover:bg-paper-2 md:px-7">
              <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-full border border-line bg-paper-2" aria-hidden>
                <Icon size={17} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-3">{e.kind}</p>
                <p className="mt-0.5 text-[16px] font-semibold leading-snug">{e.title}</p>
                <p className="text-[14px] text-ink-2">
                  {e.org}
                  {e.where ? ` · ${e.where}` : ""}
                </p>
                {e.id === "ensa" && <p className="mt-1 font-mono text-[11px] text-ink-3">12.99/20 · PFE 14.25/20</p>}
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[11px] ${e.when.includes("Present") ? "bg-accent" : "bg-paper-2 text-ink-2"}`}
              >
                {e.when}
              </span>
            </li>
          );
        })}
      </m.ol>
    </section>
  );
}
