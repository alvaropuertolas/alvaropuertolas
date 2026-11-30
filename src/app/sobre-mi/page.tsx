import type { Metadata } from 'next';
import { site } from '@/data/site';
import { makeInk } from '@/components/ink';
import NoScroll from '@/components/NoScroll';
import Link from 'next/link';
import AsciiPortrait from '@/components/AsciiPortrait';
import { projects, code } from '@/data/projects';

export const metadata: Metadata = {
  title: `Sobre mí | ${site.name}`,
  description: site.about,
};

const list = new Intl.ListFormat('es', { type: 'conjunction' });
const pad = (i: number) => String(i).padStart(2, '0');

export default function AboutPage() {
  // Al entrar, las palabras se encienden una a una en orden de lectura.
  const ink = makeInk();

  return (
    <main id="contenido" className="about">
      <NoScroll desktopOnly />
      <div className="about__intro">
        <h1 className="about__hello">{ink(`Hola, soy ${site.name}, ${site.role.toLowerCase()}.`)}</h1>
      </div>

      <p className="about__col">{ink(site.about)}</p>
      <p className="about__col">
        {ink(`Acepto encargos de ${list.format(site.services).toLowerCase()}. Si tienes algo en mente, escríbeme a`)}{' '}
        <a href={`mailto:${site.email}`}>{ink(site.email)}</a>.
      </p>

      <AsciiPortrait />

      <table className="about__index">
        <caption className="sr-only">Índice de proyectos</caption>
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
