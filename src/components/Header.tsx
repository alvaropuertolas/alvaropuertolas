import Link from 'next/link';
import { Glass } from 'glisse';
import { site } from '@/data/site';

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
          <Link href="/sobre-mi">Sobre mí</Link>
          <Link href="/contacto">Contacto</Link>
        </nav>
      </Glass>
    </header>
  );
}
