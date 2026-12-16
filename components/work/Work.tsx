"use client";

import { AnimatePresence, m } from "motion/react";
import { ArrowUpRight, Workflow } from "lucide-react";
import { useState } from "react";
import { projects, type Project } from "@/content/experience";
import { ease } from "@/lib/motion";
import { ArchitectureModal } from "../bento/ArchitectureModal";
import { GithubIcon } from "../ui/BrandIcons";
import { TwoTone } from "../ui/TwoTone";

const reveal = (i: number) => ({
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-8% 0px" },
  transition: { duration: 0.7, ease, delay: i * 0.08 },
});

const host = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

function FlowPreview({ p }: { p: Project }) {
  return (
    <ol className="grid w-full max-w-[560px] grid-cols-2 gap-2 px-5 sm:grid-cols-3">
      {p.flow.map((f, i) => (
        <li
          key={f.label}
          className={`flex min-h-[64px] flex-col rounded-xl border px-3 py-2 transition-transform duration-300 ease-out group-hover:-translate-y-1 ${
            i === p.flow.length - 1 ? "border-ink bg-accent" : "border-line bg-card"
          }`}
          style={{ transitionDelay: `${i * 35}ms` }}
        >
          <span className="flex items-baseline justify-between gap-2">
            <span className="truncate text-[13px] font-semibold">{f.label}</span>
            <span className="shrink-0 font-mono text-[10px] text-ink-3">0{i + 1}</span>
          </span>
          <span className="mt-1 block text-balance font-mono text-[10.5px] leading-snug text-ink-3">
            {f.note}
          </span>
        </li>
      ))}
    </ol>
  );
}

function ProjectCard({ p, i, onOpen }: { p: Project; i: number; onOpen: () => void }) {
  return (
    <m.article
      {...reveal(i)}
      layoutId={`project-${p.id}`}
      className="grid overflow-hidden rounded-[28px] border border-line bg-paper-2 md:grid-cols-[1.25fr_1fr]"
    >
      {/* architecture preview: opens the modal */}
      <button
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        aria-label={`See how ${p.title} is wired`}
        className="group dots relative grid min-h-[300px] place-items-center py-16 text-left md:min-h-[380px]"
      >
        <span className="pill pill-sm absolute left-4 top-4 px-3 py-1 text-[12px]">{p.stack.slice(0, 2).join(" · ")}</span>
        {p.live && (
          <span className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-ink px-2.5 py-1 font-mono text-[11px] text-paper">
            <span aria-hidden className="relative flex size-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-accent opacity-75" />
              <span className="relative size-2 rounded-full bg-accent" />
            </span>
            Live
          </span>
        )}
        <FlowPreview p={p} />
        <span className="absolute bottom-4 left-4 flex items-center gap-2 font-mono text-[11px] text-ink-3 opacity-70 transition-opacity duration-300 group-hover:opacity-100">
          <Workflow size={13} aria-hidden /> click to see how it&apos;s wired
        </span>
      </button>

      {/* details + actions */}
      <div className="flex flex-col border-t border-line bg-card p-6 md:border-l md:border-t-0 md:p-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-3">0{i + 1} · Featured project</p>
        <h3 className="mt-3 text-[clamp(1.5rem,2.4vw,2rem)] font-bold leading-tight tracking-tight">{p.title}</h3>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{p.blurb}</p>

        <ul className="mt-5 flex flex-wrap gap-1.5">
          {p.stack.map((s) => (
            <li key={s} className="rounded-full border border-line px-2.5 py-1 font-mono text-[11.5px] text-ink-2">
              {s}
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-8">
          <div className="flex flex-wrap items-center gap-2.5">
            {p.live && (
              <a
                href={p.live}
                target="_blank"
                rel="noreferrer"
                className="group/live inline-flex h-12 items-center gap-2 rounded-full border-2 border-ink bg-accent px-5 text-[15px] font-semibold text-ink shadow-[0_3px_0_var(--ink)] transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0.5"
              >
                <ArrowUpRight
                  size={18}
                  aria-hidden
                  className="transition-transform duration-200 group-hover/live:-translate-y-0.5 group-hover/live:translate-x-0.5"
                />
                Live site
              </a>
            )}
            <a
              href={p.repo}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-5 text-[15px] font-semibold text-paper transition-transform duration-200 hover:-translate-y-0.5"
            >
              <GithubIcon size={16} /> View repo
            </a>
            <button
              type="button"
              onClick={onOpen}
              aria-haspopup="dialog"
              className="inline-flex h-12 items-center rounded-full border border-line px-4 text-[14px] text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink"
            >
              Architecture
            </button>
          </div>
          {p.live && <p className="mt-3 font-mono text-[12px] text-ink-3">Interactive dashboard · {host(p.live)}</p>}
        </div>
      </div>
    </m.article>
  );
}

export function Work() {
  const [open, setOpen] = useState<string | null>(null);
  const project = projects.find((p) => p.id === open);

  return (
    <section id="work" aria-labelledby="work-title" className="mx-auto w-full max-w-[1120px] px-4 py-28 md:py-36">
      <div className="mb-14 text-center">
        <TwoTone id="work-title" first="Selected work." second="Pipelines I built end to end." />
        <p className="mx-auto mt-5 max-w-md text-ink-2">Real data, real pipeline, live dashboard. Open the architecture to see how it&apos;s wired.</p>
      </div>

      <div className="grid gap-4">
        {projects.map((p, i) => (
          <ProjectCard key={p.id} p={p} i={i} onOpen={() => setOpen(p.id)} />
        ))}
      </div>

      <AnimatePresence>{project && <ArchitectureModal key={project.id} project={project} onClose={() => setOpen(null)} />}</AnimatePresence>
    </section>
  );
}
