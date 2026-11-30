import type { StaticImageData } from 'next/image';
import alcoi from '@/assets/trabajo/a-alcoi.jpg';
import alcoiPortada from '@/assets/trabajo/a-alcoi-portada.jpg';
import alcoiDisco from '@/assets/trabajo/a-alcoi-disco.jpg';
import bleach from '@/assets/trabajo/bleach.jpg';
import bleachPared from '@/assets/trabajo/bleach-pared.jpg';
import bleachProyeccion from '@/assets/trabajo/bleach-proyeccion.jpg';
import bleachNaranja from '@/assets/trabajo/bleach-naranja.jpg';
import witnessCover from '@/assets/trabajo/remote-witness-cubierta.jpg';
import witnessInside from '@/assets/trabajo/remote-witness-interior.jpg';
import grisVertical from '@/assets/trabajo/gris-vertical.jpg';
import grisA5 from '@/assets/trabajo/gris-a5.jpg';
import grisHorizontal from '@/assets/trabajo/gris-horizontal.jpg';
import grisPliego from '@/assets/trabajo/gris-pliego.jpg';
import grisCuadrado from '@/assets/trabajo/gris-cuadrado.jpg';
import grisBotella from '@/assets/trabajo/gris-botella.jpg';

// Cada proyecto genera su página en /trabajo/<slug>.
// Imágenes: guárdalas en src/assets/trabajo/, impórtalas arriba y añádelas a `images`.
// La primera imagen es la portada; el resto sale en la página del proyecto con su pie (el texto `alt`).
export type Project = {
  slug: string;
  title: string;
  type: string;
  year: number;
  summary: string;
  description: string[];
  quote?: string; // cita grande entre las imágenes
  format?: string;
  tools?: string[];
  images: { src: StaticImageData; alt: string }[];
};

// Código corto del tipo: dos letras si es una palabra (CA. de Cartel), iniciales si son varias (EV. de Etiqueta de vino).
export function code(type: string) {
  const words = type.split(' ').filter((w) => w !== 'de');
  const letters = words.length > 1 ? words.map((w) => w[0]).join('') : type.slice(0, 2);
  return `${letters.toUpperCase()}.`;
}

