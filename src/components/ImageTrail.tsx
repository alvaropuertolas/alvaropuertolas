'use client';

import { useEffect, useRef } from 'react';
import { projects } from '@/data/projects';

const GAP = 90; // px que hay que mover el ratón para que salga otra imagen
const SIZE = 180; // px de ancho de cada miniatura

// Al mover el ratón, van saliendo portadas de los proyectos detrás del texto y se desvanecen.
export default function ImageTrail() {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Solo portadas reales: las grises de los proyectos de relleno no aportan nada en el rastro.
    const covers = projects.map((p) => p.images[0].src).filter((src) => !src.src.includes('/gris-'));
    let last = { x: -1e4, y: -1e4 };
    let i = 0;
    const onMove = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - last.x, e.clientY - last.y) < GAP) return;
      last = { x: e.clientX, y: e.clientY };
      const c = covers[i++ % covers.length];
      const img = document.createElement('img');
      img.src = c.src;
      img.alt = '';
      img.className = 'trail';
      Object.assign(img.style, { left: `${e.clientX}px`, top: `${e.clientY}px`, width: `${SIZE}px`, aspectRatio: `${c.width} / ${c.height}` });
      layer.current!.appendChild(img);
      img.addEventListener('animationend', () => img.remove());
    };
    addEventListener('pointermove', onMove);
    return () => removeEventListener('pointermove', onMove);
  }, []);

  return <div ref={layer} className="trail-layer" aria-hidden="true" />;
}
