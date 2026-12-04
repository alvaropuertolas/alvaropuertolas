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

      // Cada foto se descubre de abajo arriba al llegar a ella, como si se imprimiera.
      gsap.utils.toArray<HTMLElement>('.fig img').forEach((img) => {
        gsap.from(img, {
          clipPath: 'inset(100% 0% 0% 0%)',
          duration: 1.2,
          ease: 'power3.inOut',
          scrollTrigger: { trigger: img, start: 'top 85%', once: true },
        });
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
    });
    return () => ctx.revert();
  }, []);
  return null;
}
