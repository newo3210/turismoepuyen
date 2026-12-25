// Catalog item - stable id, Spanish label, icon key, and group heading.
export type CatalogItem = {
  id: string;
  label: string;
  iconKey: string;
  group: string;
  kind: "amenity" | "offering" | "rule" | "highlight" | "language";
  rubros: Array<"stay" | "food" | "service" | "guide">;
};

// Photo caps - design.md limits for hero, sectors, banners, and avatar.
export const PHOTO_LIMITS = {
  hero: 5,
  sectors: 8,
  photosPerSector: 6,
  banners: 3,
  avatar: 1,
} as const;

// Stay property types - first filter level together with place type.
export const PROPERTY_TYPES = [
  { id: "house", label: "Casa" },
  { id: "cabin", label: "Cabaña" },
  { id: "apartment", label: "Departamento" },
  { id: "apartment_hotel", label: "Apart hotel" },
  { id: "hostel", label: "Hostel" },
  { id: "camping", label: "Camping / Glamping" },
] as const;

// Stay place types - entire home or private room.
export const PLACE_TYPES = [
  { id: "entire", label: "Alojamiento entero" },
  { id: "private_room", label: "Habitación privada" },
] as const;

// Bed inventory types - stay capacity editor.
export const BED_TYPES = [
  { id: "double", label: "matrimonial" },
  { id: "single", label: "individual" },
  { id: "sofa", label: "sofá cama" },
] as const;

// Suggested photo spaces - optional uploads; empty spaces stay hidden.
export const SUGGESTED_PHOTO_SPACES = [
  { id: "living", label: "Living / Estar" },
  { id: "kitchen", label: "Cocina / Comedor" },
  { id: "bedroom", label: "Dormitorio" },
  { id: "bathroom", label: "Baño" },
  { id: "outdoors", label: "Exteriores / Vistas" },
  { id: "common", label: "Zonas comunes / Extras" },
] as const;

const ALL_RUBROS: CatalogItem["rubros"] = ["stay", "food", "service", "guide"];
const STAY_ONLY: CatalogItem["rubros"] = ["stay"];

// Stay amenity groups - icon picker source for listing and search.
export const STAY_AMENITY_GROUPS = [
  {
    id: "essentials",
    label: "Esenciales / Conectividad",
    items: [
      item("wifi", "Wifi", "wifi", "Esenciales / Conectividad", "amenity", ALL_RUBROS),
      item("wifi_workspace", "Wifi con espacio de teletrabajo", "wifi-desk", "Esenciales / Conectividad", "amenity", STAY_ONLY),
      item("heating_balanced", "Calefacción tiro balanceado", "heater", "Esenciales / Conectividad", "amenity", STAY_ONLY),
      item("heating_wood", "Calefacción a leña", "fire", "Esenciales / Conectividad", "amenity", STAY_ONLY),
      item("heating_floor", "Losa radiante", "floor-heat", "Esenciales / Conectividad", "amenity", STAY_ONLY),
      item("ac", "Aire acondicionado", "ac", "Esenciales / Conectividad", "amenity", STAY_ONLY),
      item("tv", "TV", "tv", "Esenciales / Conectividad", "amenity", STAY_ONLY),
      item("smart_tv", "Smart TV", "smart-tv", "Esenciales / Conectividad", "amenity", STAY_ONLY),
      item("linens", "Ropa blanca y toallas", "linens", "Esenciales / Conectividad", "amenity", STAY_ONLY),
    ],
  },
  {
    id: "kitchen",
    label: "Cocina y comedor",
    items: [
      item("full_kitchen", "Cocina completa", "kitchen", "Cocina y comedor", "amenity", STAY_ONLY),
      item("microwave", "Microondas", "microwave", "Cocina y comedor", "amenity", STAY_ONLY),
      item("kettle", "Pava eléctrica", "kettle", "Cocina y comedor", "amenity", STAY_ONLY),
      item("fridge", "Heladera/Frigobar", "fridge", "Cocina y comedor", "amenity", STAY_ONLY),
      item("dishes", "Vajilla", "dishes", "Cocina y comedor", "amenity", STAY_ONLY),
      item("grill", "Parrilla / Chulengo / Quincho", "grill", "Cocina y comedor", "amenity", STAY_ONLY),
    ],
  },
  {
    id: "outdoors",
    label: "Exterior y recreación",
    items: [
      item("parking", "Estacionamiento gratuito en el predio", "parking", "Exterior y recreación", "amenity", ALL_RUBROS),
      item("pool", "Pileta", "pool", "Exterior y recreación", "amenity", STAY_ONLY),
      item("jacuzzi", "Jacuzzi / Hidromasaje", "jacuzzi", "Exterior y recreación", "amenity", STAY_ONLY),
      item("garden", "Jardín o patio privado", "garden", "Exterior y recreación", "amenity", STAY_ONLY),
      item("firepit", "Fogón", "firepit", "Exterior y recreación", "amenity", STAY_ONLY),
    ],
  },
  {
    id: "access",
    label: "Accesibilidad",
    items: [
      item("step_free", "Entrada sin escalones", "step-free", "Accesibilidad", "amenity", ALL_RUBROS),
      item("wide_doors", "Puertas anchas (más de 81 cm)", "wide-doors", "Accesibilidad", "amenity", ALL_RUBROS),
      item("accessible_parking", "Estacionamiento accesible", "accessible-parking", "Accesibilidad", "amenity", ALL_RUBROS),
      item("bath_bars", "Barras de seguridad en el baño", "bath-bars", "Accesibilidad", "amenity", ALL_RUBROS),
    ],
  },
  {
    id: "safety",
    label: "Seguridad",
    items: [
      item("co_detector", "Detector de monóxido de carbono", "co", "Seguridad", "amenity", STAY_ONLY),
      item("smoke_detector", "Detector de humo", "smoke", "Seguridad", "amenity", STAY_ONLY),
      item("extinguisher", "Matafuegos", "extinguisher", "Seguridad", "amenity", STAY_ONLY),
      item("first_aid", "Botiquín", "first-aid", "Seguridad", "amenity", STAY_ONLY),
    ],
  },
] as const;

