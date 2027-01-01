'use client';

import React, { useEffect, useRef } from 'react';

/**
 * Paints the source picture into a tiny canvas where 1px = 1 halftone cell.
 * `tone` is the colour that prints solid (black on light, white on dark).
 */
export type HalftonePaint = (
  ctx: CanvasRenderingContext2D,
  cols: number,
  rows: number,
  tone: { solid: string; dark: boolean }
) => void | Promise<void>;

interface HalftoneProps {
  paint: HalftonePaint;
  /** Cell size in CSS px */
  cell?: number;
  /** Shrinks the cells on narrow screens to keep at least this many across */
  minCols?: number;
  /** Smallest dot inside the picture, 0–1, so highlights keep their shape */
  floor?: number;
  className?: string;
}

const GLYPHS = 'ΕΥΝΙΚΗΑΛΞΔΡΟΣΩΨΦΘΠ';
const REVEAL_MS = 1400;
const LENS = 90;

// Stable per-cell noise, so the pattern doesn't change between redraws
const hash = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

/** Halftone made of squares; the ones near the cursor turn into Greek letters. */
const Halftone: React.FC<HalftoneProps> = ({ paint, cell: maxCell = 8, minCols = 0, floor = 0.12, className }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ink = new Float32Array(0);
    let cell = maxCell;
    let cols = 0;
    let rows = 0;
    let color = '';
    let frame = 0;
    let run = 0;
    let start = 0;
    let visible = false;
    let alive = true;
    // Last box we actually built for, so mobile toolbar show/hide (which fires
    // ResizeObserver without really changing the layout) can't repaint the
    // picture at a new scale mid-scroll.
    let builtW = 0;
    let builtH = 0;
    const mouse = { x: 0, y: 0, power: 0, target: 0 };

    const draw = (now: number) => {
      frame = 0;
      if (visible && !start) start = now;
      const t = reduced ? 1 : start ? Math.min((now - start) / REVEAL_MS, 1) : 0;
      mouse.power += (mouse.target - mouse.power) * 0.15;
      if (Math.abs(mouse.target - mouse.power) < 0.01) mouse.power = mouse.target;

      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      ctx.fillStyle = color;
      ctx.font = `600 ${cell * 1.5}px "EB Garamond", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const v = ink[y * cols + x];
          if (v <= 0) continue;
          const grow = Math.max(0, Math.min(1, t * 2 - hash(x, y)));
          const px = (x + 0.5) * cell;
          const py = (y + 0.5) * cell;

          if (mouse.power > 0) {
            const d = Math.hypot(px - mouse.x, py - mouse.y);
            if (d < LENS * mouse.power) {
              // Letters need more room than squares: use every other cell
              if ((x + y) % 2 === 0) {
                ctx.globalAlpha = 0.25 + v * 0.75;
                ctx.fillText(GLYPHS[Math.floor(hash(y, x) * GLYPHS.length)], px, py);
                ctx.globalAlpha = 1;
              }
              continue;
            }
          }
          const s = v * grow * cell;
          ctx.fillRect(px - s / 2, py - s / 2, s, s);
        }
      }
      if ((start && t < 1) || mouse.power !== mouse.target) schedule();
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const build = async () => {
      const id = ++run;
      const w = Math.round(canvas.clientWidth);
      const h = Math.round(canvas.clientHeight);
      if (!w || !h) return;
      if (w === builtW && h === builtH) return;
      builtW = w;
      builtH = h;
      const size = minCols ? Math.min(maxCell, w / minCols) : maxCell;
      const c = Math.ceil(w / size);
      const r = Math.ceil(h / size);
      const dark = document.documentElement.classList.contains('dark');

      const small = document.createElement('canvas');
      small.width = c;
      small.height = r;
      const sctx = small.getContext('2d', { willReadFrequently: true });
      if (!sctx) return;
      sctx.imageSmoothingQuality = 'high';
      try {
        await paint(sctx, c, r, { solid: dark ? '#fff' : '#000', dark });
      } catch {
        return; // decorative: leave it blank if the picture fails to load
      }
      if (!alive || id !== run) return;

      const { data } = sctx.getImageData(0, 0, c, r);
      const next = new Float32Array(c * r);
      for (let i = 0; i < next.length; i++) {
        const lum = data[i * 4] / 255;
        const alpha = data[i * 4 + 3] / 255;
        const tone = dark ? lum : 1 - lum;
        const v = (floor + (1 - floor) * Math.pow(tone, 0.8)) * alpha;
        next[i] = v < 0.05 ? 0 : v;
      }
      ink = next;
      cell = size;
      cols = c;
      rows = r;
      color = getComputedStyle(canvas).color;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    };

    const onMove = (e: PointerEvent) => {
      if (reduced || e.pointerType === 'touch') return;
      const box = canvas.getBoundingClientRect();
      mouse.x = e.clientX - box.left;
      mouse.y = e.clientY - box.top;
      const inside =
        mouse.x >= 0 && mouse.y >= 0 && mouse.x <= box.width && mouse.y <= box.height;
      if (!inside && !mouse.power && !mouse.target) return;
      mouse.target = inside ? 1 : 0;
      schedule();
    };

    const sizes = new ResizeObserver(build);
    sizes.observe(canvas);
    const theme = new MutationObserver(() => {
      builtW = 0;
      builtH = 0;
      build();
    });
    theme.observe(document.documentElement, { attributeFilter: ['class'] });
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      visible = true;
      schedule();
      seen.disconnect();
    });
    seen.observe(canvas);
    window.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      sizes.disconnect();
      theme.disconnect();
      seen.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, [paint, maxCell, minCols, floor]);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
};

export const loadImage = async (src: string) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
};

export default Halftone;
