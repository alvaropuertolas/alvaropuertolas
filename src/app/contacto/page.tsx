import type { Metadata } from 'next';
import { site } from '@/data/site';
import { makeInk } from '@/components/ink';
import NoScroll from '@/components/NoScroll';
import T from '@/components/T';

export const metadata: Metadata = {
  title: `Contacto | ${site.name}`,
  description: `Escríbeme a ${site.email}`,
};

export default function ContactPage() {
  const es = makeInk();
  const en = makeInk();
  return (
    <main id="contenido" className="about about--center">
      <NoScroll desktopOnly />
      <div className="about__intro">
        <h1 className="about__hello">
          <T es={es('¿Tienes un proyecto en mente? Escríbeme a')} en={en('Have a project in mind? Write to me at')} />{' '}
          <a className="about__mail" href={`mailto:${site.email}`}>
            <T es={es(site.email)} en={en(site.email)} />
          </a>
        </h1>
      </div>
    </main>
  );
}
