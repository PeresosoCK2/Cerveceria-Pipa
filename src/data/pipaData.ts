export type MenuCategory = 'cocina' | 'picar' | 'birras' | 'tragos';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  categoryLabel: string;
  price: number;
  description: string;
  pairing: string;
  meta: string;
  image?: string;
  accentTint: string;
}

export interface TapBeer {
  tapNumber: string;
  name: string;
  style: string;
  abv: string;
  ibu: number;
  notes: string;
  halfPint: number;
  pint: number;
  growler: number;
  srmColor: string;
}

export interface ComboItem {
  id: string;
  name: string;
  schedule: string;
  details: string;
  price: number;
  regularPrice?: number;
}

export interface BreweryEvent {
  id: string;
  title: string;
  dayLabel: string;
  timeLabel: string;
  format: string;
  description: string;
  highlights: string[];
}

export const IMAGES = {
  ipaPint: '/src/assets/images/beer_ipa_pint_1797104122818.jpg',
  smashBurger: '/src/assets/images/burger_smash_pipa_1797104124044.jpg',
  tablaPicada: '/src/assets/images/picada_tabla_craft_1797104124500.jpg',
  eventosPatio: '/src/assets/images/eventos_live_patio_1797104124668.jpg',
};

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'smash-pipa',
    name: 'Doble Smash Pipa',
    category: 'cocina',
    categoryLabel: 'Cocina & Burgers',
    price: 12800,
    description:
      'Doble medallón smash de carne vacuna, cheddar fundido, panceta ahumada, cebolla caramelizada y salsa de la casa en pan brioche tostado con papas rústicas.',
    pairing: 'Session IPA o APA Cítrica',
    meta: 'Con papas rústicas · Pan brioche',
    image: IMAGES.smashBurger,
    accentTint: '#D97706',
  },
  {
    id: 'tabla-campo',
    name: 'Tabla Pipa para Compartir',
    category: 'picar',
    categoryLabel: 'Para Picar',
    price: 21500,
    description:
      'Tenders de pollo crocantes, papas bravas, salame artesanal de la zona, quesos seleccionados, aceitunas marinadas, pan de masa madre y dips caseros.',
    pairing: '2 Pintas de Irish Red o Golden',
    meta: 'Rinde 2 a 3 personas · Dips caseros',
    image: IMAGES.tablaPicada,
    accentTint: '#B45309',
  },
  {
    id: 'hazy-ipa-casa',
    name: 'Pipa Hazy IPA',
    category: 'birras',
    categoryLabel: 'Birras de la Casa',
    price: 5800,
    description:
      'Cerveza turbia de perfil tropical con doble dry hopping de lúpulos cítricos y fruta de carozo. Amargor amable y espuma cremosa.',
    pairing: 'Doble Smash Pipa o Tenders',
    meta: '6.2% ABV · 45 IBU · Pinta 500ml',
    image: IMAGES.ipaPint,
    accentTint: '#F59E0B',
  },
  {
    id: 'burger-rojas-crispy',
    name: 'Crispy Chicken & Aioli',
    category: 'cocina',
    categoryLabel: 'Cocina & Burgers',
    price: 11400,
    description:
      'Pechuga marinada en cerveza Golden, rebozado crocante, coleslaw fresco, pepinillos encurtidos y aioli de ajo asado en pan de papa.',
    pairing: 'Golden Pampeana o Honey',
    meta: 'Con papas bastón · Pan de papa',
    accentTint: '#CA8A04',
  },
  {
    id: 'papas-pipa',
    name: 'Papas Pipa con Cheddar y Panceta',
    category: 'picar',
    categoryLabel: 'Para Picar',
    price: 9200,
    description:
      'Papas doradas de doble cocción con crema de cheddar tibio, panceta crocante picada y verdeo fresco.',
    pairing: 'APA Cítrica o Dry Stout',
    meta: 'Porción abundante · Para compartir',
    accentTint: '#D97706',
  },
  {
    id: 'gin-tonic-patio',
    name: 'Gin Tonic Botánico de la Casa',
    category: 'tragos',
    categoryLabel: 'Tragos & Sin Alcohol',
    price: 7500,
    description:
      'Gin artesanal macerado con piel de pomelo rosado, enebro, pimienta rosa y agua tónica premium en copón con mucho hielo.',
    pairing: 'Ideal para arrancar en el patio',
    meta: 'Copa 450ml · Cítricos frescos',
    accentTint: '#EA580C',
  },
];

