'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';

const EASE = 'cubic-bezier(0.7, 0, 0.2, 1)';

// Transiciones entre páginas:
// - desde el proyecto activo del carrusel, su foto crece hasta llenar la pantalla y se funde en la página del proyecto;
// - en el resto de enlaces internos, una cortina tapa la página desde abajo y se levanta por arriba con la nueva.
export default function PageTransition() {
  const router = useRouter();
  const path = usePathname();
  const curtain = useRef<HTMLDivElement>(null);
  const clone = useRef<HTMLImageElement | null>(null);
  const busy = useRef(false);

  // Al llegar a la página nueva: se levanta la cortina o se funde la foto.
  const reveal = () => {
    if (!busy.current) return;
    busy.current = false;
    const c = curtain.current!;
    c.style.transition = `transform 0.6s ${EASE}`;
    c.style.transform = 'translateY(-100%)';
    const img = clone.current;
    if (img) {
      img.style.transition = 'opacity 0.6s ease';
      img.style.opacity = '0';
      setTimeout(() => img.remove(), 650);
      clone.current = null;
    }
  };
  useEffect(reveal, [path]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Los enlaces ya llevan /alvaropuertolas delante y router.push lo vuelve a añadir.
    const base = process.env.BASE_PATH ?? '';
    const strip = (path: string) => (base && path.startsWith(base) ? path.slice(base.length) || '/' : path);
    let pressed: Element | null = null;
    const onClick = (e: MouseEvent) => {
      const hit = (e.target as Element).closest?.('a');
      // El clic que sigue a una pulsación ya atendida en la pastilla no debe navegar otra vez.
      if (e.type === 'click' && hit && hit === pressed) {
        pressed = null;
        e.preventDefault();
        return;
      }
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.('a');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;

      // En el carrusel solo el proyecto del centro abre su página (las miniaturas lo traen al centro).
      const slot = a.closest<HTMLElement>('.reel__item');
      if (slot && !slot.hasAttribute('data-center')) return;

      e.preventDefault();
      if (busy.current) return;
      busy.current = true;
      setTimeout(reveal, 4000); // si la navegación tarda o falla, se destapa igual y no se queda bloqueado
      const href = strip(url.pathname) + url.search + url.hash;

      const photo = slot?.querySelector('img');
      if (photo) {
        // La foto se separa del carrusel y crece hasta llenar la pantalla.
        const r = photo.getBoundingClientRect();
        const img = photo.cloneNode() as HTMLImageElement;
        img.className = 'transition-photo';
        Object.assign(img.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
        document.body.appendChild(img);
        clone.current = img;
        requestAnimationFrame(() => {
          img.style.transition = `all 0.7s ${EASE}`;
          Object.assign(img.style, { left: '0px', top: '0px', width: '100vw', height: '100svh' });
        });
        setTimeout(() => router.push(href), 700);
        return;
      }

      // Cortina: sube desde abajo hasta tapar la página, y entonces se navega.
      const c = curtain.current!;
      c.style.transition = 'none';
      c.style.transform = 'translateY(100%)';
      requestAnimationFrame(() => {
        c.style.transition = `transform 0.35s ${EASE}`;
        c.style.transform = 'translateY(0)';
      });
      setTimeout(() => router.push(href), 350);
    };
    // Precarga la página en cuanto el ratón se acerca al enlace: al hacer clic ya está lista.
    const onHover = (e: Event) => {
      const a = (e.target as Element).closest?.('a');
      if (!a) return;
      const url = new URL(a.href, location.href);
      if (url.origin === location.origin && url.pathname !== location.pathname) router.prefetch(strip(url.pathname));
    };
    // En la pastilla se navega al pulsar, sin esperar a soltar: responde al instante aunque las letras se estén revolviendo.
    const onPress = (e: PointerEvent) => {
      const a = (e.target as Element).closest?.('.site-header a');
      if (!a || e.pointerType !== 'mouse') return;
      onClick(e);
      if (e.defaultPrevented) pressed = a;
    };
    document.addEventListener('click', onClick, true);
    document.addEventListener('pointerdown', onPress, true);
    document.addEventListener('pointerover', onHover);
    document.addEventListener('focusin', onHover);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('pointerdown', onPress, true);
      document.removeEventListener('pointerover', onHover);
      document.removeEventListener('focusin', onHover);
    };
  }, [router]);

  return <div ref={curtain} className="page-curtain" aria-hidden="true" />;
}
