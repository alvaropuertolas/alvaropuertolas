'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import alvaro from '@/assets/alvaro.jpg';

// Tonos de vacío a lleno, solo con signos: sin letras la imagen no se lee como una sopa de palabras.
const RAMP = " .`',:;-~^\"+=<>!?)(}{][*#%&$@";
const FS = 4.2; // tamaño de letra buscado (px): más pequeño = más detalle
const randomChar = () => RAMP[1 + Math.floor(Math.random() * (RAMP.length - 1))];

function percentile(values: number[], p: number) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
}

// Tono por luminancia y, en los bordes fuertes, un carácter que sigue la dirección del contorno.
function toChars(img: HTMLImageElement, cols: number, rows: number, dark: boolean): string[][] {
  const canvas = document.createElement('canvas');
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.imageSmoothingQuality = 'high'; // promedia mejor al reducir: menos ruido en los bordes
  ctx.drawImage(img, 0, 0, cols, rows);
  const d = ctx.getImageData(0, 0, cols, rows).data;
  const lum: number[] = [];
  for (let i = 0; i < d.length; i += 4) lum.push((0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255);
  // Niveles automáticos sin que manden los extremos.
  const lo = percentile(lum, 0.02);
  const hi = percentile(lum, 0.98);
  const L = (c: number, r: number) => lum[Math.min(rows - 1, Math.max(0, r)) * cols + Math.min(cols - 1, Math.max(0, c))];

  const grad: { mag: number; ang: number }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const gx = L(c + 1, r - 1) + 2 * L(c + 1, r) + L(c + 1, r + 1) - L(c - 1, r - 1) - 2 * L(c - 1, r) - L(c - 1, r + 1);
      const gy = L(c - 1, r + 1) + 2 * L(c, r + 1) + L(c + 1, r + 1) - L(c - 1, r - 1) - 2 * L(c, r - 1) - L(c + 1, r - 1);
      grad.push({ mag: Math.hypot(gx, gy), ang: (((Math.atan2(gy, gx) * 180) / Math.PI) + 180) % 180 });
    }
  }
  const edge = Math.max(0.35, percentile(grad.map((g) => g.mag), 0.93));

  const grid: string[][] = [];
  for (let r = 0; r < rows; r++) {
    const row: string[] = [];
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const { mag, ang } = grad[i];
      if (mag > edge) {
        // El contorno va perpendicular al gradiente.
        row.push(ang < 22.5 || ang >= 157.5 ? '|' : ang < 67.5 ? '/' : ang < 112.5 ? '-' : '\\');
      } else {
        let v = Math.min(1, Math.max(0, (lum[i] - lo) / (hi - lo || 1)));
        if (!dark) v = 1 - v; // en claro, lo oscuro es lo denso
        row.push(RAMP[Math.round(v * (RAMP.length - 1))]);
      }
    }
    grid.push(row);
  }
  return grid;
}

const toText = (grid: string[][]) => grid.map((row) => row.join('')).join('\n');

// Autorretrato en ASCII: se dibuja de arriba a abajo al entrar y la lupa del cursor deja ver la foto.
export default function AsciiPortrait() {
  const box = useRef<HTMLElement>(null);
  const out = useRef<HTMLPreElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setSize({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }));
    ro.observe(box.current!);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!size) return;
    const pre = out.current!;
    const ctx = document.createElement('canvas').getContext('2d')!;
    ctx.font = `100px ${getComputedStyle(pre).fontFamily}`;
    const cell = ctx.measureText('M').width / 100; // ancho del carácter respecto a su alto
    const aspect = alvaro.height / alvaro.width;
    const cols = Math.max(20, Math.floor(Math.min(size.w, size.h / aspect) / (FS * cell)));
    const rows = Math.round(cols * cell * aspect);
    const fontSize = Math.floor(Math.min(size.w / (cols * cell), size.h / rows) * 100) / 100;
    pre.style.fontSize = `${fontSize}px`;

    const dark = matchMedia('(prefers-color-scheme: dark)').matches;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let flicker = 0;
    let cancelled = false;

    const img = new window.Image();
    img.src = alvaro.src;
    img.onload = () => {
      if (cancelled) return;
      const target = toChars(img, cols, rows, dark);
      if (still) {
        pre.textContent = toText(target);
        return;
      }
      // Entrada: cada carácter aparece en su momento, en ola de arriba a abajo, pasando por caracteres al azar.
      const delay = target.map((_, r) => Array.from({ length: cols }, () => (r / rows) * 900 + Math.random() * 300));
      const start = performance.now();
      const tick = (now: number) => {
        const t = now - start;
        let done = true;
        const grid = target.map((row, r) =>
          row.map((ch, c) => {
            const dl = delay[r][c];
            if (t >= dl + 160) return ch;
            done = false;
            return t < dl ? ' ' : randomChar();
          }),
        );
        pre.textContent = toText(grid);
        if (!done) frame = requestAnimationFrame(tick);
        else {
          // Después, un parpadeo leve en unos pocos caracteres, como el grano.
          flicker = window.setInterval(() => {
            const grid2 = target.map((row) => row.slice());
            for (let k = 0; k < 14; k++) grid2[Math.floor(Math.random() * rows)][Math.floor(Math.random() * cols)] = randomChar();
            pre.textContent = toText(grid2);
          }, 110);
        }
      };
      frame = requestAnimationFrame(tick);
    };
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      clearInterval(flicker);
    };
  }, [size]);

  return (
    <figure ref={box} className="portrait">
      <div className="portrait__frame">
        <pre ref={out} aria-hidden="true" />
        <Image
          src={alvaro}
          alt="Álvaro fotografiando el vinilo de A Alcoi en una habitación vacía"
          fill
          sizes="400px"
          className="portrait__photo"
          data-zoom="1"
          data-mono=""
        />
      </div>
    </figure>
  );
}
