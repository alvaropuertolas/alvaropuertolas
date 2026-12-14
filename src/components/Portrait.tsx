'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import coin from '@/assets/coin-relief.png';

// Moneda metálica con mi retrato en relieve por las dos caras: gira sola, se inclina hacia el ratón y acelera al pasar por encima.
export default function Portrait() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current!;
    // El texto cierra la vuelta entera: se reparte el sobrante como espacio entre letras (Safari ignora textLength).
    document.fonts.ready.then(() =>
      el.querySelectorAll<SVGTextPathElement>('.portrait__ring textPath').forEach((tp) => {
        tp.style.letterSpacing = '0px'; // se mide con la tipografía ya cargada
        const len = tp.getComputedTextLength();
        if (len) tp.style.letterSpacing = `${(2 * Math.PI * 90 - len) / (tp.textContent ?? '').length}px`;
      }),
    );
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; // luz de estudio para los reflejos
    scene.environment = env;
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
    camera.position.z = 6;

    // Moneda: canto metálico con un borde algo levantado y, en las dos caras, el retrato en relieve.
    const R = 1;
    const T = 0.12;
    // Desgaste de moneda usada: los mismos arañazos hunden el relieve (bump) y matan el brillo (roughness).
    const S = 1024;
    const wear = document.createElement('canvas');
    const rough = document.createElement('canvas');
    wear.width = wear.height = rough.width = rough.height = S;
    const wctx = wear.getContext('2d')!;
    const rctx = rough.getContext('2d')!;
    const bump = new THREE.CanvasTexture(wear);
    const roughMap = new THREE.CanvasTexture(rough);
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const scratches = Array.from({ length: 260 }, () => {
      const x = rnd() * S, y = rnd() * S, a = rnd() * Math.PI * 2, len = 15 + rnd() ** 3 * 260;
      return { x, y, a, len, bend: (rnd() - 0.5) * len * 0.3, w: 0.6 + rnd() * 1.4, k: 0.06 + rnd() * 0.18 };
    });
    const paint = (ctx: CanvasRenderingContext2D, color: string) => {
      ctx.strokeStyle = color;
      ctx.lineCap = 'round';
      for (const s of scratches) {
        const ex = s.x + Math.cos(s.a) * s.len, ey = s.y + Math.sin(s.a) * s.len;
        ctx.globalAlpha = s.k;
        ctx.lineWidth = s.w;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.quadraticCurveTo((s.x + ex) / 2 - Math.sin(s.a) * s.bend, (s.y + ey) / 2 + Math.cos(s.a) * s.bend, ex, ey);
        ctx.stroke();
      }
      for (let i = 0; i < 60; i++) {
        ctx.globalAlpha = 0.1 + rnd() * 0.25;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(rnd() * S, rnd() * S, 1 + rnd() * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    // Brillo base 0.22 con manchas mates de uso; los arañazos, más mates aún.
    rctx.fillStyle = 'rgb(56,56,56)';
    rctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 40; i++) {
      const x = rnd() * S, y = rnd() * S, r = 60 + rnd() * 200;
      const g = rctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(120,120,120,0.35)');
      g.addColorStop(1, 'rgba(120,120,120,0)');
      rctx.fillStyle = g;
      rctx.fillRect(0, 0, S, S);
    }
    paint(rctx, 'rgb(140,140,140)');
    const relief = new THREE.TextureLoader().load(coin.src, (t) => {
      wctx.drawImage(t.image, 0, 0, S, S);
      // Sube el fondo para que los arañazos también se hundan fuera de la figura.
      wctx.globalCompositeOperation = 'lighter';
      wctx.fillStyle = 'rgb(40,40,40)';
      wctx.fillRect(0, 0, S, S);
      wctx.globalCompositeOperation = 'source-over';
      paint(wctx, '#000');
      bump.needsUpdate = true;
    });
    // Recorte circular de las caras (el relieve se calcula sobre una malla cuadrada muy densa).
    const disc = document.createElement('canvas');
    disc.width = disc.height = 256;
    const dctx = disc.getContext('2d')!;
    dctx.fillStyle = '#000';
    dctx.fillRect(0, 0, 256, 256);
    dctx.fillStyle = '#fff';
    dctx.beginPath();
    dctx.arc(128, 128, 126, 0, Math.PI * 2);
    dctx.fill();
    const round = new THREE.CanvasTexture(disc);
    const material = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: 0.22, clearcoat: 1 });
    const faceMat = material.clone();
    Object.assign(faceMat, { displacementMap: relief, displacementScale: 0.06, bumpMap: bump, bumpScale: 2, roughnessMap: roughMap, roughness: 1, alphaMap: round, alphaTest: 0.5 });
    // Canto y reborde en una sola pieza (perfil girado); las 160 estrías del euro se tallan en ese mismo metal.
    const GROOVES = 160;
    const D = 0.014;
    const C = 0.03; // radio de la esquina redondeada
    const lip = T / 2 + 0.025; // el reborde sobresale por encima de la cara
    const half: THREE.Vector2[] = [new THREE.Vector2(R - 0.07, T / 2 - 0.01), new THREE.Vector2(R - 0.055, lip)];
    for (let i = 0; i <= 10; i++) {
      const t = (Math.PI / 2) * (1 - i / 10);
      half.push(new THREE.Vector2(R - C + C * Math.cos(t), lip - C + C * Math.sin(t)));
    }
    // De la cara de abajo a la de arriba, pasando por el canto.
    const profile = [...half.map((v) => new THREE.Vector2(v.x, -v.y)), ...half.reverse()];
    const bodyGeo = new THREE.LatheGeometry(profile, GROOVES * 6);
    const pos = bodyGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const r = Math.hypot(x, z);
      const a = Math.atan2(z, x);
      // Solo la parte exterior se estría; en la esquina se va suavizando hasta desaparecer.
      const w = THREE.MathUtils.smoothstep(r, R - C * 0.6, R);
      const nr = r - D * w * THREE.MathUtils.clamp(0.5 - 1.5 * Math.cos(GROOVES * a), 0, 1);
      pos.setX(i, Math.cos(a) * nr);
      pos.setZ(i, Math.sin(a) * nr);
    }
    bodyGeo.rotateX(Math.PI / 2).computeVertexNormals();
    const faceGeo = new THREE.PlaneGeometry(2 * R, 2 * R, 400, 400);
    const geometries = [bodyGeo, faceGeo];
    const mark = new THREE.Group();
    mark.add(new THREE.Mesh(bodyGeo, material));
    for (const side of [1, -1]) {
      const face = new THREE.Mesh(faceGeo, faceMat);
      face.position.z = (side * T) / 2 - side * 0.01;
      if (side < 0) face.rotation.y = Math.PI; // la cara de atrás también se ve al derecho
      mark.add(face);
    }
    const markH = 2 * R;
    const markW = 2 * R;
    scene.add(mark);
    // Una luz que sigue al ratón por toda la página: el reflejo del metal se mueve como si lo iluminaras.
    const lamp = new THREE.PointLight(0xffffff, 0, 0, 1.4);
    lamp.position.set(0, 0, 3);
    scene.add(lamp);
    const light = { x: 0, y: 0 };
    const onPage = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      light.x = ((e.clientX - (r.left + r.width / 2)) / r.width) * 3;
      light.y = -((e.clientY - (r.top + r.height / 2)) / r.height) * 3;
    };
    addEventListener('pointermove', onPage);

    const resize = () => {
      const { width, height } = el.getBoundingClientRect();
      renderer.setSize(width, height);
      camera.aspect = width / height;
      // El ® ocupa el 80 % de la caja, centrado.
      const viewH = Math.max(markH, markW / camera.aspect) / 0.66; // deja sitio al anillo de texto; que tampoco se corte de ancho
      camera.position.z = viewH / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    const mouse = { x: 0, y: 0, inside: false };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      mouse.y = ((e.clientY - r.top) / r.height) * 2 - 1;
      mouse.inside = true;
    };
    const onLeave = () => (mouse.inside = false);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);

    let raf = 0;
    let speed = 0.6;
    let spinX = 0;
    // Agarrar la moneda: gira con el dedo o el ratón y, al soltar, sigue con la inercia del lanzamiento.
    const K = 0.012; // radianes por píxel arrastrado
    const drag = { on: false, x: 0, y: 0, t: 0, id: 0 };
    const onDown = (e: PointerEvent) => {
      Object.assign(drag, { on: true, x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId });
      el.classList.add('is-grabbing');
      el.setPointerCapture(e.pointerId);
    };
    const onDrag = (e: PointerEvent) => {
      if (!drag.on || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      const dt = Math.max(0.008, (e.timeStamp - drag.t) / 1000);
      Object.assign(drag, { x: e.clientX, y: e.clientY, t: e.timeStamp });
      mark.rotation.y += dx * K;
      mark.rotation.x += dy * K;
      speed += ((dx * K) / dt - speed) * 0.5;
      spinX += ((dy * K) / dt - spinX) * 0.5;
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== drag.id) return;
      drag.on = false;
      // Si llevaba un rato quieto antes de soltar, no hay lanzamiento.
      if (e.timeStamp - drag.t > 80) spinX = speed = 0;
      el.classList.remove('is-grabbing');
    };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onDrag);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    let last = performance.now();
    const start = last;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!still && !drag.on) {
        // Tras un lanzamiento frena poco a poco hasta su giro tranquilo, en el sentido en que la tiraste.
        const idle = (mouse.inside ? 2.4 : 0.6) * (speed < 0 ? -1 : 1);
        speed += (idle - speed) * (Math.abs(speed) > 3 ? 0.02 : 0.05);
        mark.rotation.y += speed * dt;
        spinX *= 0.96;
        mark.rotation.x += spinX * dt;
        if (Math.abs(spinX) < 0.3) {
          // Vuelve a quedarse casi de frente por el camino más corto.
          const x = Math.atan2(Math.sin(mark.rotation.x), Math.cos(mark.rotation.x));
          mark.rotation.x = x + ((mouse.inside ? THREE.MathUtils.clamp(mouse.y, -1, 1) * 0.5 : Math.sin(now / 1600) * 0.12) - x) * 0.06;
        }
        // Entrada: crece desde nada con un pequeño rebote.
        const t = Math.min(1, (now - start) / 1200);
        mark.scale.setScalar(1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2);
      }
      lamp.position.x += (light.x - lamp.position.x) * 0.1;
      lamp.position.y += (light.y - lamp.position.y) * 0.1;
      lamp.intensity += (40 - lamp.intensity) * 0.05; // se enciende poco a poco al entrar
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener('pointermove', onMove);
      removeEventListener('pointermove', onPage);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onDrag);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      geometries.forEach((g) => g.dispose());
      material.dispose();
      faceMat.dispose();
      relief.dispose();
      bump.dispose();
      roughMap.dispose();
      round.dispose();
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <figure className="portrait">
      <div ref={box} className="portrait__frame" aria-hidden="true">
        {/* Anillo de texto girando alrededor del ®, como un sello */}
        <svg className="portrait__ring" viewBox="0 0 200 200">
          <defs>
            <path id="ring" d="M100,100 m-90,0 a90,90 0 1,1 180,0 a90,90 0 1,1 -180,0" />
          </defs>
          <text lang="es">
            <textPath href="#ring">DISEÑADOR GRÁFICO · BARCELONA · DISPONIBLE PARA PROYECTOS ·</textPath>
          </text>
          <text lang="ca">
            <textPath href="#ring">DISSENYADOR GRÀFIC · BARCELONA · DISPONIBLE PER A PROJECTES ·</textPath>
          </text>
          <text lang="en">
            <textPath href="#ring">GRAPHIC DESIGNER · BARCELONA · AVAILABLE FOR PROJECTS ·</textPath>
          </text>
        </svg>
      </div>
    </figure>
  );
}
