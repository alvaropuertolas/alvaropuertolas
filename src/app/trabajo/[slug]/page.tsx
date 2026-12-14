import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { projects, code, type Project } from '@/data/projects';
import { site } from '@/data/site';
import T from '@/components/T';
import ProjectFx from '@/components/ProjectFx';

type Img = Project['images'][number];
type Block = { kind: 'full' | 'tall' | 'offset'; img: Img } | { kind: 'pair'; imgs: [Img, Img] };

const pad = (i: number) => String(i).padStart(2, '0');
const portrait = (img: Img) => img.src.height > img.src.width;

// Ritmo de revista: dos juntas, una desplazada, una a todo el ancho… y vuelta a empezar.
function arrange(imgs: Img[]): Block[] {
  const order = ['pair', 'offset', 'full'] as const;
  const blocks: Block[] = [];
  for (let k = 0, step = 0; k < imgs.length; step++) {
    const kind = order[step % order.length];
    if (kind === 'pair' && k + 1 < imgs.length) {
      blocks.push({ kind, imgs: [imgs[k], imgs[k + 1]] });
      k += 2;
    } else if (kind === 'full') {
      blocks.push({ kind: portrait(imgs[k]) ? 'tall' : 'full', img: imgs[k++] });
    } else {
      blocks.push({ kind: 'offset', img: imgs[k++] });
    }
  }
  return blocks;
}

function Figure({ img, en, ca, n, kind, sizes, preload }: { img: Img; en: string; ca: string; n: number; kind: string; sizes: string; preload?: boolean }) {
  return (
    <figure className={`fig fig--${kind}`}>
      <div className="fig__media" style={{ '--src': `url(${img.src.src})` } as CSSProperties}>
        <Image src={img.src} alt={img.alt} placeholder="blur" sizes={sizes} preload={preload} draggable={false} />
        {/* Trama de semitono: la foto entra así y se funde a la imagen normal */}
        <div className="halftone" aria-hidden="true" />
      </div>
      <figcaption>
        <span>Fig. {pad(n)}</span>
        <T es={img.alt} en={en} ca={ca} />
      </figcaption>
    </figure>
  );
}

// Solo existen las páginas de los proyectos de la lista (la exportación estática lo exige).
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<'/trabajo/[slug]'>): Promise<Metadata> {
  const { slug } = await props.params;
  const project = projects.find((p) => p.slug === slug);
  return project ? { title: `${project.title} | ${site.name}`, description: project.summary } : {};
}

export default async function ProjectPage(props: PageProps<'/trabajo/[slug]'>) {
  const { slug } = await props.params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  const [cover, ...gallery] = project.images;
  let fig = 1;

  return (
    <main id="contenido" className="project">
      <ProjectFx />
      <div className="edge-blur edge-blur--top" aria-hidden="true" />
      <div className="edge-blur edge-blur--bottom" aria-hidden="true" />
      <header className="project__head">
        <div className="project__bar">
          <Link href="/" className="project__back">
            ← <T es="Trabajo" en="Work" ca="Treball" />
          </Link>
          <span>
            <T es={code(project.type)} en={code(project.en.type)} ca={code(project.ca.type)} />
            {pad(index + 1)} / {pad(projects.length)}
          </span>
        </div>
        <h1 className="project__title">{project.title}</h1>
        <p className="project__dek">
          <T es={project.summary} en={project.en.summary} ca={project.ca.summary} />
        </p>
        <dl className="project__meta">
          <div>
            <dt>
              <T es="Tipo" en="Type" ca="Tipus" />
            </dt>
            <dd>
              <T es={project.type} en={project.en.type} ca={project.ca.type} />
            </dd>
          </div>
          <div>
            <dt>
              <T es="Año" en="Year" ca="Any" />
            </dt>
            <dd>{project.year}</dd>
          </div>
          {project.format && (
            <div>
              <dt>
                <T es="Formato" en="Format" ca="Format" />
              </dt>
              <dd>
                <T es={project.format} en={project.en.format ?? project.format} ca={project.ca.format ?? project.format} />
              </dd>
            </div>
          )}
          {project.tools && (
            <div>
              <dt>
                <T es="Herramientas" en="Tools" ca="Eines" />
              </dt>
              <dd>{project.tools.join(', ')}</dd>
            </div>
          )}
        </dl>
      </header>

      <Figure img={cover} en={project.en.alts[0]} ca={project.ca.alts[0]} n={fig++} kind={portrait(cover) ? 'tall' : 'bleed'} sizes="100vw" preload />

      <div className="project__text">
        {project.description.map((para, i) => (
          <p key={i}>
            <T es={para} en={project.en.description[i]} ca={project.ca.description[i]} />
          </p>
        ))}
      </div>

      {arrange(gallery).map((block, b) => (
        <div key={b} className="block">
          {block.kind === 'pair' ? (
            <div className="pair">
              {block.imgs.map((img) => (
                <Figure key={fig} img={img} en={project.en.alts[project.images.indexOf(img)]} ca={project.ca.alts[project.images.indexOf(img)]} n={fig++} kind="half" sizes="(max-width: 800px) 100vw, 50vw" />
              ))}
            </div>
          ) : (
            <Figure img={block.img} en={project.en.alts[project.images.indexOf(block.img)]} ca={project.ca.alts[project.images.indexOf(block.img)]} n={fig++} kind={block.kind} sizes={block.kind === 'offset' ? '(max-width: 800px) 100vw, 60vw' : '100vw'} />
          )}
          {b === 0 && project.quote && <blockquote className="pull">
              <T es={project.quote} en={project.en.quote ?? project.quote} ca={project.ca.quote ?? project.quote} />
            </blockquote>}
        </div>
      ))}
      {gallery.length === 0 && project.quote && <blockquote className="pull">
              <T es={project.quote} en={project.en.quote ?? project.quote} ca={project.ca.quote ?? project.quote} />
            </blockquote>}

      {/* Franja con el nombre que se desliza más rápido cuanto más rápido se hace scroll */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i}>
              {site.brand}
              <span className="reg">®</span> —{' '}
            </span>
          ))}
        </div>
      </div>

      <Link href={`/trabajo/${next.slug}`} className="project__next">
        <span>
          <T es="Siguiente" en="Next" ca="Següent" /> — <T es={code(next.type)} en={code(next.en.type)} ca={code(next.ca.type)} />
          {pad(((index + 1) % projects.length) + 1)}
        </span>
        <strong>{next.title}</strong>
      </Link>
    </main>
  );
}
