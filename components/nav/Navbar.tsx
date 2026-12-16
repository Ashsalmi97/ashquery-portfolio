"use client";

import { m, useMotionValueEvent, useScroll } from "motion/react";
import { useState } from "react";
import { nav, site } from "@/content/site";
import { spring } from "@/lib/motion";
import { BeanieGlyph } from "../ui/BeanieGlyph";
import { CopyEmail } from "./CopyEmail";

export function Navbar() {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 320);
  });

  return (
    <m.header
      initial={{ y: -90 }}
      animate={{ y: hidden ? -110 : 0 }}
      transition={spring.soft}
      className="fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-3 px-4 pt-4 sm:px-6"
    >
      <a href="#top" className="pill group h-11 pl-1.5 pr-4" aria-label={`${site.name}, back to top`}>
        <BeanieGlyph className="h-7 w-9 transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-12" />
        <span className="display text-[17px] tracking-tight">{site.initials}</span>
      </a>

      <nav aria-label="Main" className="pill hidden h-11 gap-0 px-1.5 md:flex">
        {nav.map((n) => (
          <a key={n.href} href={n.href} className="rounded-full px-3.5 py-1.5 text-[13.5px] font-semibold transition-colors hover:bg-paper-2">
            {n.label}
          </a>
        ))}
      </nav>

      <CopyEmail />
    </m.header>
  );
}
