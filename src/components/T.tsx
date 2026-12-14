import type { ReactNode } from 'react';

// Texto en castellano, inglés y catalán: van los tres en el HTML y el CSS esconde la que no toca según <html lang>.
// El idioma lo decide el script del layout con la lengua del navegador (la web es estática, sin servidor).
export default function T({ es, en, ca }: { es: ReactNode; en: ReactNode; ca: ReactNode }) {
  return (
    <>
      <span lang="es">{es}</span>
      <span lang="en">{en}</span>
      <span lang="ca">{ca}</span>
    </>
  );
}
