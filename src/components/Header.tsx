import Link from 'next/link';
import { Glass } from 'glisse';
import { site } from '@/data/site';
import T from '@/components/T';

// Glisse ya cambia el cristal entre claro y oscuro según el dispositivo.
export default function Header() {
  return (
    <header className="site-header">
      <Glass className="site-header__glass">
        <nav aria-label="Principal" className="site-header__nav">
          <Link href="/" className="site-header__brand" aria-label={site.name}>
            {site.brand}
            <span className="reg">®</span>
          </Link>
          <Link href="/sobre-mi">
            <T es="Sobre mí" en="About" ca="Sobre mi" />
          </Link>
          <Link href="/contacto">
            <T es="Contacto" en="Contact" ca="Contacte" />
          </Link>
        </nav>
      </Glass>
    </header>
  );
}
