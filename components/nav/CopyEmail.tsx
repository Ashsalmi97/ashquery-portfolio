"use client";

import { AnimatePresence, m } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { spring } from "@/lib/motion";

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

export function useCopyEmail() {
  const [copied, setCopied] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  const run = async () => {
    if (!(await copy(site.email))) {
      window.location.href = `mailto:${site.email}`;
      return;
    }
    setCopied(true);
    clearTimeout(t.current);
    t.current = setTimeout(() => setCopied(false), 1800);
  };
  return { copied, run };
}

/** Email address + lime "Copy" button inside one bordered pill. */
export function CopyEmail({ showAddress = true }: { showAddress?: boolean }) {
  const { copied, run } = useCopyEmail();
  return (
    <div className="pill h-11 gap-0 p-1 pl-1">
      {showAddress && <span className="hidden px-3 font-mono text-[12.5px] font-medium text-ink-2 lg:inline">{site.email}</span>}
      <m.button
        layout
        type="button"
        onClick={run}
        whileTap={{ scale: 0.94 }}
        transition={spring.snappy}
        aria-label={copied ? "Email copied" : `Copy email address ${site.email}`}
        className="relative h-full overflow-hidden rounded-full bg-accent px-4 text-[13.5px] font-semibold text-ink"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <m.span
            key={copied ? "y" : "n"}
            className="inline-block whitespace-nowrap"
            initial={{ y: 18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -18, opacity: 0 }}
            transition={spring.snappy}
          >
            {copied ? "Copied! ✓" : "Copy email"}
          </m.span>
        </AnimatePresence>
      </m.button>
      <span className="sr-only" aria-live="polite">
        {copied ? "Email address copied to clipboard" : ""}
      </span>
    </div>
  );
}
