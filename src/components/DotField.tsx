'use client';

import { useEffect, useRef } from 'react';

const GAP = 16; // px entre puntos de la trama
const R = 90; // radio de la "mancha" que deja el ratón
const FADE = 0.975; // cuánto queda de la mancha en cada fotograma

// Trama de puntos detrás del texto: el ratón la entinta al pasar (los puntos crecen) y se seca poco a poco.
export default function DotField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    let cols = 0;
    let rows = 0;
    let ink = new Float32Array(0);

    const resize = () => {
      const dpr = Math.min(devicePixelRatio, 2);
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(innerWidth / GAP) + 1;
      rows = Math.ceil(innerHeight / GAP) + 1;
      ink = new Float32Array(cols * rows);
      wake();
    };

    // Entinta los puntos alrededor de (x, y).
    const stamp = (x: number, y: number) => {
      const c0 = Math.max(0, Math.floor((x - R) / GAP));
      const c1 = Math.min(cols - 1, Math.ceil((x + R) / GAP));
      const r0 = Math.max(0, Math.floor((y - R) / GAP));
      const r1 = Math.min(rows - 1, Math.ceil((y + R) / GAP));
      for (let r = r0; r <= r1; r++)
        for (let c = c0; c <= c1; c++) {
          const d = Math.hypot(c * GAP - x, r * GAP - y) / R;
          if (d < 1) ink[r * cols + c] = Math.min(1, ink[r * cols + c] + 0.3 * (1 - d) ** 2);
        }
    };

    let prev: { x: number; y: number } | null = null;
    const onMove = (e: PointerEvent) => {
      const p = { x: e.clientX, y: e.clientY };
      // Se rellena el tramo entre dos eventos para que el rastro sea continuo aunque el ratón vaya rápido.
      const from = prev ?? p;
      const steps = Math.max(1, Math.ceil(Math.hypot(p.x - from.x, p.y - from.y) / 8));
      for (let i = 1; i <= steps; i++) stamp(from.x + ((p.x - from.x) * i) / steps, from.y + ((p.y - from.y) * i) / steps);
      prev = p;
      wake();
    };
    const onLeave = () => (prev = null);

    let raf = 0;
    const draw = () => {
      raf = 0;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fg');
      let busy = false;
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const v = (ink[i] *= FADE);
          if (v > 0.003) busy = true;
          // Trama de base casi invisible; la tinta hace crecer el punto.
          const size = 0.7 + v * GAP * 0.55;
          ctx.globalAlpha = 0.14 + v * 0.8;
          ctx.beginPath();
          ctx.arc(c * GAP, r * GAP, size, 0, Math.PI * 2);
          ctx.fill();
        }
      if (busy) raf = requestAnimationFrame(draw); // en reposo no gasta nada
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    resize();
    addEventListener('resize', resize);
    addEventListener('pointermove', onMove);
    document.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', resize);
      removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <canvas ref={ref} className="dot-field" aria-hidden="true" />;
}
