'use client';

import { useEffect, useRef } from 'react';

const PIECES = '.reel__item img, .fig img';
const LENS = 40; // px de diámetro de la lupa: igual que el círculo sobre los enlaces

// Lupa de cristal líquido: centro limpio y algo ampliado, bisel que dobla la imagen en el borde y un filo de luz.
const VERT = `
attribute vec2 aPos;
varying vec2 vP;
void main() { vP = aPos; gl_Position = vec4(aPos, 0.0, 1.0); }
`;
const FRAG = `
#extension GL_OES_standard_derivatives : enable
precision mediump float;
uniform sampler2D uTex;
uniform vec2 uCenter; // punto bajo el cursor, en coordenadas de la imagen (0..1, y hacia abajo)
uniform vec2 uRadius; // radio de la lupa en coordenadas de la imagen
uniform vec2 uPx;     // tamaño de la imagen en pantalla (px), para la trama
uniform float uHalf;  // cuánto se ve el semitono de la foto ahora mismo (0..1)
varying vec2 vP;      // -1..1 dentro de la lupa

void main() {
  float r = length(vP);
  float aa = fwidth(r);
  if (r > 1.0 + aa) discard;
  vec2 n = r > 0.0 ? vP / r : vec2(0.0);

  // Dentro, lente convexa: amplía el centro y se va curvando hacia fuera.
  float lens = 0.68 + 0.22 * r * r;
  // En el borde, bisel de cristal líquido: dobla la imagen con fuerza en una franja fina.
  float bevel = smoothstep(0.55, 1.0, r);
  float bend = bevel * bevel * (3.0 - 2.0 * bevel);
  float scale = lens * (1.0 - 0.4 * bend);
  vec2 p = vP * scale;
  vec2 base = uCenter + vec2(p.x, -p.y) * uRadius;
  // Un poco de dispersión, solo en el bisel.
  vec2 disp = vec2(n.x, -n.y) * uRadius * 0.024 * bend;
  vec3 col = vec3(texture2D(uTex, base - disp).r, texture2D(uTex, base).g, texture2D(uTex, base + disp).b);

  // La misma trama que pinta el CSS (puntos de 4 px, umbral duro): la lupa ve la foto tal y como está.
  vec2 cell = mod(base * uPx, 4.0) - 2.0;
  float dotb = clamp(length(cell) / 2.5, 0.0, 1.0);
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  float ink = smoothstep(0.46, 0.54, (1.0 - lum) * (1.0 - dotb));
  col = mix(col, vec3(1.0 - ink), uHalf);

  // Luz: un filo fino y brillante arriba a la izquierda, más tenue abajo a la derecha, y algo de sombra dentro del bisel.
  float rim = smoothstep(0.9, 0.985, r) * smoothstep(1.0 + aa, 1.0 - aa, r);
  float key = pow(max(dot(n, normalize(vec2(-1.0, 1.0))), 0.0), 2.0);
  float back = pow(max(dot(n, normalize(vec2(1.0, -1.0))), 0.0), 3.0);
  col *= 1.0 - 0.12 * bend * (1.0 - key);
  col += rim * (0.08 + 0.42 * key + 0.2 * back);
  col = mix(vec3(dot(col, vec3(0.299, 0.587, 0.114))), col, 1.08); // un pelo más de saturación, como el cristal
  gl_FragColor = vec4(col, smoothstep(1.0 + aa, 1.0 - aa, r));
}
`;

function makeLens(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: false, alpha: true });
  if (!gl) return null;
  gl.getExtension('OES_standard_derivatives'); // para suavizar el borde
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  // Imágenes de cualquier tamaño (no potencia de 2): sin mipmaps y sin repetir.
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const uCenter = gl.getUniformLocation(prog, 'uCenter');
  const uRadius = gl.getUniformLocation(prog, 'uRadius');
  const uPx = gl.getUniformLocation(prog, 'uPx');
  const uHalf = gl.getUniformLocation(prog, 'uHalf');
  return {
    setImage(img: HTMLImageElement) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    },
    draw(cx: number, cy: number, rx: number, ry: number, w: number, h: number, half: number) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uCenter, cx, cy);
      gl.uniform2f(uRadius, rx, ry);
      gl.uniform2f(uPx, w, h);
      gl.uniform1f(uHalf, half);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}

// Cursor: un punto que invierte el color; sobre una pieza se vuelve una lente de cristal.
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const glass = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const el = ref.current!;
    const canvas = glass.current!;
    canvas.width = canvas.height = LENS * Math.min(devicePixelRatio, 2);
    const lens = makeLens(canvas);
    const root = document.documentElement;
    const ease = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0.3;
    let x = 0;
    let y = 0;
    let cx = 0;
    let cy = 0;
    let frame = 0;
    let img: HTMLImageElement | null = null;

    const render = () => {
      frame = 0;
      cx += (x - cx) * ease;
      cy += (y - cy) * ease;

      // Se comprueba en cada fotograma porque el carrusel mueve las piezas bajo el ratón.
      const under = document.elementFromPoint(x, y);
      const hit = (under?.closest(PIECES) as HTMLImageElement | null) ?? null;
      if (hit !== img) {
        img = hit;
        if (img && lens) lens.setImage(img);
        el.classList.toggle('is-lens', !!img && !!lens);
      }
      el.classList.toggle('is-link', !img && !!under?.closest('a, button'));

      el.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
      if (img && lens) {
        const r = img.getBoundingClientRect();
        const half = img.parentElement?.querySelector('.halftone');
        lens.draw((cx - r.left) / r.width, (cy - r.top) / r.height, LENS / 2 / r.width, LENS / 2 / r.height, r.width, r.height, half ? +getComputedStyle(half).opacity : 0);
      }
      if (img || Math.abs(x - cx) + Math.abs(y - cy) > 0.1) frame = requestAnimationFrame(render);
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };

    const onMove = (e: PointerEvent) => {
      if (!el.classList.contains('is-on')) {
        cx = e.clientX;
        cy = e.clientY;
        el.classList.add('is-on');
      }
      x = e.clientX;
      y = e.clientY;
      kick();
    };
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) el.classList.remove('is-on');
    };

    root.classList.add('has-cursor');
    addEventListener('pointermove', onMove);
    addEventListener('mouseout', onOut);
    addEventListener('wheel', kick, { passive: true });
    addEventListener('scroll', kick, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      root.classList.remove('has-cursor');
      removeEventListener('pointermove', onMove);
      removeEventListener('mouseout', onOut);
      removeEventListener('wheel', kick);
      removeEventListener('scroll', kick);
    };
  }, []);

  return (
    <div ref={ref} className="cursor" aria-hidden="true">
      <canvas ref={glass} className="cursor__glass" />
    </div>
  );
}
