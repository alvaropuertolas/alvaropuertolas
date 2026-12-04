'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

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
    });
    return () => ctx.revert();
  }, []);
  return null;
}