export const TAP_PRICES: TapBeer[] = [
  {
    tapNumber: '01',
    name: 'Golden Pampeana',
    style: 'Golden Ale',
    abv: '4.8%',
    ibu: 18,
    notes: 'Ligera, maltosa y súper refrescante con final limpio.',
    halfPint: 3600,
    pint: 5200,
    growler: 16500,
    srmColor: '#FBBF24',
  },
  {
    tapNumber: '02',
    name: 'Honey de Rojas',
    style: 'Honey Beer',
    abv: '5.4%',
    ibu: 15,
    notes: 'Miel pura de productores locales, suave dulzor y cuerpo sedoso.',
    halfPint: 3800,
    pint: 5500,
    growler: 17500,
    srmColor: '#F59E0B',
  },
  {
    tapNumber: '03',
    name: 'Irish Red Ale',
    style: 'Scottish / Red',
    abv: '5.2%',
    ibu: 22,
    notes: 'Notas a caramelo tostado, bizcocho y bajo amargor.',
    halfPint: 3800,
    pint: 5500,
    growler: 17500,
    srmColor: '#B91C1C',
  },
  {
    tapNumber: '04',
    name: 'APA Cítrica',
    style: 'American Pale Ale',
    abv: '5.5%',
    ibu: 35,
    notes: 'Aroma intenso a cáscara de naranja, pomelo y resina suave.',
    halfPint: 4000,
    pint: 5800,
    growler: 18500,
    srmColor: '#D97706',
  },
  {
    tapNumber: '05',
    name: 'Pipa Hazy IPA',
    style: 'New England IPA',
    abv: '6.2%',
    ibu: 45,
    notes: 'Jugo tropical de maracuyá y mango con textura aterciopelada.',
    halfPint: 4200,
    pint: 6100,
    growler: 19500,
    srmColor: '#F59E0B',
  },
  {
    tapNumber: '06',
    name: 'Dry Stout Nocturna',
    style: 'Irish Dry Stout',
    abv: '4.9%',
    ibu: 32,
    notes: 'Oscura y cremosa, notas a café expreso y chocolate amargo.',
    halfPint: 3900,
    pint: 5600,
    growler: 18000,
    srmColor: '#292524',
  },
];

export const HAPPY_HOUR_COMBOS: ComboItem[] = [
  {
    id: 'hh-pintas',
    name: 'Happy Hour 2x1 en Canillas Clásicas',
    schedule: 'Jueves y Viernes · 19:00 a 21:30 hs',
    details: 'Golden Pampeana, Honey de Rojas e Irish Red Ale en pinta de 500ml.',
    price: 5500,
    regularPrice: 11000,
  },
  {
    id: 'combo-burger-pinta',
    name: 'Combo Pipa: Doble Smash + Pinta a Elección',
    schedule: 'Todos los días de apertura',
    details: 'Nuestra burger insignia con papas rústicas y cualquier canilla de la pizarra.',
    price: 16900,
    regularPrice: 18900,
  },
  {
    id: 'combo-amigos',
    name: 'Mesa de Amigos: Tabla Pipa + 4 Pintas',
    schedule: 'Ideal para grupos de 3 a 4 personas',
    details: 'Tabla completa para compartir más cuatro pintas tiradas a elección.',
    price: 39500,
    regularPrice: 44700,
  },
  {
    id: 'recarga-growler',
    name: 'Recarga de Growler 1.9L para Llevar',
    schedule: 'Jueves a Domingos · En barra',
    details: 'Traé tu botellón limpio y llevalo lleno de cerveza artesanal fresca a presión.',
    price: 16500,
  },
];

export const EVENTS_LIST: BreweryEvent[] = [
  {
    id: 'acusticos-patio',
    title: 'Viernes Acústicos en el Patio',
    dayLabel: 'Todos los Viernes',
    timeLabel: '21:30 hs',
    format: 'Música en vivo · Entrada libre',
    description:
      'Bandas y solistas locales tocan en el escenario del patio bajo las guirnaldas de luces mientras salen las primeras pintas de la noche.',
    highlights: ['Sin derecho de espectáculo', 'Mesas al aire libre y sector cubierto', 'Carta completa toda la noche'],
  },
  {
    id: 'after-vinilos',
    title: 'Jueves de After & Vinilos',
    dayLabel: 'Todos los Jueves',
    timeLabel: '19:00 a 22:00 hs',
    format: 'Happy Hour 2x1 · DJ Set en vinilo',
    description:
      'Cortamos la semana en Rojas con 2x1 en canillas seleccionadas, tapas rápidas y música en vivo en formato set relajado.',
    highlights: ['2x1 en Golden, Honey e Irish Red', 'Promos en tablas y papas', 'Reserva de mesa recomendada'],
  },
  {
    id: 'privados-cumples',
    title: 'Cumpleaños, Despedidas y Eventos Privados',
    dayLabel: 'A coordinar',
    timeLabel: 'Grupos de 10 a 60 personas',
    format: 'Menú cerrado · Barriles propios',
    description:
      'Armamos tu festejo a medida con sector reservado en el patio o salón, menú finger food, brindis con pinta de regalo y choperas.',
    highlights: ['Sector exclusivo sin cargo extra', 'Opciones vegetarianas y sin TACC', 'Alquiler de chopera para eventos externos'],
  },
];

export function formatARS(amount: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(amount);
}
