export const BRAND_NAME = 'Renta tu tienda'

/** Fotografía local — negocios locales: taquería, belleza, calzado */
export const landingPhotos = {
  hero: '/landing/hero.webp',
  heroAccent: '/landing/hero-accent.webp',
  counter: '/landing/counter.webp',
  artisan: '/landing/artisan.webp',
  boutique: '/landing/boutique.webp',
  mobile: '/landing/mobile.webp',
  team: '/landing/team.webp',
  cta: '/landing/cta.webp',
} as const

export const hero = {
  eyebrow: 'Tu negocio, en línea y en tu WhatsApp',
  title: 'Utiliza tu WhatsApp\ncomo punto de venta',
  subtitle:
    'Ten una tienda en línea con tu marca, donde tus clientes ven tus productos y servicios y te ordenan fácilmente a tu número de teléfono.',
  cta: 'Crear mi tienda',
  ctaSecondary: 'Ver planes',
  accentCaption: 'Para taquerías, tienditas, boutiques y más',
}

export const stats = [
  { value: '5 min', label: 'y tu tienda ya está en línea' },
  { value: '1', label: 'link para compartir en WhatsApp y redes' },
  { value: '24/7', label: 'tus clientes pueden ver y pedir cuando quieran' },
]

export const editorialSection = {
  eyebrow: 'Hecho para tu negocio',
  title: 'Vende más,\nsin complicarte la vida',
  intro:
    'Si ya vendes por WhatsApp, este es el siguiente paso: una vitrina bonita donde tus clientes eligen, piden y te escriben directo a tu celular.',
}

export const editorialStories = [
  {
    id: 'counter',
    kicker: 'Taquería y fondas',
    title: 'Tu menú en línea, pedidos más fáciles',
    body: 'Muestra tus platillos, combos y precios con fotos que antojan. Tus clientes arman su pedido y te llega por WhatsApp, listo para preparar y entregar.',
    photo: landingPhotos.counter,
    photoAlt: 'Interior de taquería o restaurante local',
    align: 'left' as const,
  },
  {
    id: 'artisan',
    kicker: 'Belleza y cosmética',
    title: 'Tu catálogo de belleza, siempre a la mano',
    body: 'Comparte tonos, kits y promos con fotos claras. Tus clientas ven todo, eligen lo que les gusta y te mandan el pedido por WhatsApp en segundos.',
    photo: landingPhotos.artisan,
    photoAlt: 'Anaqueles de productos de maquillaje en tienda local',
    align: 'right' as const,
  },
  {
    id: 'boutique',
    kicker: 'Calzado y moda',
    title: 'Tu zapatería o boutique, abierta en internet',
    body: 'Modelos, tallas y ofertas en un solo link. Tus clientes exploran tu catálogo, te preguntan por WhatsApp y tú cierras la venta como siempre.',
    photo: landingPhotos.boutique,
    photoAlt: 'Interior de zapatería con calzado en exhibición',
    align: 'left' as const,
  },
]

export const pillars = [
  'Los pedidos llegan directo a tu WhatsApp',
  'Tú decides precios, pagos y entregas',
  'Maneja todo desde tu celular',
]

export const howItWorksSection = {
  eyebrow: 'Así de fácil',
  title: 'Tu tienda lista\nen tres pasos',
}

export const steps = [
  {
    step: '01',
    title: 'Crea tu tienda',
    text: 'Ponle nombre, logo y el link que vas a compartir con tus clientes en WhatsApp, redes o volantes.',
    photo: landingPhotos.team,
  },
  {
    step: '02',
    title: 'Sube lo que vendes',
    text: 'Agrega fotos, precios y productos desde tu celular. Cambia lo que quieras, cuando quieras.',
    photo: landingPhotos.mobile,
  },
  {
    step: '03',
    title: 'Comparte y vende',
    text: 'Envía tu link. Tus clientes ven tu catálogo, hacen su pedido y te escriben por WhatsApp para confirmar.',
    photo: landingPhotos.heroAccent,
  },
]

export const pricingSection = {
  eyebrow: 'Planes',
  title: 'Un precio claro\npara vender en línea',
  subtitle:
    'Sin sorpresas ni complicaciones. Paga una mensualidad o anualidad y ten tu tienda activa con todo lo que necesitas para vender por WhatsApp.',
}

export const plans = [
  {
    id: 'monthly',
    name: 'Plan mensual',
    price: 199,
    period: 'mes',
    highlight: false,
    perks: [
      'Tienda en línea con tu logo y colores',
      'Pedidos organizados en tu panel',
      'Formas de pago y entrega como tú quieras',
      'Ayuda por correo cuando la necesites',
    ],
  },
  {
    id: 'annual',
    name: 'Plan anual',
    price: 1910,
    period: 'año',
    highlight: true,
    badge: 'Recomendado',
    savings: 'Ahorras comparado con pagar mes a mes',
    perks: [
      'Todo lo del plan mensual',
      'Novedades antes que nadie',
      'Un solo pago por todo el año',
      'Ideal si vendes todo el tiempo',
      'Factura disponible',
    ],
  },
]

export const ctaSection = {
  title: 'Empieza a vender\nhoy mismo',
  subtitle:
    'Crea tu tienda, comparte el link y deja que tus clientes te pidan por WhatsApp. {brand} te acompaña en cada paso.',
  button: 'Crear mi tienda',
}

export const faqs = [
  {
    q: '¿Qué necesito para empezar?',
    a: 'Solo tu negocio, lo que vendes y tu WhatsApp. Si tienes fotos de tus productos, ya puedes arrancar.',
  },
  {
    q: '¿Puedo cambiar precios y productos?',
    a: 'Claro. Actualiza fotos, precios y disponibilidad cuando quieras y se ven al instante en tu tienda.',
  },
  {
    q: '¿Cómo me llegan los pedidos?',
    a: 'Tu cliente elige en la tienda y te escribe por WhatsApp con su pedido, nombre y total. Tú confirmas y listo.',
  },
  {
    q: '¿Sirve si ya vendo por WhatsApp?',
    a: 'Sí. Es lo mismo que ya haces, pero con una tienda en línea que se ve profesional y facilita que te compren.',
  },
]

export const LANDING_SEO = {
  title: BRAND_NAME,
  description:
    'Utiliza tu WhatsApp con una tienda en línea donde tus clientes ven tus productos y te ordenan fácilmente. Crea tu tiendita en minutos.',
}
