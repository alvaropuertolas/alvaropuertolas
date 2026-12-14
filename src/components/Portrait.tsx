'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import helvetiker from '@/assets/fonts/helvetiker_bold.typeface.json';

// El ® de la marca en 3D, metálico: gira solo, se inclina hacia el ratón y acelera al pasar por encima.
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

    const font = new FontLoader().parse(helvetiker as never);
    const geometry = new TextGeometry('®', {
      font,
      size: 2,
      depth: 0.35,
      curveSegments: 24,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 6,
    });
    geometry.center();
    geometry.computeBoundingBox();
    const markH = geometry.boundingBox!.max.y - geometry.boundingBox!.min.y;
    const markW = geometry.boundingBox!.max.x - geometry.boundingBox!.min.x;
    const material = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: 0.18, clearcoat: 1 });
    const mark = new THREE.Mesh(geometry, material);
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
    let last = performance.now();
    const start = last;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!still) {
        speed += ((mouse.inside ? 2.4 : 0.6) - speed) * 0.05; // acelera al pasar el ratón
        mark.rotation.y += speed * dt;
        mark.rotation.x += ((mouse.inside ? mouse.y * 0.5 : Math.sin(now / 1600) * 0.12) - mark.rotation.x) * 0.06;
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
      geometry.dispose();
      material.dispose();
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
