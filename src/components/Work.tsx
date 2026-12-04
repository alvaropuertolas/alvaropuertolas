'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { projects } from '@/data/projects';
import { site } from '@/data/site';
import T from '@/components/T';
import gsap from 'gsap';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';

gsap.registerPlugin(ScrambleTextPlugin);

const n = projects.length;
let opened = false; // la entrada solo se ve al abrir la web, no al volver al inicio
const INTRO = 2300; // ms de la vuelta de entrada: rápida, pero cada proyecto se llega a ver
const RANGE = 3; // miniaturas visibles por encima y por debajo del proyecto activo
const COPIES = Math.ceil(RANGE / n) + 1;
// Cada proyecto se repite arriba y abajo para que el carrusel dé la vuelta sin saltos.
const slots = Array.from({ length: n * (2 * COPIES + 1) }, (_, s) => ({ i: s % n, k: Math.floor(s / n) - COPIES }));
const pad = (i: number) => String(i).padStart(2, '0');
const mod = (a: number, m: number) => ((a % m) + m) % m;

// Carrusel infinito: la rueda, el dedo o las flechas lo mueven; el proyecto del centro crece.
export default function Work() {
  const stage = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const saved = useRef(0); // posición al salir, para volver al mismo proyecto
  const go = useRef<(i: number) => void>(() => {});
  const [active, setActive] = useState(0);
  const meta = useRef<HTMLDivElement>(null);

  // Al cambiar de proyecto, el contador y el título se revuelven y se recolocan, como las letras de la pastilla.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    meta.current?.querySelectorAll('span, b').forEach((el) => {
      gsap.to(el, { duration: 0.45, scrambleText: { text: el.textContent ?? '', chars: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ', speed: 1 } });
    });
  }, [active]);

  useEffect(() => {
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ratios = projects.map((p) => p.images[0].src.width / p.images[0].src.height);
    let target = saved.current;
    // Entrada: el carrusel recorre todos los proyectos a ritmo constante y se posa en el primero.
    let p = opened || !smooth ? target : target - n;
    let introStart = 0;
    let start = p;
    let gesture = false;
    let frame = 0;
    let idle = 0;
    let shown = -1;
    let touchY = 0;
    let lastP = p;
    let bend = 0;

    const layout = () => {
      if (!stage.current) return; // la página ya no está montada (se ha navegado a otra)
      const vw = innerWidth;
      const vh = innerHeight;
      const narrow = vw < 800;
      const gutter = Math.min(Math.max(20, vw * 0.04), 56);
      const left = narrow ? gutter : vw * 0.36;
      const maxW = narrow ? vw - gutter * 2 : vw * 0.34;
      const thumbH = Math.max(52, vh * 0.1);
      const gap = vh * 0.035;
      const q = mod(p, n);

      const boxes = slots.map(({ i, k }) => {
        const d = i + k * n - q; // distancia al centro, en proyectos
        const bigH = Math.min(vh * (narrow ? 0.45 : 0.6), maxW / ratios[i]);
        const t = Math.max(0, 1 - Math.abs(d));
        const h = thumbH + (bigH - thumbH) * t;
        return { d, h, w: h * ratios[i], t };
      });

      let y = 0;
      const mids = boxes.map((b) => {
        const m = y + b.h / 2;
        y += b.h + gap;
        return m;
      });
      // Centra el punto entre el último proyecto ya pasado (a) y el siguiente.
      const a = boxes.findIndex((b) => b.d > 0) - 1;
      const f = -boxes[a].d;
      const offset = vh / 2 - (mids[a] + (mids[a + 1] - mids[a]) * f);

      boxes.forEach((b, s) => {
        const el = items.current[s];
        if (!el) return;
        el.toggleAttribute('data-center', Math.abs(b.d) < 0.5); // el que está en el centro (lo usa la transición al proyecto)
        const far = Math.abs(b.d) > RANGE + 0.5;
        el.style.visibility = far ? 'hidden' : '';
        if (far) return;
        el.style.transform = `translate3d(${left}px, ${mids[s] - b.h / 2 + offset}px, 0)`;
        el.style.width = `${b.w}px`;
        el.style.height = `${b.h}px`;
        el.style.opacity = String(0.4 + 0.6 * b.t);
        el.style.filter = b.t > 0.99 ? 'none' : `blur(${(1 - b.t) * 6}px) saturate(${0.4 + 0.6 * b.t})`;
      });

      // Sensación de velocidad: la columna se estira un poco al moverse y vuelve al parar.
      bend += ((p - lastP) * 60 - bend) * 0.2;
      lastP = p;
      const list = stage.current!.querySelector<HTMLElement>('.reel__list');
      if (Math.abs(bend) < 0.01) bend = 0; // termina recto del todo
      if (list) list.style.transform = `scaleY(${1 + Math.min(0.04, Math.abs(bend) * 0.015)})`; // solo se estira, sin inclinarse

      const st = stage.current!.style;
      st.setProperty('--left', `${left}px`);
      st.setProperty('--w', `${boxes[a].w + (boxes[a + 1].w - boxes[a].w) * f}px`);
      st.setProperty('--h', `${boxes[a].h + (boxes[a + 1].h - boxes[a].h) * f}px`);

      const now = mod(Math.round(p), n);
      if (now !== shown) {
        shown = now;
        setActive(now);
      }
    };

    const tick = () => {
      frame = 0;
      if (introStart) {
        const t = Math.min(1, Math.max(0, (performance.now() - introStart) / INTRO));
        p = target - n * (1 - t) ** 1.5; // sale con impulso (~0,25 s por proyecto) y frena suave al llegar a A Alcoi
        if (t === 1) {
          introStart = 0;
          opened = true; // se marca al terminar: en desarrollo React monta el efecto dos veces
        }
      } else {
        p = smooth ? p + (target - p) * 0.12 : target;
        if (Math.abs(target - p) < 0.0005) p = target;
      }
      layout();
      if (p !== target || Math.abs(bend) > 0.01) frame = requestAnimationFrame(tick); // sigue hasta enderezarse
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    // Al soltar, encaja en un proyecto; un gesto corto ya basta para pasar al siguiente.
    const begin = () => {
      introStart = 0; // el primer gesto toma el control
      if (!gesture) {
        gesture = true;
        start = Math.round(target);
      }
    };
    const settle = () => {
      gesture = false;
      const diff = target - start;
      target =
        Math.abs(diff) < 0.15
          ? start
          : diff > 0
            ? Math.max(start + 1, Math.round(target))
            : Math.min(start - 1, Math.round(target));
      kick();
    };

    const onWheel = (e: WheelEvent) => {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      begin();
      target += ((e.deltaMode === 1 ? 16 : 1) * delta) / (innerHeight * 0.6);
      clearTimeout(idle);
      idle = window.setTimeout(settle, 140);
      kick();
    };
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0].clientY;
      begin();
      target += (touchY - y) / (innerHeight * 0.5);
      touchY = y;
      kick();
    };
    const onTouchEnd = () => {
      if (gesture) settle();
    };
    // Arrastrar con el ratón: el carrusel sigue a la mano y, al soltar, continúa por inercia antes de encajar.
    let dragY = 0;
    let dragVel = 0;
    let dragging = false;
    let dragged = false;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      dragging = true;
      dragged = false;
      dragY = e.clientY;
      dragVel = 0;
      introStart = 0;
      begin();
    };
    const onDrag = (e: PointerEvent) => {
      if (!dragging) return;
      const dy = (dragY - e.clientY) / (innerHeight * 0.5);
      if (Math.abs(e.clientY - dragY) > 0 && !dragged && Math.abs(dy) * innerHeight * 0.5 > 4) dragged = true;
      dragY = e.clientY;
      dragVel = dragVel * 0.6 + dy * 0.4;
      target += dy;
      kick();
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      target += dragVel * 8; // inercia: sigue un poco en la dirección del gesto
      settle();
    };
    // Si se ha arrastrado, el clic al soltar no abre el proyecto.
    const onClickCapture = (e: MouseEvent) => {
      if (!dragged) return;
      dragged = false;
      e.preventDefault();
      e.stopImmediatePropagation();
    };

    const onKey = (e: KeyboardEvent) => {
      const step = ({ ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 } as Record<string, number>)[
        e.key
      ];
      if (!step) return;
      e.preventDefault();
      introStart = 0;
      target = Math.round(target) + step;
      kick();
    };
    // Va al proyecto i por el camino más corto.
    go.current = (i) => {
      introStart = 0;
      const cur = Math.round(target);
      let delta = mod(i - cur, n);
      if (delta > n / 2) delta -= n;
      target = cur + delta;
      kick();
    };

    layout();
    const spin = () => {
      if (p === target) return;
      introStart = performance.now() + 460; // la cortina (1 s, cubic-bezier(.7,0,.2,1)) va justo por la mitad a los 460 ms
      frame = requestAnimationFrame(tick);
    };
    if (opened) spin();
    else addEventListener('intro-done', spin, { once: true }); // gira cuando sube la cortina de la entrada
    const el = stage.current!;
    addEventListener('wheel', onWheel, { passive: true });
    addEventListener('keydown', onKey);
    addEventListener('resize', layout);
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: true });
    el.addEventListener('touchend', onTouchEnd);
    el.addEventListener('pointerdown', onDown);
    addEventListener('pointermove', onDrag);
    addEventListener('pointerup', onUp);
    addEventListener('click', onClickCapture, true); // en window: va antes que la transición de página
    return () => {
      saved.current = Math.round(target);
      removeEventListener('intro-done', spin);
      cancelAnimationFrame(frame);
      clearTimeout(idle);
      removeEventListener('wheel', onWheel);
      removeEventListener('keydown', onKey);
      removeEventListener('resize', layout);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('pointerdown', onDown);
      removeEventListener('pointermove', onDrag);
      removeEventListener('pointerup', onUp);
      removeEventListener('click', onClickCapture, true);
    };
  }, []);

  const current = projects[active];

  return (
    <section id="trabajo" className="reel">
      <div ref={stage} className="reel__stage">
        <h1 className="sr-only">
          {site.name}, {site.es.role.toLowerCase()}: trabajo
        </h1>
        <ul className="reel__list">
          {slots.map(({ i, k }, s) => {
            const proj = projects[i];
            const real = k === 0; // las copias no se anuncian ni reciben foco
            return (
              <li key={s} ref={(el) => void (items.current[s] = el)} className="reel__item" aria-hidden={real ? undefined : true}>
                <Link
                  href={`/trabajo/${proj.slug}`}
                  tabIndex={real ? undefined : -1}
                  draggable={false}
                  aria-label={`${proj.title}, ${proj.type.toLowerCase()}, ${proj.year}`}
                  onClick={(e) => {
                    // Una miniatura primero viene al centro; el proyecto activo abre su página.
                    if (i !== active) {
                      e.preventDefault();
                      go.current(i);
                    }
                  }}
                  onFocus={real ? () => go.current(i) : undefined}
                >
                  <Image src={proj.images[0].src} alt="" fill placeholder="blur" sizes="(max-width: 800px) 100vw, 36vw" draggable={false} />
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="reel__meta reel__meta--l" aria-hidden="true" key={`l${active}`}>
          <span>{current.year}</span>
          <T es={current.type} en={current.en.type} />
        </div>
        <div className="reel__meta reel__meta--r" aria-hidden="true" key={`r${active}`} ref={meta}>
          <span>
            {pad(active + 1)}/{pad(n)}
          </span>
          <b>{current.title}</b>
        </div>

        <p className="corner corner--bl">Portfolio</p>
        <p className="corner corner--br">Graphic designer</p>
      </div>
    </section>
  );
}
