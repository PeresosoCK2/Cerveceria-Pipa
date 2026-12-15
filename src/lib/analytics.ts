import type { WindowId } from '../types/pipa';

export type ConversionEventName =
  | 'click_whatsapp'
  | 'click_como_llegar'
  | 'view_carta'
  | 'click_iniciar_pedido'
  | 'form_submit';

export interface TrackedEventLog {
  id: string;
  name: ConversionEventName;
  detail: string;
  timestamp: string;
  channels: string[];
}

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

const eventHistory: TrackedEventLog[] = [];
const listeners = new Set<() => void>();
let initializedKey = '';

const SEO_BY_WINDOW: Record<WindowId | 'home', { title: string; description: string }> = {
  home: {
    title: 'PIPA BAR — Tu lugar de encuentro en Rojas, Buenos Aires',
    description:
      'PIPA BAR en Av. J. P. Tormey 580, Rojas, Buenos Aires. Bebidas, gastronomía, eventos y buenos momentos.',
  },
  nosotros: {
    title: 'Nosotros | PIPA BAR — Rojas, Buenos Aires',
    description:
      'Conocé la historia, filosofía y diferenciales de PIPA BAR, tu lugar de encuentro en Rojas.',
  },
  carta: {
    title: 'Carta y Menú | PIPA BAR — Rojas, Buenos Aires',
    description:
      'Explorá nuestra carta actualizada con cervezas tiradas, burgers smash, tablas para picar y tragos.',
  },
  experiencia: {
    title: 'Experiencia PIPA | PIPA BAR — Rojas, Buenos Aires',
    description:
      'Viví la experiencia PIPA: fotos, ambiente nocturno, patio cervecero y música en vivo en Rojas.',
  },
  promociones: {
    title: 'Promociones y Eventos | PIPA BAR — Rojas, Buenos Aires',
    description:
      'Promociones vigentes, Happy Hour, eventos especiales y destacados de la barra en PIPA BAR.',
  },
  pedidos: {
    title: 'Pedidos Online | PIPA BAR — Rojas, Buenos Aires',
    description:
      'Consultá la carta y realizá tu pedido por el canal oficial conectado con Fudo.',
  },
  ubicacion: {
    title: 'Ubicación y Contacto | PIPA BAR — Av. J. P. Tormey 580, Rojas',
    description:
      'Encontranos en Av. J. P. Tormey 580, Rojas, Buenos Aires. Mapa, horarios confirmados y WhatsApp.',
  },
  privacidad: {
    title: 'Política de Privacidad | PIPA BAR',
    description: 'Aviso de privacidad y uso de servicios de medición y mapas en PIPA BAR.',
  },
  admin: {
    title: 'Administración CMS & Fudo | PIPA BAR',
    description: 'Panel de gestión de contenidos, promociones y sincronización con Fudo.',
  },
};

export function updateWindowSeo(activeWindow: WindowId | 'home') {
  const meta = SEO_BY_WINDOW[activeWindow] ?? SEO_BY_WINDOW.home;
  document.title = meta.title;
  const descTag = document.querySelector('meta[name="description"]');
  if (descTag) {
    descTag.setAttribute('content', meta.description);
  }
}

export function initMeasurementTags(config: {
  ga4Id?: string;
  gtmId?: string;
  metaPixelId?: string;
}) {
  const ga4 = (config.ga4Id || import.meta.env.VITE_GA4_ID || '').trim();
  const gtm = (config.gtmId || import.meta.env.VITE_GTM_ID || '').trim();
  const pixel = (config.metaPixelId || import.meta.env.VITE_META_PIXEL_ID || '').trim();

  const signature = `${ga4}|${gtm}|${pixel}`;
  if (!signature || signature === initializedKey) return;
  initializedKey = signature;

  window.dataLayer = window.dataLayer || [];

  if (/^GTM-[A-Z0-9]{4,12}$/.test(gtm)) {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtm)}`;
    document.head.appendChild(s);
  }

  if (/^G-[A-Z0-9]{6,14}$/.test(ga4)) {
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4)}`;
    document.head.appendChild(s);
    window.gtag = (...args: unknown[]) => {
      window.dataLayer?.push({ args });
    };
    window.gtag('js', new Date());
    window.gtag('config', ga4);
  }

  if (/^\d{10,20}$/.test(pixel)) {
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(s);
    if (!window.fbq) {
      window.fbq = (...args: unknown[]) => {
        window.dataLayer?.push({ fbqArgs: args });
      };
    }
    window.fbq('init', pixel);
    window.fbq('track', 'PageView');
  }
}

export function trackConversion(name: ConversionEventName, detail = '') {
  const channels: string[] = ['dataLayer'];
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: name,
    event_category: 'pipa_bar_conversion',
    event_label: detail,
  });

  if (typeof window.gtag === 'function') {
    window.gtag('event', name, { detail });
    channels.push('GA4');
  }

  if (typeof window.fbq === 'function') {
    const pixelMap: Record<ConversionEventName, string> = {
      click_whatsapp: 'Contact',
      click_como_llegar: 'FindLocation',
      view_carta: 'ViewContent',
      click_iniciar_pedido: 'InitiateCheckout',
      form_submit: 'Lead',
    };
    window.fbq('track', pixelMap[name], { content_name: detail || name });
    channels.push('MetaPixel');
  }

  eventHistory.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    detail: detail || 'Evento disparado',
    timestamp: new Date().toLocaleTimeString('es-AR'),
    channels,
  });

  if (eventHistory.length > 20) {
    eventHistory.pop();
  }

  listeners.forEach((cb) => cb());
}

export function getTrackedEvents(): TrackedEventLog[] {
  return [...eventHistory];
}

export function subscribeTrackedEvents(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
