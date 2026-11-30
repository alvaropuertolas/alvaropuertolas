'use client';

import { useEffect, useRef } from 'react';

const ZOOM = 2.2;
const PIECES = '.reel__item img, .fig img, .portrait__photo';

// Cursor: un punto que invierte el color; sobre una pieza se vuelve una lupa pequeña.
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const el = ref.current!;
    const root = document.documentElement;
    const ease = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0.3;
    let x = 0;
    let y = 0;
    let cx = 0;
    let cy = 0;
    let frame = 0;
    let img: HTMLImageElement | null = null;

    const render = () => {
      frame = 0;
      cx += (x - cx) * ease;
      cy += (y - cy) * ease;

      // Se comprueba en cada fotograma porque el carrusel mueve las piezas bajo el ratón.
      const under = document.elementFromPoint(x, y);
      const hit = (under?.closest(PIECES) as HTMLImageElement | null) ?? null;
      if (hit !== img) {
        img = hit;
        el.style.backgroundImage = img ? `url("${img.currentSrc || img.src}")` : '';
        el.classList.toggle('is-lens', !!img);
        el.classList.toggle('is-mono', img?.dataset.mono !== undefined); // data-mono: la lupa en blanco y negro
      }
      el.classList.toggle('is-link', !img && !!under?.closest('a, button'));

      el.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
      if (img) {
        const r = img.getBoundingClientRect();
        const half = el.offsetWidth / 2;
        const zoom = Number(img.dataset.zoom) || ZOOM; // data-zoom="1": la lupa deja ver lo de debajo sin ampliar
        el.style.backgroundSize = `${r.width * zoom}px ${r.height * zoom}px`;
        el.style.backgroundPosition = `${half - (cx - r.left) * zoom}px ${half - (cy - r.top) * zoom}px`;
      }
      if (img || Math.abs(x - cx) + Math.abs(y - cy) > 0.1) frame = requestAnimationFrame(render);
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };

    const onMove = (e: PointerEvent) => {
      if (!el.classList.contains('is-on')) {
        cx = e.clientX;
        cy = e.clientY;
        el.classList.add('is-on');
      }
      x = e.clientX;
      y = e.clientY;
      kick();
    };
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) el.classList.remove('is-on');
    };

    root.classList.add('has-cursor');
    addEventListener('pointermove', onMove);
    addEventListener('mouseout', onOut);
    addEventListener('wheel', kick, { passive: true });
    addEventListener('scroll', kick, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      root.classList.remove('has-cursor');
      removeEventListener('pointermove', onMove);
      removeEventListener('mouseout', onOut);
      removeEventListener('wheel', kick);
      removeEventListener('scroll', kick);
    };
  }, []);

  return <div ref={ref} className="cursor" aria-hidden="true" />;
}
