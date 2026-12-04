import type { Metadata } from 'next';
import { Archivo, Bricolage_Grotesque } from 'next/font/google';
import Header from '@/components/Header';
import SmoothScroll from '@/components/SmoothScroll';
import Noise from '@/components/reactbits/Noise';
import Cursor from '@/components/Cursor';
import ScrambleLinks from '@/components/ScrambleLinks';
import PageTransition from '@/components/PageTransition';
import HandUnderline from '@/components/HandUnderline';
import DotField from '@/components/DotField';
import { site } from '@/data/site';
import './globals.css';

// Bricolage para el texto (negra y con carácter); Archivo expandida para las etiquetas pequeñas.
const bricolage = Bricolage_Grotesque({ subsets: ['latin'], axes: ['opsz'], variable: '--font-bricolage' });
const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo' });

export const metadata: Metadata = {
  title: `${site.name} | ${site.es.role}`,
  description: site.es.about,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="es" className={`${bricolage.variable} ${archivo.variable}`} suppressHydrationWarning>
      <head>
        {/* Elige idioma con la lengua del navegador antes de pintar: castellano (y lenguas de España) o inglés */}
        <script dangerouslySetInnerHTML={{ __html: `document.documentElement.lang=/^(es|ca|gl|eu)\\b/i.test(navigator.language)?'es':'en'` }} />
      </head>
      <body>
        <a href="#contenido" className="skip-link">
          Saltar al contenido
        </a>
        <SmoothScroll />
        <Header />
        <ScrambleLinks />
        <PageTransition />
        <HandUnderline />
        <DotField />
        {children}
        <Noise fixed opacity={0.07} fps={12} zIndex={60} />
        <Cursor />
      </body>
    </html>
  );
}
