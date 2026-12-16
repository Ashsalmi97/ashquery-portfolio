import type { Transition, Variants } from "motion/react";

export const spring = {
  snappy: { type: "spring", stiffness: 500, damping: 30 } satisfies Transition,
  soft: { type: "spring", stiffness: 170, damping: 22 } satisfies Transition,
  bouncy: { type: "spring", stiffness: 300, damping: 12 } satisfies Transition,
};

export const ease = [0.22, 1, 0.36, 1] as const;

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
};

export const stagger = (s = 0.06, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: s, delayChildren: delay } },
});
