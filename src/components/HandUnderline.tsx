'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';

gsap.registerPlugin(DrawSVGPlugin);

const LINKS = '.about__col a, .about__mail, .about__index a'; // textos, email e índice de proyectos
// Trazo algo irregular, como hecho a mano.
const PATH = 'M2,9 C40,4 80,11 120,7 S200,3 238,8';

// Al pasar el ratón por un enlace de texto, se dibuja debajo un subrayado a mano; al salir, se borra.
export default function HandUnderline() {
  const path = usePathname(); // cada página trae sus enlaces

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const links = [...document.querySelectorAll<HTMLAnchorElement>(LINKS)].filter((a) => !a.querySelector('.hand'));
    const off: (() => void)[] = [];
    for (const a of links) {
      a.classList.add('has-hand');
      a.insertAdjacentHTML(
        'beforeend',
        `<svg class="hand" viewBox="0 0 240 14" preserveAspectRatio="none" aria-hidden="true"><path d="${PATH}"/></svg>`,
      );
      const stroke = a.querySelector('.hand path')!;
      gsap.set(stroke, { drawSVG: '0%' });
      // Siempre se dibuja de izquierda a derecha y se borra hacia la derecha.
      const enter = () => gsap.fromTo(stroke, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 0.5, ease: 'power2.out', overwrite: true });
      const leave = () => gsap.to(stroke, { drawSVG: '100% 100%', duration: 0.35, ease: 'power2.in', overwrite: true });
      a.addEventListener('mouseenter', enter);
      a.addEventListener('mouseleave', leave);
      off.push(() => {
        a.removeEventListener('mouseenter', enter);
        a.removeEventListener('mouseleave', leave);
        a.querySelector('.hand')?.remove(); // si no, al volver a montar se saltaría este enlace y no reaccionaría
      });
    }
    return () => off.forEach((f) => f());
  }, [path]);
  return null;
}
