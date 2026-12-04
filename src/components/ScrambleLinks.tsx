'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';

gsap.registerPlugin(ScrambleTextPlugin);

// Al pasar el ratón por los enlaces de la pastilla, sus letras se revuelven un instante y vuelven a su sitio.
export default function ScrambleLinks() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const links = [...document.querySelectorAll<HTMLAnchorElement>('.site-header__nav a:not(.site-header__brand)')];
    const onEnter = (e: Event) => {
      const a = e.currentTarget as HTMLElement;
      // Solo el texto del idioma visible (cada enlace lleva castellano e inglés).
      const span = a.querySelector<HTMLElement>(`[lang="${document.documentElement.lang}"]`);
      if (!span || gsap.isTweening(span)) return;
      span.dataset.text ??= span.textContent ?? '';
      // Ancho fijo mientras se revuelve: las letras al azar miden distinto y movían la pastilla entera.
      Object.assign(span.style, { display: 'inline-block', width: `${span.getBoundingClientRect().width}px`, whiteSpace: 'nowrap' });
      gsap.to(span, {
        duration: 0.5,
        scrambleText: { text: span.dataset.text, chars: 'lowerCase', speed: 0.8 },
        onComplete: () => Object.assign(span.style, { display: '', width: '', whiteSpace: '' }),
      });
    };
    links.forEach((a) => a.addEventListener('mouseenter', onEnter));
    return () => links.forEach((a) => a.removeEventListener('mouseenter', onEnter));
  }, []);
  return null;
}
