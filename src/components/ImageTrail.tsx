'use client';

import { useEffect, useRef } from 'react';
import { projects } from '@/data/projects';

const GAP = 70; // px que hay que mover el ratón para que salga otra imagen
const SIZE = 120; // px de ancho de cada miniatura

// Al mover el ratón, van saliendo portadas de los proyectos detrás del texto y se desvanecen.
export default function ImageTrail() {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Solo portadas reales: las grises de los proyectos de relleno no aportan nada en el rastro.
    const covers = projects.map((p) => p.images[0].src).filter((src) => !src.src.includes('/gris-'));
    // Se precargan para que ninguna salga vacía (solo el marco blanco).
    const ready = new Set<string>();
    covers.forEach((c) => {
      const pre = new Image();
      pre.onload = () => ready.add(c.src);
      pre.src = c.src;
    });
    let last = { x: -1e4, y: -1e4 };
    let prev = { x: 0, y: 0 };
    let i = 0;
    const onMove = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - last.x, e.clientY - last.y) < GAP) return;
      last = { x: e.clientX, y: e.clientY };
      const c = covers[i++ % covers.length];
      if (!ready.has(c.src)) return;
      const img = document.createElement('img');
      img.src = c.src;
      img.alt = '';
      img.className = 'trail';
      // Como fotos impresas sueltas: cada una algo girada y empujada en la dirección del movimiento.
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      prev = { x: e.clientX, y: e.clientY };
      Object.assign(img.style, {
        left: `${e.clientX}px`,
        top: `${e.clientY}px`,
        width: `${SIZE}px`,
        aspectRatio: `${c.width} / ${c.height}`,
      });
      img.style.setProperty('--r', `${(Math.random() - 0.5) * 20}deg`);
      img.style.setProperty('--dx', `${Math.max(-60, Math.min(60, dx * 0.6))}px`);
      img.style.setProperty('--dy', `${Math.max(-60, Math.min(60, dy * 0.6))}px`);
      layer.current!.appendChild(img);
      img.addEventListener('animationend', () => img.remove());
    };
    addEventListener('pointermove', onMove);
    return () => removeEventListener('pointermove', onMove);
  }, []);

  return <div ref={layer} className="trail-layer" aria-hidden="true" />;
}
