"use client";

import Lenis from "lenis";
import { LazyMotion, MotionConfig } from "motion/react";
import { createContext, useContext, useEffect, useState } from "react";

const loadFeatures = () => import("./features").then((r) => r.default);

const LenisContext = createContext<Lenis | null>(null);
export const useLenis = () => useContext(LenisContext);

export function scrollToTarget(lenis: Lenis | null, target: string | number) {
  if (lenis) lenis.scrollTo(target, { offset: -80, duration: 1.2 });
  else if (typeof target === "number") window.scrollTo({ top: target, behavior: "smooth" });
  else document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    const instance = new Lenis({
      autoRaf: true,
      lerp: 0.1,
      anchors: { offset: -80 },
      respectReducedMotion: true,
    });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- instance only exists on the client
    setLenis(instance);
    return () => instance.destroy();
  }, []);

  return (
    <LenisContext.Provider value={lenis}>
      <MotionConfig reducedMotion="user">
        <LazyMotion features={loadFeatures}>{children}</LazyMotion>
      </MotionConfig>
    </LenisContext.Provider>
  );
}
