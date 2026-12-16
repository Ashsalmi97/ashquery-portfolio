"use client";

import { m } from "motion/react";
import { TrendingUp, X, ArrowUpRight } from "lucide-react";
import { useEffect, useRef } from "react";
import type { Project } from "@/content/experience";
import { spring } from "@/lib/motion";
import { GithubIcon } from "../ui/BrandIcons";
import { useLenis } from "../providers/Providers";

export function ArchitectureModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    lenis?.stop();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && dialogRef.current) {
        const f = dialogRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      lenis?.start();
      prev?.focus?.();
    };
  }, [onClose, lenis]);

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center p-3 sm:p-6">
      <m.div
        aria-hidden
        className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <m.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`modal-${project.id}`}
        layoutId={`project-${project.id}`}
        transition={spring.soft}
        className="relative max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-[28px] border border-line bg-card p-6 shadow-card md:p-10"
        data-lenis-prevent
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 grid size-10 place-items-center rounded-full border border-line transition-colors hover:bg-paper-2"
        >
          <X size={18} aria-hidden />
        </button>

        <m.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <span className="rounded-full bg-accent px-2.5 py-1 font-mono text-[11px] text-accent-ink">{project.status}</span>
          <h3 id={`modal-${project.id}`} className="mt-4 pr-10 text-3xl font-semibold tracking-tight md:text-4xl">
            {project.title}
          </h3>
          <p className="mt-3 max-w-xl text-lg text-ink-2">{project.blurb}</p>

          <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-3">Architecture</p>
          <ol className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
            {project.flow.map((f, i) => (
              <m.li
                key={f.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...spring.soft, delay: 0.2 + i * 0.06 }}
                className={`flex min-h-[84px] flex-col justify-between rounded-2xl border px-4 py-3 ${
                  i === project.flow.length - 1 ? "border-ink bg-accent" : "border-line bg-paper-2"
                }`}
              >
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold tracking-tight">{f.label}</span>
                  <span aria-hidden className="shrink-0 font-mono text-[10.5px] text-ink-3">
                    {i < project.flow.length - 1 ? `0${i + 1} →` : `0${i + 1} ✓`}
                  </span>
                </span>
                <span className="mt-1.5 text-balance font-mono text-[11.5px] leading-snug text-ink-2">{f.note}</span>
              </m.li>
            ))}
          </ol>

          <div className="mt-8 flex flex-wrap gap-2">
            {project.stack.map((s) => (
              <span key={s} className="rounded-full border border-line px-3 py-1 font-mono text-[12px] text-ink-2">
                {s}
              </span>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            {project.live && (
              <a
                href={project.live}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-accent px-5 font-semibold text-ink shadow-[0_3px_0_var(--ink)] transition-transform duration-200 hover:-translate-y-0.5"
              >
                <ArrowUpRight size={17} aria-hidden /> Live site
              </a>
            )}
            <a
              href={project.repo}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 font-semibold text-paper transition-transform duration-200 hover:-translate-y-0.5"
            >
              <GithubIcon size={16} /> View repo
            </a>
            <span className="inline-flex h-11 items-center gap-2 rounded-full border border-line px-5 font-mono text-[13px] text-ink-2">
              <TrendingUp size={14} aria-hidden /> {project.stat.value} {project.stat.label}
            </span>
          </div>
        </m.div>
      </m.div>
    </div>
  );
}