// TODO: revisa años y textos de los proyectos reales; están escritos a partir de las fotos.
export const projects: Project[] = [
  {
    slug: 'a-alcoi',
    title: 'A Alcoi',
    type: 'Vinilo',
    year: 2026,
    format: 'LP 12"',
    summary: 'Edición en vinilo de A Alcoi, de Ovidi Montllor: funda, encarte y galleta.',
    description: [
      'En la funda, una fotografía en blanco y negro de una carretera de montaña queda tapada a medias por el rojo de impresión.',
      'El encarte es un papel envejecido, con pliegues y manchas, que solo lleva un verso a máquina. El disco, rojo translúcido, deja ver la galleta con el listado de canciones de cada cara.',
    ],
    quote: '«Té costeres i ponts, música de telers»',
    images: [
      { src: alcoi, alt: 'Funda, encarte y disco rojo translúcido sobre un suelo de madera' },
      { src: alcoiPortada, alt: 'La portada, con la carretera asomando bajo el rojo, a la luz de la ventana' },
      { src: alcoiDisco, alt: 'Detalle del disco y la galleta de la cara 1 sobre terrazo' },
    ],
  },
  {
    slug: 'bleach',
    title: 'Bleach',
    type: 'Cartel',
    year: 2026,
    format: '61 × 91,5 cm',
    tools: ['Illustrator', 'InDesign', 'Photoshop'],
    summary: 'Cartel personal sobre Bleach: Ichigo a línea entre dos campos de color.',
    description: [
      'La composición se parte en dos campos, azul y naranja, con Ichigo a gran escala dibujado a línea. Una retícula con cruces recorre todo el cartel y ordena viñetas, títulos y bloques de texto en japonés.',
      'Masas en Illustrator, montaje en InDesign y texturas de impresión en Photoshop. Después, el cartel se fotografió con luz y proyecciones encima para verlo fuera de la pantalla.',
    ],
    quote: 'Death & Strawberry',
    images: [
      { src: bleach, alt: 'El cartel completo' },
      { src: bleachPared, alt: 'Colgado en la pared, cruzado por la luz de la tarde' },
      { src: bleachProyeccion, alt: 'Delante de una proyección de Ichigo Kurosaki a línea' },
      { src: bleachNaranja, alt: 'Bañado en luz naranja, sobre bocetos proyectados' },
    ],
  },
  {
    slug: 'remote-witness',
    title: 'Remote witness',
    type: 'Fanzine',
    year: 2026,
    summary: 'Fanzine sobre mirar la guerra a distancia, a través de la pantalla de un dron.',
    description: [
      'La cubierta es de papel vegetal impreso en rojo, con un aviso al lector. Debajo, la imagen pixelada de una explosión queda velada por el papel.',
      'Encuadernado a mano con hilo rojo. Unas cruces rojas marcan puntos sobre la imagen, como en un visor.',
    ],
    quote: '«Do not look away»',
    images: [
      { src: witnessCover, alt: 'Cubierta de papel vegetal con texto rojo, sobre escombros' },
      { src: witnessInside, alt: 'Interior: imagen aérea de una explosión bajo papel vegetal, cosida con hilo rojo' },
    ],
  },

  // FALSO: los cuatro proyectos siguientes son de relleno, con imágenes grises. Bórralos cuando tengas los reales.
  {
    slug: 'ruido-blanco',
    title: 'Ruido Blanco',
    type: 'Revista',
    year: 2025,
    format: '17 × 24 cm, 64 páginas',
    tools: ['InDesign', 'Photoshop'],
    summary: 'Revista semestral sobre la escena musical pequeña: salas, sellos y gente que monta conciertos.',
    description: [
      'Cada número se construye sobre una retícula de seis columnas que se rompe en las entrevistas: el texto invade las fotos y los titulares cambian de cuerpo según lo que se grite.',
      'Impresa a dos tintas sobre papel offset sin estucar, para que las fotos de concierto tengan el grano que tenían en la sala.',
    ],
    quote: '«Aquí nadie toca para la foto»',
    images: [
      { src: grisVertical, alt: 'Portada del número 2' },
      { src: grisPliego, alt: 'Pliego de la entrevista central' },
      { src: grisPliego, alt: 'Doble página de agenda' },
    ],
  },
  {
    slug: 'lluna-grotesk',
    title: 'Lluna Grotesk',
    type: 'Catálogo tipográfico',
    year: 2025,
    format: 'A5, 48 páginas',
    tools: ['InDesign', 'Glyphs'],
    summary: 'Catálogo de muestra para una grotesca de cuatro pesos, pensada para titulares en prensa.',
    description: [
      'El catálogo enseña la letra trabajando: titulares reales, cuerpos pequeños en columnas estrechas y una tabla completa de glifos al final.',
      'Cada peso tiene su pliego, y los ejemplos van de lo más grande a lo más pequeño, como se lee un periódico.',
    ],
    quote: 'Aa Bb Cc 0123',
    images: [
      { src: grisA5, alt: 'Cubierta del catálogo' },
      { src: grisPliego, alt: 'Pliego del peso negro' },
      { src: grisCuadrado, alt: 'Tabla de glifos' },
    ],
  },
  {
    slug: 'forn-de-la-placa',
    title: 'Forn de la Plaça',
    type: 'Imagen de marca',
    year: 2024,
    format: 'Logotipo, papelería y packaging',
    tools: ['Illustrator'],
    summary: 'Identidad para un horno de barrio que lleva tres generaciones abriendo a las seis.',
    description: [
      'El logotipo sale del rótulo pintado a mano que ya tenía la fachada, redibujado para que aguante en una bolsa de papel y en un sello de goma.',
      'Dos colores, harina y tostado, y un sistema de etiquetas que la familia puede rellenar a mano cada mañana.',
    ],
    images: [
      { src: grisHorizontal, alt: 'Logotipo sobre la fachada' },
      { src: grisCuadrado, alt: 'Bolsas y sello de goma' },
      { src: grisVertical, alt: 'Etiquetas escritas a mano' },
    ],
  },
  {
    slug: 'pedra-seca',
    title: 'Pedra Seca',
    type: 'Etiqueta de vino',
    year: 2024,
    format: 'Etiqueta 9 × 12 cm',
    tools: ['Illustrator', 'Photoshop'],
    summary: 'Etiqueta para un tinto de viñas viejas en bancales de piedra seca.',
    description: [
      'La etiqueta dibuja los muros de piedra del bancal como un mapa de curvas de nivel, con estampación en seco para que se noten con el dedo.',
      'Papel verjurado y una sola tinta. La añada va escrita a mano en cada botella.',
    ],
    quote: '«Se nota con el dedo antes que con la vista»',
    images: [
      { src: grisBotella, alt: 'Botella con la etiqueta' },
      { src: grisHorizontal, alt: 'Detalle de la estampación en seco' },
      { src: grisCuadrado, alt: 'Etiquetas antes de pegar' },
    ],
  },
];
