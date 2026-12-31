"use client";

import { useEffect, useRef } from "react";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
};

const COLORS = ["#F2D68B", "#D4AF37", "#FFFFFF", "#FFE9B8", "#BFC7DB"];
const BURST_TIMES = [0, 420, 880, 1380, 1950];
const POSITIONS = [
  [0.28, 0.24],
  [0.72, 0.2],
  [0.5, 0.34],
  [0.2, 0.42],
  [0.8, 0.4],
];
const MAX_DURATION = 5200;

/** A finite, lightweight gold fireworks sequence triggered by `active` changes. */
export default function Fireworks({ active }: { active: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (active === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let raf = 0;
    let last = performance.now();
    let scheduled = BURST_TIMES.length;
    const particles: Particle[] = [];
    const timers: ReturnType<typeof setTimeout>[] = [];

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const burst = (cx: number, cy: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const speed = 70 + Math.random() * 150;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 35,
          size: 1.2 + Math.random() * 1.8,
          alpha: 1,
          decay: 0.48 + Math.random() * 0.35,
          color: COLORS[i % COLORS.length],
        });
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.vy += 110 * dt;
        p.vx *= Math.exp(-dt * 1.3);
        p.vy *= Math.exp(-dt * 0.75);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha -= p.decay * dt;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (scheduled === 0 && particles.length === 0) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    resize();
    window.addEventListener("resize", resize);

    BURST_TIMES.forEach((delay, i) => {
      timers.push(
        setTimeout(() => {
          const [px, py] = POSITIONS[i % POSITIONS.length];
          burst(width * px, height * py, 38);
          scheduled -= 1;
          if (!raf) {
            last = performance.now();
            raf = requestAnimationFrame(frame);
          }
        }, delay),
      );
    });

    // Safety net so the loop can never outlive the finite sequence.
    timers.push(
      setTimeout(() => {
        cancelAnimationFrame(raf);
        raf = 0;
        particles.length = 0;
        ctx.clearRect(0, 0, width, height);
      }, MAX_DURATION),
    );

    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      ctx.clearRect(0, 0, width, height);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 size-full"
    />
  );
}
