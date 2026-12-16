"use client";

import { useEffect, useRef } from "react";

/** Source photo, and the head crop drawn from it (source pixels). Overlays in Hero.tsx are aligned to this crop. */
export const PORTRAIT = { src: "/Img1.jpeg", w: 1024, h: 1024 };
export const CROP = { x: 240, y: 30, w: 550, h: 760 };

// Density mask in source pixels: an ellipse around the head (soft edge), times a fade that
// starts at the beard line, so the neck and collar never get ink. It pushes tone toward
// white rather than cutting alpha, so there is no outline where it ends.
const FACE = { cx: 515, cy: 400, rx: 265, ry: 365, feather: 0.18 };
const CHIN = { from: 695, to: 765 };

// Tone, tuned offline against Img1.jpeg
const LO_PCT = 0.01; // black point
const HI_PCT = 0.93; // white point: only the brightest 7% (specular forehead, nose tip) blows out
const GAMMA = 0.95; // keeps the midtones that give the cheeks and temples their volume
const SHARPEN = 0.35; // light unsharp on a 3×3 box: crisper lids and brows without halos

/**
 * Engraving ink tiers: error diffusion picks the nearest tier per cell, so dot density AND
 * opacity both follow the tone. Radii are in grid cells (≈0.75 / 0.95 / 1.2 css px dots).
 */
const TIERS = [
  { ink: 0.2, r: 0.32 }, // light: cheek and forehead midtones
  { ink: 0.55, r: 0.4 }, // charcoal: nose sides, jaw, temples
  { ink: 1, r: 0.5 }, // deep: beard, brows, eyes, hair
] as const;
const LEVELS = [0, ...TIERS.map((t) => t.ink)];

const INK: [number, number, number] = [17, 17, 17];
const GLOW: [number, number, number] = [5, 150, 105]; // emerald, matches the lenses

// Idle shimmer: a tiny random subset of dots breathes each tick
const SHIMMER_MS = 85;
const SHIMMER_SHARE = 0.005;

type Dot = { x: number; y: number; k: number };

