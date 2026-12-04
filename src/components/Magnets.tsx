'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const TARGETS = '.site-header__glass, .about__mail, .project__next strong';
const RANGE = 90; // px alrededor del elemento en los que empieza a atraer
const PULL = 0.25; // cuánto se acerca al cursor

// Imanes: algunos elementos se acercan un poco al cursor cuando pasa cerca, y vuelven al alejarse.
export default function Magnets() {
  const path = usePathname(); // cada página tiene sus propios elementos

  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const els = [...document.querySelectorAll<HTMLElement>(TARGETS)].filter((el) => el.offsetParent !== null);
    els.forEach((el) => (el.style.transition = 'translate 0.4s cubic-bezier(0.2, 0.7, 0.2, 1)'));
    const onMove = (e: PointerEvent) => {
      for (const el of els) {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const inside = Math.abs(dx) < r.width / 2 + RANGE && Math.abs(dy) < r.height / 2 + RANGE;
        el.style.translate = inside ? `${dx * PULL}px ${dy * PULL}px` : '0 0';
      }
    };
    addEventListener('pointermove', onMove);
    return () => {
      removeEventListener('pointermove', onMove);
      els.forEach((el) => (el.style.translate = ''));
    };
  }, [path]);
  return null;
}
