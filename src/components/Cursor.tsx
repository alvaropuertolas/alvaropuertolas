'use client';

import { useEffect, useRef } from 'react';

const PIECES = '.reel__item img, .fig img';
const LENS = 80; // px de diámetro de la lupa

// Lente de cristal como la del primer prototipo: abomba el centro, comprime el borde,
// separa los colores en el filo (aberración cromática) y tiene un brillo de cristal.
const VERT = `
attribute vec2 aPos;
varying vec2 vP;
void main() { vP = aPos; gl_Position = vec4(aPos, 0.0, 1.0); }
`;
const FRAG = `
precision mediump float;
uniform sampler2D uTex;
uniform vec2 uCenter; // punto bajo el cursor, en coordenadas de la imagen (0..1, y hacia abajo)
uniform vec2 uRadius; // radio de la lupa en coordenadas de la imagen
uniform float uTime;
uniform vec2 uPx;     // tamaño de la imagen en pantalla (px), para la trama
uniform float uHalf;  // cuánto se ve el semitono de la foto ahora mismo (0..1)
varying vec2 vP;      // -1..1 dentro de la lupa

// Color con la separación de canales del cristal (más fuerte hacia el filo).
vec3 glass(vec2 uv, vec2 dir, float amount) {
  return vec3(texture2D(uTex, uv + dir * amount).r, texture2D(uTex, uv).g, texture2D(uTex, uv - dir * amount).b);
}

void main() {
  float r = length(vP);
  if (r > 1.0) discard;
  float k = 1.0 - sqrt(1.0 - r * r);              // 0 en el centro, 1 en el filo
  // Distorsión que se mueve despacio, como cristal líquido (más fuerte hacia el borde).
  vec2 q = vP + vec2(sin(vP.y * 7.0 + uTime * 1.6), cos(vP.x * 7.0 - uTime * 1.3)) * 0.05 * k;
  vec2 dir = q * (0.42 + 0.4 * k);                // centro ampliado ~2,4x, borde comprimido
  vec2 base = uCenter + vec2(dir.x, -dir.y) * uRadius;
  vec2 ca = vec2(q.x, -q.y) * uRadius;
  float aberr = 0.05 * k * k;

  // Desenfoque de cristal esmerilado: nítido en el centro, cada vez más borroso hacia el filo.
  float blur = 0.14 * k * k;
  vec3 col = glass(base, ca, aberr) * 0.2;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.785398;
    vec2 o = vec2(cos(a), sin(a)) * blur * uRadius;
    col += glass(base + o, ca, aberr) * 0.1;
  }

  // La misma trama que pinta el CSS (puntos de 4 px, umbral duro): la lupa ve la foto tal y como está.
  vec2 cell = mod(base * uPx, 4.0) - 2.0;
  float dotb = clamp(length(cell) / 2.5, 0.0, 1.0);
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  float ink = smoothstep(0.46, 0.54, (1.0 - lum) * (1.0 - dotb));
  col = mix(col, vec3(1.0 - ink), uHalf);

  col *= 0.92 + 0.08 * (1.0 - k);                 // el cristal oscurece un poco hacia el borde
  col += pow(k, 6.0) * 0.18;                      // filo con un poco de luz, sin aro
  col += smoothstep(0.3, 0.0, length(vP - vec2(-0.38, 0.42))) * 0.22; // reflejo
  gl_FragColor = vec4(col, 1.0);
}
`;

function makeLens(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: false, alpha: true });
  if (!gl) return null;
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
  const uTime = gl.getUniformLocation(prog, 'uTime');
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
      gl.uniform1f(uTime, performance.now() / 1000);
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
