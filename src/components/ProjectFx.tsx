'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(SplitText, ScrollTrigger);

// Efectos de la página de proyecto.
export default function ProjectFx() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      // El título enorme sube línea a línea desde una máscara, como el nombre de la entrada.
      const title = document.querySelector('.project__title');
      if (title) {
        const split = SplitText.create(title, { type: 'lines', mask: 'lines' });
        gsap.from(split.lines, { yPercent: 110, duration: 1, ease: 'power4.out', stagger: 0.08, delay: 0.1 });
      }

      // Cada foto se descubre de abajo arriba al llegar a ella, primero en semitono, y luego se revela normal.
      gsap.utils.toArray<HTMLElement>('.fig__media').forEach((media) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: media, start: 'top 85%', once: true } });
        tl.from(media, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.2, ease: 'power3.inOut' });
        tl.fromTo(media.querySelector('.halftone'), { opacity: 1 }, { opacity: 0, duration: 0.9, ease: 'power2.inOut', clearProps: 'opacity' }, '+=0.35');
      });

      // Parallax suave: las fotos y la cita se mueven a otra velocidad que el texto.
      gsap.utils.toArray<HTMLElement>('.fig, .pull').forEach((el) => {
        const depth = el.classList.contains('pull') ? 90 : 40;
        gsap.fromTo(
          el,
          { y: depth },
          { y: -depth, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } },
        );
      });
      // Franja del nombre: avanza sola y acelera con la velocidad del scroll.
      const track = document.querySelector<HTMLElement>('.marquee__track');
      if (track) {
        let x = 0;
        let boost = 0;
        ScrollTrigger.create({ onUpdate: (self) => (boost = Math.min(30, Math.abs(self.getVelocity()) / 100)) });
        const move = (_t: number, dt: number) => {
          boost *= 0.94;
          x -= (0.6 + boost) * (dt / 16);
          const half = track.scrollWidth / 2;
          if (-x >= half) x += half; // la pista tiene el nombre repetido: al llegar a la mitad vuelve sin salto
          track.style.transform = `translateX(${x}px)`;
        };
        gsap.ticker.add(move);
        return () => gsap.ticker.remove(move);
      }
    });
    return () => ctx.revert();
  }, []);
  return null;
}
