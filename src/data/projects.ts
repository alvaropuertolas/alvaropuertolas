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
import men1 from '@/assets/trabajo/men-1.jpg';
import men2 from '@/assets/trabajo/men-2.jpg';
import men3 from '@/assets/trabajo/men-3.jpg';
import darka1 from '@/assets/trabajo/darka-1.jpg';
import darka2 from '@/assets/trabajo/darka-2.jpg';
import darka3 from '@/assets/trabajo/darka-3.jpg';
import mercat1 from '@/assets/trabajo/mercat-de-les-flors-1.jpg';
import mercat2 from '@/assets/trabajo/mercat-de-les-flors-2.jpg';
import mercat3 from '@/assets/trabajo/mercat-de-les-flors-3.jpg';
import mercat4 from '@/assets/trabajo/mercat-de-les-flors-4.jpg';
import reinamora1 from '@/assets/trabajo/reinamora-1.jpg';
import reinamora2 from '@/assets/trabajo/reinamora-2.jpg';
import reinamora3 from '@/assets/trabajo/reinamora-3.jpg';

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
  // Inglés: mismos campos de texto; `alts` son los pies de foto en el mismo orden que `images`.
  en: { type: string; summary: string; description: string[]; quote?: string; format?: string; alts: string[] };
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
    en: {
      "type": "Vinyl",
      "summary": "Vinyl edition of A Alcoi, by Ovidi Montllor: sleeve, insert and label.",
      "description": [
        "On the sleeve, a black-and-white photograph of a mountain road is half covered by the red of the print.",
        "The insert is aged paper, folded and stained, carrying a single typewritten verse. The translucent red disc shows the label with the track list for each side."
      ],
      "alts": [
        "Sleeve, insert and translucent red disc on a wooden floor",
        "The cover, with the road showing under the red, in the window light",
        "Detail of the disc and the side 1 label on terrazzo"
      ]
    },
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
    en: {
      "type": "Poster",
      "summary": "Personal poster about Bleach: Ichigo in line art between two fields of colour.",
      "description": [
        "The composition splits into two fields, blue and orange, with Ichigo drawn large in line art. A grid of crosses runs across the whole poster and orders panels, titles and blocks of Japanese text.",
        "Shapes in Illustrator, layout in InDesign and print textures in Photoshop. Then the poster was photographed with light and projections over it, to see it off the screen."
      ],
      "alts": [
        "The full poster",
        "On the wall, crossed by the afternoon light",
        "In front of a line-art projection of Ichigo Kurosaki",
        "Bathed in orange light, over projected sketches"
      ]
    },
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
    en: {
      "type": "Fanzine",
      "summary": "Fanzine about watching war from a distance, through a drone screen.",
      "description": [
        "The cover is tracing paper printed in red, with a warning to the reader. Underneath, the pixelated image of an explosion is veiled by the paper.",
        "Hand-bound with red thread. Red crosses mark points on the image, like a viewfinder."
      ],
      "alts": [
        "Tracing paper cover with red text, on rubble",
        "Inside: aerial image of an explosion under tracing paper, sewn with red thread"
      ]
    },
    images: [
      { src: witnessCover, alt: 'Cubierta de papel vegetal con texto rojo, sobre escombros' },
      { src: witnessInside, alt: 'Interior: imagen aérea de una explosión bajo papel vegetal, cosida con hilo rojo' },
    ],
  },

  // Textos genéricos de momento: pendientes de pulir.
  {
    slug: 'men',
    title: 'MEN',
    type: 'Revista',
    year: 2026,
    summary: 'Diseño editorial de la revista MEN: portada, retícula e interiores.',
    description: [
      'Proyecto de diseño editorial: identidad de la cabecera, portada y maquetación de las páginas interiores.',
      'Texto pendiente de completar.',
    ],
    en: {
      "type": "Magazine",
      "summary": "Editorial design for MEN magazine: cover, grid and inside pages.",
      "description": [
        "Editorial design project: masthead identity, cover and layout of the inside pages.",
        "Text to be completed."
      ],
      "alts": [
        "Cover",
        "Inside spread",
        "Cover and inside pages"
      ]
    },
    images: [
      { src: men1, alt: 'Portada' },
      { src: men2, alt: 'Doble página interior' },
      { src: men3, alt: 'Portada e interiores' },
    ],
  },
  {
    slug: 'darka',
    title: 'Darka',
    type: 'Catálogo tipográfico',
    year: 2026,
    summary: 'Catálogo de muestra para la tipografía Darka.',
    description: [
      'Catálogo tipográfico: cubierta, alfabeto completo y ejemplos de la letra en uso.',
      'Texto pendiente de completar.',
    ],
    en: {
      "type": "Type specimen",
      "summary": "Specimen for the Darka typeface.",
      "description": [
        "Type specimen: cover, full alphabet and examples of the typeface in use.",
        "Text to be completed."
      ],
      "alts": [
        "Specimen cover",
        "Alphabet spread",
        "Typeface in use"
      ]
    },
    images: [
      { src: darka1, alt: 'Cubierta del catálogo' },
      { src: darka2, alt: 'Pliego del alfabeto' },
      { src: darka3, alt: 'La letra en uso' },
    ],
  },
  {
    slug: 'mercat-de-les-flors',
    title: 'Mercat de les Flors',
    type: 'Imagen de marca',
    year: 2026,
    summary: 'Imagen de marca para el Mercat de les Flors: carteles y aplicaciones.',
    description: [
      'Proyecto de identidad: sistema gráfico y su aplicación en carteles y soportes impresos.',
      'Texto pendiente de completar.',
    ],
    en: {
      "type": "Brand identity",
      "summary": "Brand identity for the Mercat de les Flors: posters and applications.",
      "description": [
        "Identity project: graphic system and its application on posters and printed matter.",
        "Text to be completed."
      ],
      "alts": [
        "Poster on the wall",
        "Flyer",
        "Poster series",
        "Posters in the street"
      ]
    },
    images: [
      { src: mercat1, alt: 'Cartel en la pared' },
      { src: mercat2, alt: 'Flyer' },
      { src: mercat3, alt: 'Serie de carteles' },
      { src: mercat4, alt: 'Carteles en la calle' },
    ],
  },
  {
    slug: 'reinamora',
    title: 'Reinamora',
    type: 'Etiqueta de vino',
    year: 2026,
    summary: 'Etiqueta para Reinamora, vino de la D.O. Priorat.',
    description: [
      'Diseño de etiqueta y contraetiqueta para un tinto de la D.O. Priorat.',
      'Texto pendiente de completar.',
    ],
    en: {
      "type": "Wine label",
      "summary": "Label for Reinamora, a D.O. Priorat wine.",
      "description": [
        "Label and back label design for a D.O. Priorat red.",
        "Text to be completed."
      ],
      "alts": [
        "Bottle with the label",
        "Label detail",
        "Back label"
      ]
    },
    images: [
      { src: reinamora1, alt: 'Botella con la etiqueta' },
      { src: reinamora2, alt: 'Detalle de la etiqueta' },
      { src: reinamora3, alt: 'Contraetiqueta' },
    ],
  },
];
