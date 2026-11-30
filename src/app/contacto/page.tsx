import type { Metadata } from 'next';
import { site } from '@/data/site';
import { makeInk } from '@/components/ink';
import NoScroll from '@/components/NoScroll';

export const metadata: Metadata = {
  title: `Contacto | ${site.name}`,
  description: `Escríbeme a ${site.email}`,
};

export default function ContactPage() {
  const ink = makeInk();
  return (
    <main id="contenido" className="about about--center">
      <NoScroll desktopOnly />
      <div className="about__intro">
        <h1 className="about__hello">
          {ink('¿Tienes un proyecto en mente? Escríbeme a')}{' '}
          <a className="about__mail" href={`mailto:${site.email}`}>
            {ink(site.email)}
          </a>
        </h1>
      </div>
    </main>
  );
}
