"use client";

import { m } from "motion/react";
import { ease } from "@/lib/motion";

/** Centered two-line display heading: first line ink, second line stone. */
export function TwoTone({
  id,
  first,
  second,
  as: Tag = "h2",
  className = "",
  size = "text-[clamp(2.3rem,5.2vw,4rem)]",
}: {
  id?: string;
  first: string;
  second: string;
  as?: "h1" | "h2";
  className?: string;
  size?: string;
}) {
  return (
    <Tag id={id} className={`display text-balance ${size} ${className}`}>
      <m.span
        className="block"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-8% 0px" }}
        transition={{ duration: 0.7, ease }}
      >
        {first}
      </m.span>
      <m.span
        className="block text-ink-3"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-8% 0px" }}
        transition={{ duration: 0.7, ease, delay: 0.08 }}
      >
        {second}
      </m.span>
    </Tag>
  );
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <span className="pill pill-sm mb-6 px-4 py-1.5 text-[13px]">{children}</span>;
}
