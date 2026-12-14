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
type Lang = { type: string; summary: string; description: string[]; quote?: string; format?: string; alts: string[] };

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
  // Inglés y catalán: mismos campos de texto; `alts` son los pies de foto en el mismo orden que `images`.
  en: Lang;
  ca: Lang;
};

// Código corto del tipo: dos letras si es una palabra (CA. de Cartel), iniciales si son varias (EV. de Etiqueta de vino).
export function code(type: string) {
  const words = type.split(' ').filter((w) => w !== 'de');
  const letters = words.length > 1 ? words.map((w) => w[0]).join('') : type.slice(0, 2);
  return `${letters.toUpperCase()}.`;
}

export const projects: Project[] = [
  {
    slug: 'a-alcoi',
    title: 'A Alcoi',
    type: 'Vinilo',
    year: 2025,
    format: 'LP 12"',
    summary: 'Rediseño del vinilo A Alcoi, de Ovidi Montllor: funda, encarte y galleta.',
    description: [
      'El encargo era rediseñar un vinilo. Quise que la edición contara la historia obrera de Alcoi, como hace el propio disco.',
      'En la funda, una fotografía en blanco y negro de una carretera de montaña queda tapada a medias por el rojo de impresión.',
      'El encarte es un papel envejecido, con pliegues y manchas, que solo lleva un verso a máquina. El disco, rojo translúcido, deja ver la galleta con el listado de canciones de cada cara.',
    ],
    quote: '«Té costeres i ponts, música de telers»',
    en: {
      "type": "Vinyl",
      "summary": "Redesign of the A Alcoi vinyl, by Ovidi Montllor: sleeve, insert and label.",
      "description": [
        "The brief was to redesign a vinyl record. I wanted the edition to tell the working-class history of Alcoi, as the album itself does.",
        "On the sleeve, a black-and-white photograph of a mountain road is half covered by the red of the print.",
        "The insert is aged paper, folded and stained, carrying a single typewritten verse. The translucent red disc shows the label with the track list for each side."
      ],
      "alts": [
        "Sleeve, insert and translucent red disc on a wooden floor",
        "The cover, with the road showing under the red, in the window light",
        "Detail of the disc and the side 1 label on terrazzo"
      ]
    },
    ca: {
      "type": "Vinil",
      "format": "LP 12\"",
      "summary": "Redisseny del vinil A Alcoi, d'Ovidi Montllor: funda, encart i galeta.",
      "description": [
        "L'encàrrec era redissenyar un vinil. Vaig voler que l'edició expliqués la història obrera d'Alcoi, com fa el mateix disc.",
        "A la funda, una fotografia en blanc i negre d'una carretera de muntanya queda tapada a mitges pel vermell de la impressió.",
        "L'encart és un paper envellit, amb plecs i taques, que només porta un vers a màquina. El disc, vermell translúcid, deixa veure la galeta amb la llista de cançons de cada cara."
      ],
      "alts": [
        "Funda, encart i disc vermell translúcid sobre un terra de fusta",
        "La portada, amb la carretera sota el vermell, a la llum de la finestra",
        "Detall del disc i la galeta de la cara 1 sobre terratzo"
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
    summary: 'Cartel sobre Bleach a partir del trabajo del estudio japonés Stereotype.',
    description: [
      'El encargo era elegir un referente profesional. Elegí el estudio japonés Stereotype, que ha trabajado en la última parte de Bleach, y traduje su lenguaje a un cartel con un estilo más mío.',
      'La composición se parte en dos campos, azul y naranja, con Ichigo a gran escala dibujado a línea. Una retícula con cruces recorre todo el cartel y ordena viñetas, títulos y bloques de texto en japonés.',
      'Masas en Illustrator, montaje en InDesign y texturas de impresión en Photoshop. Después, el cartel se fotografió con luz y proyecciones encima para verlo fuera de la pantalla.',
    ],
    quote: 'Death & Strawberry',
    en: {
      "type": "Poster",
      "summary": "A Bleach poster based on the work of the Japanese studio Stereotype.",
      "description": [
        "The brief was to choose a professional reference. I chose the Japanese studio Stereotype, who worked on the final arc of Bleach, and translated their language into a poster in a style closer to my own.",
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
    ca: {
      "type": "Cartell",
      "summary": "Cartell sobre Bleach a partir de la feina de l'estudi japonès Stereotype.",
      "description": [
        "L'encàrrec era triar un referent professional. Vaig escollir l'estudi japonès Stereotype, que ha treballat en l'última part de Bleach, i vaig traduir el seu llenguatge a un cartell amb un estil més meu.",
        "La composició es parteix en dos camps, blau i taronja, amb l'Ichigo a gran escala dibuixat a línia. Una retícula amb creus recorre tot el cartell i ordena vinyetes, títols i blocs de text en japonès.",
        "Masses a Illustrator, muntatge a InDesign i textures d'impressió a Photoshop. Després, el cartell es va fotografiar amb llum i projeccions al damunt per veure'l fora de la pantalla."
      ],
      "alts": [
        "El cartell sencer",
        "Penjat a la paret, travessat per la llum de la tarda",
        "Davant d'una projecció de l'Ichigo Kurosaki a línia",
        "Banyat en llum taronja, sobre esbossos projectats"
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
    summary: 'Fanzine sobre la deshumanización que provoca la imagen de la máquina.',
    description: [
      'Vemos un ataque con dron y no le damos importancia: detrás de esa explosión puede haber personas muriendo. Si las viéramos en primer plano, con nuestros propios ojos, sí se la daríamos. El fanzine trata esa distancia.',
      'La cubierta es de papel vegetal impreso en rojo, con un aviso al lector. Debajo, la imagen pixelada de una explosión queda velada por el papel.',
      'Encuadernado a mano con hilo rojo. Unas cruces rojas marcan puntos sobre la imagen, como en un visor.',
    ],
    quote: '«Do not look away»',
    en: {
      "type": "Fanzine",
      "summary": "Fanzine about the dehumanisation caused by the machine's image.",
      "description": [
        "We watch a drone strike and give it little weight: behind that explosion there may be people dying. If we saw them up close, with our own eyes, we would. The fanzine is about that distance.",
        "The cover is tracing paper printed in red, with a warning to the reader. Underneath, the pixelated image of an explosion is veiled by the paper.",
        "Hand-bound with red thread. Red crosses mark points on the image, like a viewfinder."
      ],
      "alts": [
        "Tracing paper cover with red text, on rubble",
        "Inside: aerial image of an explosion under tracing paper, sewn with red thread"
      ]
    },
    ca: {
      "type": "Fanzine",
      "summary": "Fanzine sobre la deshumanització que provoca la imatge de la màquina.",
      "description": [
        "Veiem un atac amb dron i no hi donem importància: darrere d'aquella explosió hi pot haver persones morint. Si les veiéssim en primer pla, amb els nostres propis ulls, sí que n'hi donaríem. El fanzine tracta aquesta distància.",
        "La coberta és de paper vegetal imprès en vermell, amb un avís al lector. A sota, la imatge pixelada d'una explosió queda velada pel paper.",
        "Enquadernat a mà amb fil vermell. Unes creus vermelles marquen punts sobre la imatge, com en un visor."
      ],
      "alts": [
        "Coberta de paper vegetal amb text vermell, sobre runa",
        "Interior: imatge aèria d'una explosió sota paper vegetal, cosida amb fil vermell"
      ]
    },
    images: [
      { src: witnessCover, alt: 'Cubierta de papel vegetal con texto rojo, sobre escombros' },
      { src: witnessInside, alt: 'Interior: imagen aérea de una explosión bajo papel vegetal, cosida con hilo rojo' },
    ],
  },

  {
    slug: 'men',
    title: 'MEN 麺',
    type: 'Revista',
    year: 2025,
    summary: 'Revista inventada sobre el ramen: cabecera, portada y páginas interiores.',
    description: [
      'El encargo era crear desde cero una revista sobre comida. MEN se centra en el ramen, y de ahí el nombre: la palabra japonesa para los fideos.',
      'Las páginas hablan de cultura, lugares y gente alrededor del plato, con un lenguaje editorial que prioriza el ritmo visual: fotos en blanco y negro, titulares en azul y cortes de retícula que no siguen una regla fija.',
    ],
    en: {
      "type": "Magazine",
      "summary": "An invented magazine about ramen: masthead, cover and inside pages.",
      "description": [
        "The brief was to create a food magazine from scratch. MEN is about ramen, hence the name: the Japanese word for the noodles.",
        "The pages cover the culture, places and people around the dish, in an editorial language driven by visual rhythm: black-and-white photos, blue headlines and grid breaks that follow no fixed rule."
      ],
      "alts": [
        "Cover",
        "Inside spread",
        "Cover and inside pages"
      ]
    },
    ca: {
      "type": "Revista",
      "summary": "Revista inventada sobre el ramen: capçalera, portada i pàgines interiors.",
      "description": [
        "L'encàrrec era crear des de zero una revista sobre menjar. MEN se centra en el ramen, i d'aquí el nom: la paraula japonesa per als fideus.",
        "Les pàgines parlen de cultura, llocs i gent al voltant del plat, amb un llenguatge editorial que prioritza el ritme visual: fotos en blanc i negre, titulars en blau i talls de retícula que no segueixen una regla fixa."
      ],
      "alts": [
        "Portada",
        "Doble pàgina interior",
        "Portada i interiors"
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
    year: 2025,
    summary: 'Catálogo tipográfico de Darka, una letra gótica.',
    description: [
      'El encargo era un catálogo tipográfico de la letra que cada uno eligiera. Escogí Darka, una gótica, y dejé que su carácter marcara todo el catálogo.',
      'Papel crema, rojo y negro, ornamentos y capitulares: la composición toma el tono de los libros manuscritos para enseñar la letra en su propio contexto, del alfabeto completo a textos en uso.',
    ],
    en: {
      "type": "Type specimen",
      "summary": "Type specimen for Darka, a blackletter typeface.",
      "description": [
        "The brief was a specimen for a typeface of our choice. I chose Darka, a blackletter, and let its character shape the whole specimen.",
        "Cream paper, red and black, ornaments and initials: the layout borrows the tone of manuscript books to show the typeface in its own context, from the full alphabet to text in use."
      ],
      "alts": [
        "Specimen cover",
        "Alphabet spread",
        "Typeface in use"
      ]
    },
    ca: {
      "type": "Catàleg tipogràfic",
      "summary": "Catàleg tipogràfic de Darka, una lletra gòtica.",
      "description": [
        "L'encàrrec era un catàleg tipogràfic de la lletra que cadascú triés. Vaig escollir Darka, una gòtica, i vaig deixar que el seu caràcter marqués tot el catàleg.",
        "Paper crema, vermell i negre, ornaments i caplletres: la composició pren el to dels llibres manuscrits per ensenyar la lletra en el seu propi context, de l'alfabet complet a textos en ús."
      ],
      "alts": [
        "Coberta del catàleg",
        "Plec de l'alfabet",
        "La lletra en ús"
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
    summary: 'Propuesta de rebranding para el Mercat de les Flors, teatro de danza de Barcelona. Proyecto en grupo.',
    description: [
      'Trabajo en grupo para replantear la identidad del teatro: un sistema de carteles con tipografía grande, el nombre del espectáculo como titular y una imagen distinta para cada pieza.',
      'Las imágenes salen de escaneos de flores reales, editadas después para alterar su color. Cada cartel tiene su propia gama, pero todos comparten retícula y marca.',
    ],
    en: {
      "type": "Brand identity",
      "summary": "Rebranding proposal for the Mercat de les Flors, a dance theatre in Barcelona. Group project.",
      "description": [
        "A group project to rethink the theatre's identity: a poster system with large type, the show's name as the headline and a different image for each piece.",
        "The images come from scans of real flowers, edited afterwards to shift their colour. Each poster has its own palette, but all share the same grid and mark."
      ],
      "alts": [
        "Poster on the wall",
        "Tickets",
        "Poster series",
        "Posters in the street"
      ]
    },
    ca: {
      "type": "Identitat de marca",
      "summary": "Proposta de rebranding per al Mercat de les Flors, teatre de dansa de Barcelona. Projecte en grup.",
      "description": [
        "Treball en grup per replantejar la identitat del teatre: un sistema de cartells amb tipografia gran, el nom de l'espectacle com a titular i una imatge diferent per a cada peça.",
        "Les imatges surten d'escanejos de flors reals, editades després per alterar-ne el color. Cada cartell té la seva gamma, però tots comparteixen retícula i marca."
      ],
      "alts": [
        "Cartell a la paret",
        "Entrades",
        "Sèrie de cartells",
        "Cartells al carrer"
      ]
    },
    images: [
      { src: mercat1, alt: 'Cartel en la pared' },
      { src: mercat2, alt: 'Entradas' },
      { src: mercat3, alt: 'Serie de carteles' },
      { src: mercat4, alt: 'Carteles en la calle' },
    ],
  },
  {
    slug: 'reinamora',
    title: 'Reinamora',
    type: 'Etiqueta de vino',
    year: 2025,
    format: 'Risografía y polvo de embossing',
    summary: 'Etiqueta para un vino imaginario de la D.O. Priorat, inspirada en la leyenda de la Reina Mora.',
    description: [
      'El encargo era la etiqueta de un supuesto vino del Priorat. El nombre viene de la leyenda de la Reina Mora, que saltó a caballo desde el castillo de Siurana.',
      'La etiqueta lleva un grabado del castillo, y el nombre está impreso en risografía y cubierto con polvo de embossing que, al calentarse, queda brillante y en relieve.',
    ],
    quote: '«Saltó a caballo desde el castillo de Siurana»',
    en: {
      "type": "Wine label",
      "format": "Risograph and embossing powder",
      "summary": "Label for an imaginary D.O. Priorat wine, inspired by the legend of the Moorish Queen.",
      "description": [
        "The brief was a label for a supposed Priorat wine. The name comes from the legend of the Reina Mora, the Moorish Queen who leapt on horseback from Siurana castle.",
        "The label carries an engraving of the castle, and the name is risograph-printed and covered with embossing powder that, once heated, turns glossy and raised."
      ],
      "quote": "“She leapt on horseback from Siurana castle”",
      "alts": [
        "Bottle with the label",
        "Label detail",
        "Back label"
      ]
    },
    ca: {
      "type": "Etiqueta de vi",
      "format": "Risografia i pols d'embossing",
      "summary": "Etiqueta per a un vi imaginari de la D.O. Priorat, inspirada en la llegenda de la Reina Mora.",
      "description": [
        "L'encàrrec era l'etiqueta d'un suposat vi del Priorat. El nom ve de la llegenda de la Reina Mora, que va saltar a cavall des del castell de Siurana.",
        "L'etiqueta porta un gravat del castell, i el nom està imprès en risografia i cobert amb pols d'embossing que, en escalfar-se, queda brillant i en relleu."
      ],
      "quote": "«Va saltar a cavall des del castell de Siurana»",
      "alts": [
        "Ampolla amb l'etiqueta",
        "Detall de l'etiqueta",
        "Contraetiqueta"
      ]
    },
    images: [
      { src: reinamora1, alt: 'Botella con la etiqueta' },
      { src: reinamora2, alt: 'Detalle de la etiqueta' },
      { src: reinamora3, alt: 'Contraetiqueta' },
    ],
  },
];
