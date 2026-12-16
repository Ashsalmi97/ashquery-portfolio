"use client";

import { animate, useMotionValue, type AnimationPlaybackControls } from "motion/react";
import { useCallback, useEffect, useRef } from "react";

/**
 * Press-and-hold driver. Returns a 0→1 motion value plus handlers for
 * pointer and keyboard (Space / Enter). Releasing early springs back to 0.
 */
export function useHold({ duration = 1.6, onComplete, disabled = false }: { duration?: number; onComplete: () => void; disabled?: boolean }) {
  const progress = useMotionValue(0);
  const anim = useRef<AnimationPlaybackControls | null>(null);
  const holding = useRef(false);
  const done = useRef(onComplete);
  useEffect(() => {
    done.current = onComplete;
  }, [onComplete]);

  const start = useCallback(() => {
    if (disabled || holding.current) return;
    holding.current = true;
    anim.current?.stop();
    const remaining = duration * (1 - progress.get());
    anim.current = animate(progress, 1, {
      duration: remaining,
      ease: "linear",
      onComplete: () => {
        holding.current = false;
        done.current();
      },
    });
  }, [disabled, duration, progress]);

  const cancel = useCallback(() => {
    if (!holding.current) return;
    holding.current = false;
    anim.current?.stop();
    anim.current = animate(progress, 0, { type: "spring", stiffness: 400, damping: 30 });
  }, [progress]);

  const reset = useCallback(() => {
    anim.current?.stop();
    progress.set(0);
  }, [progress]);

  useEffect(() => () => anim.current?.stop(), []);

  const handlers = {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.button !== 0) return;
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
      start();
    },
    onPointerUp: cancel,
    onPointerCancel: cancel,
    onLostPointerCapture: cancel,
    onKeyDown: (e: React.KeyboardEvent) => {
      if ((e.key === " " || e.key === "Enter") && !e.repeat) {
        e.preventDefault();
        start();
      }
    },
    onKeyUp: (e: React.KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter") cancel();
    },
    onBlur: cancel,
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  };

  return { progress, handlers, reset };
}
