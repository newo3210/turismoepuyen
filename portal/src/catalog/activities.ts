import type { Activity, GeoPoint } from "../contracts/suggestions";

// Reference points - public places on the map used to measure distance.
const PUERTO_BONITO: GeoPoint = { lat: -42.2176502, lng: -71.4374216 };
const LAS_MERCEDES: GeoPoint = { lat: -42.1649701, lng: -71.3627967 };
const PUERTO_BONITO_SOURCE = "OpenStreetMap node 3635702874 (Puerto Bonito viewpoint)";
const LAS_MERCEDES_SOURCE = "OpenStreetMap node 13199893424";

// Published activities - home catalog entries plus facts taken from their published pages.
export const ACTIVITIES: Activity[] = [
  {
    id: "senderismo",
    title: "Senderismo",
    excerpt: "Parque Municipal con miradores, área de recreación y senderos turísticos entre bosques y aguas puras.",
    photo: "/wp-content/uploads/2024/04/conocenos.webp",
    href: "/senderismo/",
    category: "Naturaleza",
    detail: "Puerto Bonito",
    points: [PUERTO_BONITO],
    source: PUERTO_BONITO_SOURCE,
  },
  {
    id: "pesca",
    title: "Pesca",
    excerpt: "Con guías habilitados podés experimentar la pesca de Epuyén.",
    photo: "/actividades/pesca2.jpeg",
    href: "/actividades/",
    category: "Aventura",
    detail: "Con guías habilitados",
    points: [PUERTO_BONITO, LAS_MERCEDES],
    source: `${PUERTO_BONITO_SOURCE}; ${LAS_MERCEDES_SOURCE}`,
  },
  {
    id: "laguna-las-mercedes",
    title: "Laguna Las Mercedes",
    excerpt: "En la reserva El Coihue, a 12 km del casco urbano por ruta 70 hacia El Maitén, con acceso de ripio.",
    photo: "/wp-content/uploads/elementor/thumbs/maxresdefault-qnhm3tcdh6dzr09cuf8fc6uqx0doo52ta3vl6ladyk.jpg",
    href: "/laguna-las-mercedes/",
    category: "Naturaleza",
    detail: "Reserva El Coihue",
    points: [LAS_MERCEDES],
    source: LAS_MERCEDES_SOURCE,
  },
  {
    id: "centro-cultural-antuquillen",
    title: "Centro Cultural Antú Quillén",
    excerpt: "Más de 20 años de arte y cultura en Puerto Bonito, en un entorno natural único.",
    photo: "/wp-content/uploads/2024/05/CoeRNgpHTNRzmvo-800x450-noPad-1.jpg",
    href: "/centro-cultural-antuquillen/",
    category: "Cultura",
    detail: "Puerto Bonito",
    points: [{ lat: -42.218176, lng: -71.439989 }],
    source: "Directory pin for antu-quillen",
    sameAsSlug: "antu-quillen",
  },
  {
    id: "stupa-de-samantabhadra",
    title: "Stupa de Samantabhadra",
    excerpt: "Monumento budista de 12 metros, abierto de día todo el año, con banderas de oración y ruedas.",
    photo: "/media/stupa/stupa.jpg",
    href: "/stupa-de-samantabhadra/",
    category: "Cultura",
    detail: "Entrada gratuita",
    points: [{ lat: -42.2256456, lng: -71.3408329 }],
    source: "OpenStreetMap node 5919403275",
  },
  {
    id: "molino-harinero",
    title: "Molino Harinero",
    excerpt: "A orillas del río Minas: molienda artesanal desde 1914, con harinas de la zona y visita al público.",
    photo: "/wp-content/uploads/2024/05/molino.jpg",
    href: "/actividades/",
    category: "Historia",
    detail: "Río Minas",
    points: [{ lat: -42.2069384, lng: -71.3893383 }],
    source: "OpenStreetMap node 9789261393",
  },
  {
    id: "piedra-pintada",
    title: "Piedra Pintada",
    excerpt: "Registro histórico de cientos de años que marca el asombro de comunidades ancestrales por los arcoíris de Epuyén.",
    photo: "/actividades/piedrapintada2.jpg",
    href: "/senderismo/#piedrapintada",
    category: "Historia",
    detail: "Puerto Bonito",
    duration: "1 h aprox.",
    points: [PUERTO_BONITO],
    source: `${PUERTO_BONITO_SOURCE}, near the trailhead`,
  },
];
