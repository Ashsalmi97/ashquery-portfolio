"use client";

import { AnimatePresence, m } from "motion/react";
import { useNow } from "@/lib/useNow";

const zones = [
  { city: "Kaunas", flag: "🇱🇹", tz: "Europe/Vilnius", home: true },
  { city: "London", flag: "🇬🇧", tz: "Europe/London" },
  { city: "New York", flag: "🇺🇸", tz: "America/New_York" },
  { city: "Casablanca", flag: "🇲🇦", tz: "Africa/Casablanca" },
];

const fmtCache = new Map<string, Intl.DateTimeFormat>();
function parts(ms: number, tz: string) {
  let f = fmtCache.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
    fmtCache.set(tz, f);
  }
  const p = Object.fromEntries(f.formatToParts(ms).map((x) => [x.type, x.value]));
  return { h: p.hour, m: p.minute, s: p.second };
}

function status(hour: number) {
  if (hour >= 8 && hour < 18) return { emoji: "🎧", text: "in the zone" };
  if (hour >= 18) return { emoji: "☕", text: "debugging" };
  return { emoji: "😴", text: "offline" };
}

function Roll({ value }: { value: string }) {
  return (
    <span className="relative inline-block h-[1em] overflow-hidden align-top leading-none">
      <AnimatePresence mode="popLayout" initial={false}>
        <m.span
          key={value}
          initial={{ y: "100%" }}
          animate={{ y: "0%" }}
          exit={{ y: "-100%" }}
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
          className="inline-block"
        >
          {value}
        </m.span>
      </AnimatePresence>
    </span>
  );
}

export function WorldClocks() {
  const now = useNow();
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {zones.map((z, i) => {
        const t = now ? parts(now, z.tz) : null;
        const st = t ? status(Number(t.h)) : null;
        return (
          <m.li
            key={z.city}
            initial={{ opacity: 0, y: 20, rotate: z.home ? -3 : 0 }}
            whileInView={{ opacity: 1, y: 0, rotate: z.home ? -3 : 0 }}
            whileHover={{ y: -4, rotate: z.home ? -1 : 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 260, damping: 20, delay: i * 0.06 }}
            className={`relative rounded-2xl border-2 border-ink p-3.5 text-ink shadow-[0_4px_0_0_#000] ${z.home ? "bg-accent" : "bg-card"}`}
          >
            {z.home && <span className="absolute -top-3 left-3 rounded-full border-2 border-ink bg-card px-2 py-0.5 font-mono text-[10px] font-medium">home base</span>}
            <p className="flex items-center justify-between text-[13px] font-semibold">
              {z.city} <span aria-hidden>{z.flag}</span>
            </p>
            <p className="display tnum mt-1 text-[34px] leading-none" aria-label={t ? `${z.city} time ${t.h}:${t.m}` : undefined}>
              {t ? (
                <>
                  {t.h}:{t.m}
                  {z.home && (
                    <span className="text-[18px] text-ink/50">
                      :<Roll value={t.s} />
                    </span>
                  )}
                </>
              ) : (
                "--:--"
              )}
            </p>
            <p className={`mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10.5px] ${z.home ? "bg-card/70" : "bg-paper-2"}`}>
              {st ? (
                <>
                  <span aria-hidden>{st.emoji}</span> {st.text}
                </>
              ) : (
                "…"
              )}
            </p>
          </m.li>
        );
      })}
    </ul>
  );
}
