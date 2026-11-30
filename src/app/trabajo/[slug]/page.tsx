import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { projects, code, type Project } from '@/data/projects';
import { site } from '@/data/site';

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

function Figure({ img, n, kind, sizes, preload }: { img: Img; n: number; kind: string; sizes: string; preload?: boolean }) {
  return (
    <figure className={`fig fig--${kind}`}>
      <Image src={img.src} alt={img.alt} placeholder="blur" sizes={sizes} preload={preload} />
      <figcaption>
        <span>Fig. {pad(n)}</span>
        {img.alt}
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
      <header className="project__head">
        <div className="project__bar">
          <Link href="/" className="project__back">
            ← Trabajo
          </Link>
          <span>
            {code(project.type)}
            {pad(index + 1)} / {pad(projects.length)}
          </span>
        </div>
        <h1 className="project__title">{project.title}</h1>
        <p className="project__dek">{project.summary}</p>
        <dl className="project__meta">
          <div>
            <dt>Tipo</dt>
            <dd>{project.type}</dd>
          </div>
          <div>
            <dt>Año</dt>
            <dd>{project.year}</dd>
          </div>
          {project.format && (
            <div>
              <dt>Formato</dt>
              <dd>{project.format}</dd>
            </div>
          )}
          {project.tools && (
            <div>
              <dt>Herramientas</dt>
              <dd>{project.tools.join(', ')}</dd>
            </div>
          )}
        </dl>
      </header>

      <Figure img={cover} n={fig++} kind={portrait(cover) ? 'tall' : 'bleed'} sizes="100vw" preload />

      <div className="project__text">
        {project.description.map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>

      {arrange(gallery).map((block, b) => (
        <div key={b} className="block">
          {block.kind === 'pair' ? (
            <div className="pair">
              {block.imgs.map((img) => (
                <Figure key={fig} img={img} n={fig++} kind="half" sizes="(max-width: 800px) 100vw, 50vw" />
              ))}
            </div>
          ) : (
            <Figure img={block.img} n={fig++} kind={block.kind} sizes={block.kind === 'offset' ? '(max-width: 800px) 100vw, 60vw' : '100vw'} />
          )}
          {b === 0 && project.quote && <blockquote className="pull">{project.quote}</blockquote>}
        </div>
      ))}
      {gallery.length === 0 && project.quote && <blockquote className="pull">{project.quote}</blockquote>}

      <Link href={`/trabajo/${next.slug}`} className="project__next">
        <span>
          Siguiente — {code(next.type)}
          {pad(((index + 1) % projects.length) + 1)}
        </span>
        <strong>{next.title}</strong>
      </Link>
    </main>
  );
}
