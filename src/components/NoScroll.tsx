'use client';

import { useEffect } from 'react';

// Quita el scroll de la página solo mientras esta pantalla está visible
// (Next 16 deja las páginas visitadas ocultas en el DOM, así que no vale con CSS :has()).
export default function NoScroll({ desktopOnly = false }: { desktopOnly?: boolean }) {
  useEffect(() => {
    const name = desktopOnly ? 'no-scroll-desktop' : 'no-scroll';
    document.documentElement.classList.add(name);
    return () => document.documentElement.classList.remove(name);
  }, [desktopOnly]);
  return null;
}