// Offerings group - extra services a provider can toggle.
export const OFFERING_GROUP = {
  id: "offerings",
  label: "Servicios extra / prestaciones",
  items: [
    item("breakfast", "Desayuno incluido", "breakfast", "Servicios extra / prestaciones", "offering", ALL_RUBROS),
    item("cleaning", "Limpieza", "cleaning", "Servicios extra / prestaciones", "offering", ALL_RUBROS),
    item("transfer", "Transfer", "transfer", "Servicios extra / prestaciones", "offering", ALL_RUBROS),
    item("bikes_kayaks", "Préstamo de bicicletas o kayaks", "bike", "Servicios extra / prestaciones", "offering", ALL_RUBROS),
  ],
} as const;

// Stay rules - boolean flags shown on stay listings and filters.
export const STAY_RULES = [
  item("pets", "Acepta mascotas", "pets", "Reglas", "rule", STAY_ONLY),
  item("family_ok", "Apto niños/familias", "family", "Reglas", "rule", STAY_ONLY),
  item("free_cancellation", "Cancelación gratuita", "cancel", "Reglas", "rule", STAY_ONLY),
  item("self_checkin", "Check-in autónomo (caja de seguridad / cerradura inteligente)", "key", "Reglas", "rule", STAY_ONLY),
] as const;

// Location highlights - optional stay tags.
export const LOCATION_HIGHLIGHTS = [
  item("waterfront", "Frente al lago/río", "water", "Ubicación", "highlight", STAY_ONLY),
  item("great_views", "Vistas increíbles", "views", "Ubicación", "highlight", STAY_ONLY),
  item("forest", "En el bosque/montaña", "forest", "Ubicación", "highlight", STAY_ONLY),
  item("central", "Céntrico", "central", "Ubicación", "highlight", STAY_ONLY),
] as const;

// Host languages - stay and non-stay listings.
export const HOST_LANGUAGES = [
  item("lang_es", "Español", "lang", "Idiomas", "language", ALL_RUBROS),
  item("lang_en", "Inglés", "lang", "Idiomas", "language", ALL_RUBROS),
  item("lang_pt", "Portugués", "lang", "Idiomas", "language", ALL_RUBROS),
] as const;

const STAY_ONLY_FIELDS = new Set([
  "propertyType",
  "placeType",
  "bedroomCount",
  "bathroomCount",
  "beds",
  "pets",
  "familyOk",
  "freeCancellation",
  "selfCheckin",
  "maxGuests",
]);

// Catalog item helper - keeps labels, icon keys, and rubro scope together.
function item(
  id: string,
  label: string,
  iconKey: string,
  group: string,
  kind: CatalogItem["kind"],
  rubros: CatalogItem["rubros"],
): CatalogItem {
  return { id, label, iconKey, group, kind, rubros };
}

// Flattened catalog - every first-party tag in this repository.
export function allCatalogItems(): CatalogItem[] {
  return [
    ...STAY_AMENITY_GROUPS.flatMap((group) => [...group.items]),
    ...OFFERING_GROUP.items,
    ...STAY_RULES,
    ...LOCATION_HIGHLIGHTS,
    ...HOST_LANGUAGES,
  ];
}

// Lookup by id - used by save validation and public grouping.
export function findCatalogItem(id: string): CatalogItem | null {
  return allCatalogItems().find((row) => row.id === id) ?? null;
}

// Rubro catalog - stay gets the full set; other rubros get the reduced subset.
export function catalogForRubro(rubro: string): CatalogItem[] {
  const key = rubro as CatalogItem["rubros"][number];
  return allCatalogItems().filter((row) => row.rubros.includes(key));
}

// Stay-only field check - editor hides these for food, service, and guide.
export function isStayOnlyField(field: string): boolean {
  return STAY_ONLY_FIELDS.has(field);
}

// Group selected ids - public listing and search read grouped Spanish labels.
export function groupSelectedItems(ids: string[]): Array<{ group: string; items: CatalogItem[] }> {
  const selected = ids
    .map((id) => findCatalogItem(id))
    .filter((row): row is CatalogItem => Boolean(row));
  const groups = new Map<string, CatalogItem[]>();
  for (const row of selected) {
    const bucket = groups.get(row.group) ?? [];
    bucket.push(row);
    groups.set(row.group, bucket);
  }
  return Array.from(groups.entries()).map(([group, items]) => ({ group, items }));
}

// Amenity vs offering split - listing shows two distinct grouped sections.
export function splitAmenitiesAndOfferings(amenityIds: string[], offeringIds: string[]) {
  return {
    amenityGroups: groupSelectedItems(amenityIds),
    offeringGroups: groupSelectedItems(offeringIds),
  };
}
