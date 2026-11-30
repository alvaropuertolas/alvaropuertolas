import type { CSSProperties, ReactNode } from 'react';

// Parte el texto en palabras numeradas en orden de lectura; el CSS las enciende una a una.
export function makeInk() {
  let n = 0;
  return (text: string): ReactNode[] =>
    text.split(/(\s+)/).map((w, k) =>
      w.trim() ? (
        <span key={k} className="ink" style={{ '--i': n++ } as CSSProperties}>
          {w}
        </span>
      ) : (
        w
      ),
    );
}
