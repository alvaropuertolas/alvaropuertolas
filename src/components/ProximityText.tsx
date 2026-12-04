'use client';

import { useEffect, useRef } from 'react';

const RADIUS = 180; // px de alcance del ratón
const LIGHT = 500;
const HEAVY = 800;

// Texto que engorda letra a letra según se acerca el cursor (la tipografía es variable en peso).
export default function ProximityText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const letters = [...ref.current!.querySelectorAll<HTMLSpanElement>('span')];
    let frame = 0;
    let x = -1e4;
    let y = -1e4;
    const render = () => {
      frame = 0;
      for (const l of letters) {
        const r = l.getBoundingClientRect();
        const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
        const t = Math.max(0, 1 - d / RADIUS);
        l.style.fontVariationSettings = `'wght' ${Math.round(LIGHT + (HEAVY - LIGHT) * t * t)}`;
      }
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!frame) frame = requestAnimationFrame(render);
    };
    addEventListener('pointermove', onMove);
    render();
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <span ref={ref} className={className} aria-label={text}>
      {[...text].map((ch, i) => (
        <span key={i} aria-hidden="true" className="prox">
          {ch}
        </span>
      ))}
    </span>
  );
}
