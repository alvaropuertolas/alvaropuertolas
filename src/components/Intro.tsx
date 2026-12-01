'use client';

import { useEffect, useState } from 'react';
import { projects } from '@/data/projects';
import { site } from '@/data/site';

let seen = false; // solo al abrir la web, no al volver al inicio
const MIN = 1800; // ms mínimos de pantalla aunque las fotos ya estén en caché

// Pantalla de entrada: el nombre en grande aguanta mientras cargan las portadas (mínimo MIN ms).
// Luego sube como una cortina y avisa al carrusel ('intro-done') para que empiece a girar.
export default function Intro() {
  const [phase, setPhase] = useState<'in' | 'out' | 'gone'>(seen ? 'gone' : 'in');

  useEffect(() => {
    if (phase !== 'in') return;
    let loaded = 0;
    let shown = 0;
    let frame = 0;
    const start = performance.now();
    const srcs = [...new Set(projects.map((p) => p.images[0].src.src))];
    srcs.forEach((src) => {
      const img = new Image();
      img.onload = img.onerror = () => loaded++;
      img.src = src;
    });
    const leave = () => {
      cancelAnimationFrame(frame);
      seen = true;
      setPhase('out');
      dispatchEvent(new Event('intro-done'));
    };
    const tick = (now: number) => {
      // Avance invisible: lo cargado de verdad, sin ir más rápido que el mínimo.
      const real = (loaded / srcs.length) * 100;
      shown = Math.min(real, shown + 1.2, ((now - start) / MIN) * 100);
      if (shown >= 100) leave();
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const skip = () => leave();
    addEventListener('pointerdown', skip);
    addEventListener('wheel', skip, { passive: true });
    addEventListener('keydown', skip);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('pointerdown', skip);
      removeEventListener('wheel', skip);
      removeEventListener('keydown', skip);
    };
  }, [phase]);

  if (phase === 'gone') return null;
  return (
    <div className={`intro${phase === 'out' ? ' is-out' : ''}`} onTransitionEnd={() => setPhase('gone')} aria-hidden="true">
      <p className="intro__name">
        {[...site.brand].map((ch, i) => (
          <span key={i} style={{ animationDelay: `${0.15 + i * 0.04}s` }}>
            {ch}
          </span>
        ))}
        <span className="reg" style={{ animationDelay: `${0.15 + site.brand.length * 0.04}s` }}>
          ®
        </span>
      </p>
    </div>
  );
}