/** Stable per-cell noise in [-0.5, 0.5): the jitter that breaks up rows and columns. */
function hash(i: number, salt: number) {
  let h = (i * 374761393 + salt * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296 - 0.5;
}

const rgb = (c: readonly number[]) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;

export function AsciiPortrait({ label, className = "" }: { label: string; className?: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = boxRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let img: HTMLImageElement | null = null;
    const base = document.createElement("canvas"); // static engraving at device resolution
    let dots: Dot[] = [];
    let rowStart: Int32Array = new Int32Array(1); // dots are pushed row by row: index of each row's first dot
    let rows = 0;
    let cell = 0;
    let W = 0;
    let H = 0;
    let dpr = 1;
    let raf = 0;
    let idleTimer = 0;
    let introStart = 0;
    let hover = 0; // 0..1, eased
    let alive = true;
    let visible = true;
    const pointer = { x: 0, y: 0, inside: false };

    function build() {
      if (!img) return;
      W = box.clientWidth;
      H = (W * CROP.h) / CROP.w;
      if (!W) return;
      dpr = Math.min(2.5, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);

      const cols = Math.round(Math.min(300, Math.max(200, W / 1.2)));
      cell = W / cols;
      rows = Math.round(H / cell);

      // sample the crop at engraving resolution (two steps for a cleaner downscale)
      const mid = document.createElement("canvas");
      mid.width = cols * 2;
      mid.height = rows * 2;
      const mc = mid.getContext("2d")!;
      mc.imageSmoothingQuality = "high";
      mc.drawImage(img, CROP.x, CROP.y, CROP.w, CROP.h, 0, 0, mid.width, mid.height);
      const s = document.createElement("canvas");
      s.width = cols;
      s.height = rows;
      const sc = s.getContext("2d", { willReadFrequently: true })!;
      sc.imageSmoothingQuality = "high";
      sc.drawImage(mid, 0, 0, cols, rows);
      const px = sc.getImageData(0, 0, cols, rows).data;

      const n = cols * rows;
      const lum = new Float32Array(n);
      const mask = new Float32Array(n);
      const inside: number[] = [];
      const sx = CROP.w / cols;
      const sy = CROP.h / rows;
      for (let i = 0; i < n; i++) {
        const o = i * 4;
        lum[i] = (0.2126 * px[o] + 0.7152 * px[o + 1] + 0.0722 * px[o + 2]) / 255;
        const X = CROP.x + ((i % cols) + 0.5) * sx;
        const Y = CROP.y + (((i / cols) | 0) + 0.5) * sy;
        const d = Math.hypot((X - FACE.cx) / FACE.rx, (Y - FACE.cy) / FACE.ry);
        const chin = Math.min(1, Math.max(0, (CHIN.to - Y) / (CHIN.to - CHIN.from)));
        mask[i] = Math.min(1, Math.max(0, (1 - d) / FACE.feather)) * chin;
        if (mask[i] > 0.7) inside.push(lum[i]);
      }
      inside.sort((a, b) => a - b);
      const lo = inside[Math.floor(inside.length * LO_PCT)] ?? 0;
      const hi = inside[Math.floor(inside.length * HI_PCT)] ?? 1;

      // levels → light unsharp → gamma → darkness, scaled by the mask
      const t = new Float32Array(n);
      for (let i = 0; i < n; i++) t[i] = Math.min(1, Math.max(0, (lum[i] - lo) / Math.max(1e-3, hi - lo)));
      const err = new Float32Array(n);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          let sum = 0;
          for (let dy = -1; dy <= 1; dy++) {
            const yy = Math.min(rows - 1, Math.max(0, y + dy));
            for (let dx = -1; dx <= 1; dx++) sum += t[yy * cols + Math.min(cols - 1, Math.max(0, x + dx))];
          }
          const i = y * cols + x;
          const v = Math.min(1, Math.max(0, t[i] + SHARPEN * (t[i] - sum / 9)));
          err[i] = (1 - Math.pow(v, GAMMA)) * mask[i];
        }
      }

      // multi-level Floyd–Steinberg, serpentine scan: each cell snaps to the nearest ink tier
      dots = [];
      rowStart = new Int32Array(rows + 1);
      for (let y = 0; y < rows; y++) {
        rowStart[y] = dots.length;
        const ltr = y % 2 === 0;
        const dir = ltr ? 1 : -1;
        for (let j = 0; j < cols; j++) {
          const x = ltr ? j : cols - 1 - j;
          const i = y * cols + x;
          const v = err[i];
          let k = 0;
          for (let l = 1; l < LEVELS.length; l++) if (Math.abs(LEVELS[l] - v) < Math.abs(LEVELS[k] - v)) k = l;
          const e = v - LEVELS[k];
          if (k > 0) {
            dots.push({
              x: (x + 0.5 + hash(i, 1) * 0.7) * cell,
              y: (y + 0.5 + hash(i, 2) * 0.7) * cell,
              k: k - 1,
            });
          }
          const xf = x + dir;
          const xb = x - dir;
          if (xf >= 0 && xf < cols) err[i + dir] += (e * 7) / 16;
          if (y + 1 < rows) {
            const r = i + cols;
            if (xb >= 0 && xb < cols) err[r - dir] += (e * 3) / 16;
            err[r] += (e * 5) / 16;
            if (xf >= 0 && xf < cols) err[r + dir] += e / 16;
          }
        }
      }
      rowStart[rows] = dots.length;

      // bake: one path per ink tier
      base.width = canvas.width;
      base.height = canvas.height;
      const b = base.getContext("2d")!;
      b.setTransform(dpr, 0, 0, dpr, 0, 0);
      b.fillStyle = rgb(INK);
      TIERS.forEach((tier, k) => {
        const p = new Path2D();
        const r = tier.r * cell;
        for (const d of dots) {
          if (d.k !== k) continue;
          p.moveTo(d.x + r, d.y);
          p.arc(d.x, d.y, r, 0, Math.PI * 2);
        }
        b.globalAlpha = tier.ink;
        b.fill(p);
      });
      b.globalAlpha = 1;
    }

    /** Dots whose rows fall within [y0, y1] (layout px). */
    function rowRange(y0: number, y1: number) {
      const r0 = Math.max(0, Math.floor(y0 / cell) - 1);
      const r1 = Math.min(rows, Math.ceil(y1 / cell) + 1);
      return [rowStart[r0], rowStart[r1]] as const;
    }

    function shimmer() {
      const count = Math.max(1, Math.round(dots.length * SHIMMER_SHARE));
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (let s = 0; s < count; s++) {
        const d = dots[(Math.random() * dots.length) | 0];
        const tier = TIERS[d.k];
        const r = tier.r * cell;
        // lift the dot out, then set it back down a hair off and a touch lighter or darker
        ctx.globalCompositeOperation = "destination-out";
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(d.x, d.y, r * 1.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = Math.min(1, tier.ink * (0.7 + Math.random() * 0.5));
        ctx.fillStyle = rgb(INK);
        ctx.beginPath();
        ctx.arc(d.x + (Math.random() - 0.5), d.y + (Math.random() - 0.5), r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function draw(now: number) {
      raf = 0;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(base, 0, 0);

      // intro: soft top → bottom reveal
      const ip = reduce ? 1 : Math.min(1, (now - introStart) / 1000);
      if (ip < 1) {
        const edge = (1 - Math.pow(1 - ip, 3)) * 1.25;
        const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
        g.addColorStop(0, "#000");
        g.addColorStop(Math.max(0, Math.min(1, edge - 0.25)), "#000");
        g.addColorStop(Math.max(0, Math.min(1, edge)), "rgba(0,0,0,0)");
        ctx.globalCompositeOperation = "destination-in";
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.globalCompositeOperation = "source-over";
      } else if (!reduce) {
        shimmer();
      }

      // hover: ease in/out, then a gentle ripple + emerald glow on the dots near the cursor
      hover += ((pointer.inside ? 1 : 0) - hover) * 0.12;
      if (hover < 0.01 && !pointer.inside) hover = 0;
      if (hover > 0 && ip >= 1) {
        const R = W * 0.17;
        const pad = cell * 2;
        const x0 = pointer.x - R - pad;
        const y0 = pointer.y - R - pad;
        const size = 2 * (R + pad);
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.beginPath();
        ctx.rect(x0, y0, size, size);
        ctx.clip();
        ctx.clearRect(x0, y0, size, size);
        const [a, z] = rowRange(y0 - pad, y0 + size + pad);
        for (let j = a; j < z; j++) {
          const d = dots[j];
          if (d.x < x0 - pad || d.x > x0 + size + pad) continue;
          const tier = TIERS[d.k];
          const dx = d.x - pointer.x;
          const dy = d.y - pointer.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          let x = d.x;
          let y = d.y;
          let r = tier.r * cell;
          let alpha: number = tier.ink;
          let c: readonly number[] = INK;
          if (dist < R) {
            const f = 1 - dist / R;
            const k = hover * f * f * (3 - 2 * f); // smoothstep falloff
            const wave = Math.sin(dist / (cell * 4) - now * 0.008) * cell * 1.2 * k;
            x += (dx / dist) * wave;
            y += (dy / dist) * wave;
            r *= 1 + 0.3 * k;
            alpha = Math.min(1, alpha + 0.35 * k); // light ink glows up a little
            const mix = Math.min(1, k * 1.1);
            c = [INK[0] + (GLOW[0] - INK[0]) * mix, INK[1] + (GLOW[1] - INK[1]) * mix, INK[2] + (GLOW[2] - INK[2]) * mix];
          }
          ctx.globalAlpha = alpha;
          ctx.fillStyle = rgb(c);
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (ip < 1 || hover > 0) raf = requestAnimationFrame(draw);
      else scheduleIdle();
    }

    // idle ticks run ~12×/s, and only while the portrait is on screen and the tab is visible
    function scheduleIdle() {
      window.clearTimeout(idleTimer);
      if (reduce || !alive || !visible || document.hidden) return;
      idleTimer = window.setTimeout(kick, SHIMMER_MS);
    }
    function kick() {
      if (!raf && alive && dots.length) raf = requestAnimationFrame(draw);
    }

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      // the canvas may be scaled by a parent transform: map back to layout px
      pointer.x = ((e.clientX - r.left) / r.width) * W;
      pointer.y = ((e.clientY - r.top) / r.height) * H;
      pointer.inside = true;
      kick();
    };
    const onLeave = () => {
      pointer.inside = false;
      kick();
    };
    const onVisibility = () => {
      if (!document.hidden) kick();
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) kick();
    });
    io.observe(box);

    let resizeRaf = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        build();
        kick();
      });
    });

    const image = new Image();
    image.decoding = "async";
    image.src = PORTRAIT.src;
    image
      .decode()
      .then(() => {
        if (!alive) return;
        img = image;
        build();
        introStart = performance.now();
        ro.observe(box);
        kick();
      })
      .catch(() => {
        /* photo failed to load: leave the space empty rather than break the hero */
      });

    if (!reduce) {
      box.addEventListener("pointermove", onMove);
      box.addEventListener("pointerleave", onLeave);
    }
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizeRaf);
      window.clearTimeout(idleTimer);
      io.disconnect();
      ro.disconnect();
      box.removeEventListener("pointermove", onMove);
      box.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div ref={boxRef} className={`relative w-full ${className}`} style={{ aspectRatio: `${CROP.w} / ${CROP.h}` }}>
      <canvas ref={canvasRef} role="img" aria-label={label} className="absolute inset-0 size-full" />
    </div>
  );
}
