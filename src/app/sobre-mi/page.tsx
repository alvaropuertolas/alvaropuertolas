import type { Metadata } from 'next';
import { site } from '@/data/site';
import { makeInk } from '@/components/ink';
import NoScroll from '@/components/NoScroll';
import Link from 'next/link';
import T from '@/components/T';
import Portrait from '@/components/Portrait';
import { projects, code } from '@/data/projects';

export const metadata: Metadata = {
  title: `Sobre mí | ${site.name}`,
  description: site.es.about,
};

const pad = (i: number) => String(i).padStart(2, '0');

export default function AboutPage() {
  // Al entrar, las palabras se encienden una a una en orden de lectura.
  const es = makeInk();
  const en = makeInk();

  return (
    <main id="contenido" className="about">
      <NoScroll desktopOnly />
      <div className="about__intro">
        <h1 className="about__hello"><T es={es(`Hola, soy ${site.name}, ${site.es.role.toLowerCase()}.`)} en={en(`Hi, I'm ${site.name}, ${site.en.role.toLowerCase()}.`)} /></h1>
      </div>

      <p className="about__col">
        <T es={es(site.es.about)} en={en(site.en.about)} />
      </p>
      <p className="about__col">
        <T es={es(site.es.offer)} en={en(site.en.offer)} />{' '}
        <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>

      <Portrait />

      <table className="about__index">
        <caption className="sr-only">
          <T es="Índice de proyectos" en="Project index" />
        </caption>
        <tbody>
          {projects.map((p, i) => (
            <tr key={p.slug}>
              <td>{code(p.type)}</td>
              <td>{pad(i + 1)}</td>
              <td>
                <Link href={`/trabajo/${p.slug}`}>{p.title}</Link>
              </td>
              <td>{p.year}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
