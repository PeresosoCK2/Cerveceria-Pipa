import { asc, desc, eq, inArray, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  contactMessages,
  eventsStats,
  orders,
  products,
  promosEvents,
  sales,
  siteSettings,
  users,
} from './schema.ts';

const DEFAULT_SETTINGS: Record<string, string> = {
  brand_name: 'PIPA',
  brand_tagline: 'TU LUGAR DE ENCUENTRO',
  brand_subtitle: 'Un espacio para disfrutar bebidas, gastronomía y buenos momentos.',
  address: 'Av. J. P. Tormey 580, Rojas, Buenos Aires',
  hero_bg_url: '/assets/aistudio/pip_e112055c.webp',
  brand_logo_url: '',
  nosotros_title: 'Nuestra historia en Rojas',
  nosotros_story:
    'PIPA nació en Rojas con la idea de crear un punto de encuentro real: buena música, canillas siempre frescas, cocina al fuego y un patio pensado para quedarse sin apuro. Acá el texto definitivo será cargado junto al equipo del bar.',
  nosotros_philosophy:
    'Cuidamos cada pinta desde la cámara de frío hasta la mesa y acompañamos la propuesta con platos artesanales pensados para compartir.',
  nosotros_differentials:
    'Canillas artesanales de Jabalina Brewing Company|Cocina smash & tablas al fuego|Patio y salón cervecero con música en vivo|Atención cercana y ambiente social',
  nosotros_photos:
    '/src/assets/images/eventos_live_patio_1797104124668.jpg|/src/assets/images/beer_ipa_pint_1797104122818.jpg',
  experiencia_title: 'Experiencia PIPA',
  experiencia_description:
    'Luces cálidas, charlas largas, noches acústicas en el patio y barra en movimiento. Viví la previa o quedate hasta el cierre en Av. J. P. Tormey 580.',
  experiencia_photos:
    '/src/assets/images/eventos_live_patio_1797104124668.jpg|/src/assets/images/beer_ipa_pint_1797104122818.jpg|/src/assets/images/burger_smash_pipa_1797104124044.jpg|/src/assets/images/picada_tabla_craft_1797104124500.jpg',
  experiencia_video_url: '',
  hours: 'Jueves a Domingos · 19:00 a 02:30 hs',
  phone: '+54 9 2475 40-0000',
  whatsapp: '5492475400000',
  instagram: 'https://www.instagram.com/',
  instagram_handle: '@pipa.rojas',
  fudo_order_url: 'https://menu.fu.do/',
  fudo_sync_status: 'manual_fallback',
  last_fudo_sync: 'Modo manual (sin credenciales Fudo configuradas aún)',
  ga4_id: '',
  gtm_id: '',
  meta_pixel_id: '',
  show_promos_public: 'true',
  show_events_public: 'true',
};

const INITIAL_PRODUCTS = [
  {
    externalId: 'fudo-ipa-casa',
    name: 'Pipa Hazy IPA',
    category: 'Cervezas Tiradas',
    description:
      'Cerveza lupulada de perfil tropical, amargor equilibrado y aroma cítrico intenso. Servida tirada a 3 °C.',
    price: 5900,
    imageUrl: '/src/assets/images/beer_ipa_pint_1797104122818.jpg',
    isCustomerVisible: true,
    isAvailable: true,
    fudoSynced: false,
    manualPriceOverride: false,
    sortOrder: 1,
  },
  {
    externalId: 'fudo-golden',
    name: 'Golden Pampeana',
    category: 'Cervezas Tiradas',
    description:
      'Rubia liviana, maltosa y súper refrescante. Ideal para arrancar la noche en el patio.',
    price: 5200,
    imageUrl: '/src/assets/images/beer_ipa_pint_1797104122818.jpg',
    isCustomerVisible: true,
    isAvailable: true,
    fudoSynced: false,
    manualPriceOverride: false,
    sortOrder: 2,
  },
  {
    externalId: 'fudo-honey',
    name: 'Honey de Rojas',
    category: 'Cervezas Tiradas',
    description:
      'Elaborada con miel local de la zona, notas dulces suaves y final limpio en boca.',
    price: 5500,
    imageUrl: '/src/assets/images/beer_ipa_pint_1797104122818.jpg',
    isCustomerVisible: true,
    isAvailable: true,
    fudoSynced: false,
    manualPriceOverride: false,
    sortOrder: 3,
  },
  {
    externalId: 'fudo-smash-pipa',
    name: 'Doble Smash PIPA',
    category: 'Burgers & Cocina',
    description:
      'Doble medallón smash de carne vacuna, cheddar fundido, panceta crocante, cebolla caramelizada y salsa PIPA en pan brioche con papas.',
    price: 12900,
    imageUrl: '/src/assets/images/burger_smash_pipa_1797104124044.jpg',
    isCustomerVisible: true,
    isAvailable: true,
    fudoSynced: false,
    manualPriceOverride: false,
    sortOrder: 4,
  },
  {
    externalId: 'fudo-tabla-pipa',
    name: 'Tabla PIPA para Compartir',
    category: 'Para Picar',
    description:
      'Tenders crocantes de pollo, papas rústicas, salame artesanal, quesos seleccionados, aceitunas y dips de la casa.',
    price: 21800,
    imageUrl: '/src/assets/images/picada_tabla_craft_1797104124500.jpg',
    isCustomerVisible: true,
    isAvailable: true,
    fudoSynced: false,
    manualPriceOverride: false,
    sortOrder: 5,
  },
  {
    externalId: 'fudo-gin-patio',
    name: 'Gin Tonic Botánico',
    category: 'Tragos & Sin Alcohol',
    description:
      'Gin de autor con piel de pomelo rosado, enebro, pimienta rosa y tónica premium bien fría.',
    price: 7600,
    imageUrl: '',
    isCustomerVisible: true,
    isAvailable: true,
    fudoSynced: false,
    manualPriceOverride: false,
    sortOrder: 6,
  },
  {
    externalId: 'fudo-interno-barril',
    name: 'Uso Interno Barra (Hielo / Insumo)',
    category: 'Interno',
    description: 'Producto interno de Fudo oculto automáticamente al cliente final.',
    price: 1,
    imageUrl: '',
    isCustomerVisible: false,
    isAvailable: false,
    fudoSynced: false,
    manualPriceOverride: false,
    sortOrder: 99,
  },
];

function getTodayArgentinaDate(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/Buenos_Aires',
  }).format(new Date());
}

function getUpcomingFridayDate(): string {
  const d = new Date();
  const daysUntilFriday = (5 - d.getDay() + 7) % 7 || 7;
  d.setDate(d.getDate() + daysUntilFriday);
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/Buenos_Aires',
  }).format(d);
}

const INITIAL_PROMOS = [
  {
    title: 'Happy Hour 2x1 en Canillas Clásicas',
    kind: 'promo',
    schedule: 'Jueves y Viernes · 19:00 a 21:30 hs',
    eventDate: '',
    description:
      'Disfrutá 2x1 en pintas seleccionadas de Golden Pampeana y Honey de Rojas en barra o patio.',
    badgeText: 'Activa esta semana',
    isActive: true,
    sortOrder: 1,
  },
  {
    title: 'Viernes Acústicos en el Patio',
    kind: 'event',
    schedule: '21:30 hs',
    eventDate: getUpcomingFridayDate(),
    description:
      'Música en vivo bajo las guirnaldas de Av. J. P. Tormey 580 con entrada libre y carta completa toda la noche.',
    badgeText: 'Música en vivo',
    isActive: true,
    sortOrder: 2,
  },
  {
    title: 'Mesa de Amigos: Tabla PIPA + 4 Pintas',
    kind: 'promo',
    schedule: 'Jueves a Domingos',
    eventDate: '',
    description:
      'Combo ideal para grupos de 3 a 4 personas con nuestra tabla completa para picar y cuatro pintas tiradas.',
    badgeText: 'Promo grupal',
    isActive: true,
    sortOrder: 3,
  },
];

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;
  seedPromise = (async () => {
    try {
      const existingSettings = await db.select().from(siteSettings).limit(1);
      if (existingSettings.length === 0) {
        await db
          .insert(siteSettings)
          .values(
            Object.entries(DEFAULT_SETTINGS).map(([key, value]) => ({
              key,
              value,
            })),
          )
          .onConflictDoNothing();
      }

      const existingProducts = await db.select().from(products).limit(1);
      if (existingProducts.length === 0) {
        await db.insert(products).values(INITIAL_PRODUCTS).onConflictDoNothing();
      }

      const existingPromos = await db.select().from(promosEvents).limit(1);
      if (existingPromos.length === 0) {
        await db.insert(promosEvents).values(INITIAL_PROMOS).onConflictDoNothing();
      }

      const today = new Date().toISOString().slice(0, 10);
      const existingStats = await db
        .select()
        .from(eventsStats)
        .where(eq(eventsStats.statDate, today))
        .limit(1);

      if (existingStats.length === 0) {
        await db
          .insert(eventsStats)
          .values({
            statDate: today,
            topProductName: 'Doble Smash PIPA',
            topProductQty: 28,
            totalSalesToday: 486200,
            ordersCountToday: 34,
            source: 'manual',
          })
          .onConflictDoNothing();
      }
    } catch (error) {
      seedPromise = null;
      console.error('Database seed failed:', error);
      throw new Error('No se pudo inicializar la base de datos.', { cause: error });
    }
  })();
  return seedPromise;
}

export async function ensureAdminUser(uid: string, email: string): Promise<boolean> {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) return false;

    const envAdmins = (process.env['ADMIN_EMAILS'] ?? '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    const existingUsers = await db.select().from(users).orderBy(asc(users.id));
    const singleAdmin = existingUsers.find((u) => u.role === 'admin') ?? existingUsers[0];

    // Strict single-admin lock: once one admin exists, nobody else can register or enter
    if (singleAdmin) {
      const isSingleAdmin =
        singleAdmin.role === 'admin' &&
        (singleAdmin.uid === uid || singleAdmin.email.toLowerCase() === normalizedEmail);
      if (!isSingleAdmin) {
        return false;
      }
      await db
        .update(users)
        .set({ uid, email: normalizedEmail })
        .where(eq(users.id, singleAdmin.id));
      return true;
    }

    // First and only user becomes the sole admin (respecting ADMIN_EMAILS if explicitly configured)
    if (envAdmins.length > 0 && !envAdmins.includes(normalizedEmail)) {
      return false;
    }

    await db
      .insert(users)
      .values({ uid, email: normalizedEmail, role: 'admin' })
      .onConflictDoNothing();
    return true;
  } catch (error) {
    console.error('Admin verification failed:', error);
    throw new Error('Error verificando permisos de administrador.', { cause: error });
  }
}

export async function getPublicBootstrap() {
  await ensureSeeded();
  try {
    const [settingsRows, productRows, promoRows, adminRows] = await Promise.all([
      db.select().from(siteSettings),
      db
        .select()
        .from(products)
        .where(eq(products.isCustomerVisible, true))
        .orderBy(asc(products.sortOrder), asc(products.id)),
      db
        .select()
        .from(promosEvents)
        .where(eq(promosEvents.isActive, true))
        .orderBy(asc(promosEvents.sortOrder), asc(promosEvents.id)),
      db.select({ id: users.id }).from(users).where(eq(users.role, 'admin')).limit(1),
    ]);

    const settings: Record<string, string> = { ...DEFAULT_SETTINGS };
    for (const row of settingsRows) {
      settings[row.key] = row.value;
    }

    const showPromosPublic = settings.show_promos_public !== 'false';
    const showEventsPublic = settings.show_events_public !== 'false';
    const todayAr = getTodayArgentinaDate();

    // Filter strictly by admin public authorization and automatic date expiration for events
    const visiblePromosAndEvents = promoRows.filter((item) => {
      if (item.kind === 'event') {
        if (!showEventsPublic) return false;
        if (!item.eventDate || !/^\d{4}-\d{2}-\d{2}$/.test(item.eventDate)) return false;
        return item.eventDate >= todayAr;
      }
      return showPromosPublic;
    });

    return {
      settings,
      products: productRows,
      promos: visiblePromosAndEvents,
      adminRegistered: adminRows.length > 0,
    };
  } catch (error) {
    console.error('Failed to load public bootstrap:', error);
    throw new Error('Error cargando datos del sitio.', { cause: error });
  }
}

export async function getAdminOverview() {
  await ensureSeeded();
  try {
    const [settingsRows, productRows, promoRows, statsRows, messageRows, orderRows] =
      await Promise.all([
        db.select().from(siteSettings),
        db.select().from(products).orderBy(asc(products.sortOrder), asc(products.id)),
        db.select().from(promosEvents).orderBy(asc(promosEvents.sortOrder), asc(promosEvents.id)),
        db.select().from(eventsStats).orderBy(desc(eventsStats.statDate)).limit(5),
        db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)).limit(25),
        db.select().from(orders).orderBy(desc(orders.createdAt)).limit(25),
      ]);

    const settings: Record<string, string> = { ...DEFAULT_SETTINGS };
    for (const row of settingsRows) {
      settings[row.key] = row.value;
    }

    const parsedOrders = orderRows.map((o) => {
      let parsedItems: Array<{
        productId: number;
        externalId: string | null;
        name: string;
        quantity: number;
        unitPrice: number;
        lineTotal: number;
      }> = [];
      try {
        parsedItems = JSON.parse(o.itemsJson);
      } catch {
        parsedItems = [];
      }
      return {
        id: o.id,
        customerName: o.customerName,
        customerPhone: o.customerPhone,
        orderType: o.orderType,
        tableOrAddress: o.tableOrAddress,
        notes: o.notes,
        items: parsedItems,
        totalAmount: o.totalAmount,
        fudoOrderId: o.fudoOrderId,
        fudoSyncStatus: o.fudoSyncStatus,
        fudoError: o.fudoError,
        createdAt: o.createdAt ? o.createdAt.toISOString() : '',
      };
    });

    return {
      settings,
      products: productRows,
      promos: promoRows,
      stats: statsRows[0] ?? null,
      messages: messageRows,
      orders: parsedOrders,
      adminRegistered: true,
    };
  } catch (error) {
    console.error('Failed to load admin overview:', error);
    throw new Error('Error cargando datos del panel administrativo.', { cause: error });
  }
}

export async function upsertSiteSettings(entries: Record<string, string>) {
  try {
    const pairs = Object.entries(entries).filter(([k]) => k.trim().length > 0);
    for (const [key, value] of pairs) {
      await db
        .insert(siteSettings)
        .values({ key, value: String(value ?? ''), updatedAt: new Date() })
        .onConflictDoUpdate({
          target: siteSettings.key,
          set: { value: String(value ?? ''), updatedAt: new Date() },
        });
    }
  } catch (error) {
    console.error('Failed to update settings:', error);
    throw new Error('Error guardando configuración.', { cause: error });
  }
}

export async function createOrUpdateProduct(input: {
  id?: number;
  name: string;
  category: string;
  description: string;
  price: number;
  imageUrl?: string;
  isCustomerVisible?: boolean;
  isAvailable?: boolean;
  manualPriceOverride?: boolean;
  sortOrder?: number;
}) {
  try {
    if (input.id) {
      const updated = await db
        .update(products)
        .set({
          name: input.name,
          category: input.category,
          description: input.description,
          price: Math.max(0, Math.round(input.price)),
          imageUrl: input.imageUrl ?? '',
          isCustomerVisible: input.isCustomerVisible ?? true,
          isAvailable: input.isAvailable ?? true,
          manualPriceOverride: input.manualPriceOverride ?? true,
          sortOrder: input.sortOrder ?? 0,
          updatedAt: new Date(),
        })
        .where(eq(products.id, input.id))
        .returning();
      return updated[0];
    }

    const inserted = await db
      .insert(products)
      .values({
        externalId: `manual-${Date.now()}`,
        name: input.name,
        category: input.category,
        description: input.description,
        price: Math.max(0, Math.round(input.price)),
        imageUrl: input.imageUrl ?? '',
        isCustomerVisible: input.isCustomerVisible ?? true,
        isAvailable: input.isAvailable ?? true,
        fudoSynced: false,
        manualPriceOverride: true,
        sortOrder: input.sortOrder ?? 10,
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('Failed to save product:', error);
    throw new Error('Error guardando el producto.', { cause: error });
  }
}

export async function deleteProductById(id: number) {
  try {
    await db.delete(products).where(eq(products.id, id));
  } catch (error) {
    console.error('Failed to delete product:', error);
    throw new Error('Error eliminando producto.', { cause: error });
  }
}

export async function createOrUpdatePromo(input: {
  id?: number;
  title: string;
  kind: string;
  schedule: string;
  eventDate?: string;
  description: string;
  badgeText?: string;
  isActive?: boolean;
}) {
  try {
    const eventDate = input.kind === 'event' ? (input.eventDate ?? '').trim() : '';
    if (input.id) {
      const updated = await db
        .update(promosEvents)
        .set({
          title: input.title,
          kind: input.kind,
          schedule: input.schedule,
          eventDate,
          description: input.description,
          badgeText: input.badgeText ?? '',
          isActive: input.isActive ?? true,
          updatedAt: new Date(),
        })
        .where(eq(promosEvents.id, input.id))
        .returning();
      return updated[0];
    }

    const inserted = await db
      .insert(promosEvents)
      .values({
        title: input.title,
        kind: input.kind,
        schedule: input.schedule,
        eventDate,
        description: input.description,
        badgeText: input.badgeText ?? '',
        isActive: input.isActive ?? true,
        sortOrder: 10,
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('Failed to save promo/event:', error);
    throw new Error('Error guardando promoción o evento.', { cause: error });
  }
}

export async function togglePromoStatus(id: number, isActive: boolean) {
  try {
    const updated = await db
      .update(promosEvents)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(promosEvents.id, id))
      .returning();
    return updated[0];
  } catch (error) {
    console.error('Failed to toggle promo:', error);
    throw new Error('Error actualizando estado de la promoción.', { cause: error });
  }
}

export async function deletePromoById(id: number) {
  try {
    await db.delete(promosEvents).where(eq(promosEvents.id, id));
  } catch (error) {
    console.error('Failed to delete promo/event:', error);
    throw new Error('Error eliminando promoción o evento.', { cause: error });
  }
}

export async function saveContactMessage(input: {
  name: string;
  phone: string;
  topic: string;
  message: string;
}) {
  try {
    const inserted = await db.insert(contactMessages).values(input).returning();
    return inserted[0];
  } catch (error) {
    console.error('Failed to save contact message:', error);
    throw new Error('Error enviando la consulta.', { cause: error });
  }
}

// Fudo token cache (24h auto-renewal)
let cachedFudoToken: { token: string; expiresAt: number } | null = null;

async function getFudoToken(): Promise<string | null> {
  const apiKey = process.env['FUDO_API_KEY'];
  const apiSecret = process.env['FUDO_API_SECRET'];
  const baseUrl = process.env['FUDO_BASE_URL'] || 'https://api.fu.do/v1alpha1';
  const authUrl = process.env['FUDO_AUTH_URL'] || 'https://auth.fu.do/api';

  if (!apiKey || !apiSecret) {
    return null;
  }

  const now = Date.now();
  if (cachedFudoToken && cachedFudoToken.expiresAt > now + 60_000) {
    return cachedFudoToken.token;
  }

  let authRes = await fetch(authUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ apiKey, apiSecret }),
  });

  if (!authRes.ok && authUrl !== `${baseUrl}/auth`) {
    authRes = await fetch(`${baseUrl}/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ apiKey, apiSecret }),
    });
  }

  if (!authRes.ok) {
    throw new Error(`Fudo auth HTTP ${authRes.status}`);
  }

  const data = (await authRes.json()) as { token?: string; exp?: number };
  if (!data.token) {
    throw new Error('Respuesta inválida de autenticación Fudo.');
  }

  // Renew every 24h (or earlier if token exp is shorter)
  const ttlMs = 24 * 60 * 60 * 1000;
  cachedFudoToken = {
    token: data.token,
    expiresAt: data.exp ? Math.min(data.exp * 1000, now + ttlMs) : now + ttlMs,
  };
  return cachedFudoToken.token;
}

interface OrderLineItem {
  productId: number;
  externalId: string | null;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

async function pushOrderToFudo(params: {
  customerName: string;
  customerPhone: string;
  orderType: string;
  tableOrAddress: string;
  notes: string;
  items: OrderLineItem[];
}): Promise<{
  fudoOrderId: string;
  fudoSyncStatus: 'synced_to_fudo' | 'pending_fudo' | 'fudo_error';
  fudoError: string;
}> {
  const baseUrl = process.env['FUDO_BASE_URL'] || 'https://api.fu.do/v1alpha1';
  try {
    const token = await getFudoToken();
    if (!token) {
      return {
        fudoOrderId: '',
        fudoSyncStatus: 'pending_fudo',
        fudoError: '',
      };
    }

    const saleType =
      params.orderType === 'delivery'
        ? 'DELIVERY'
        : params.orderType === 'table'
          ? 'EAT_IN'
          : 'TAKEAWAY';

    const commentParts = [
      `Web PIPA · ${params.customerName} (${params.customerPhone})`,
      params.tableOrAddress ? `Destino/Mesa: ${params.tableOrAddress}` : '',
      params.notes ? `Obs: ${params.notes}` : '',
    ].filter(Boolean);

    const headers = {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/vnd.api+json',
      Accept: 'application/vnd.api+json',
    };

    const saleRes = await fetch(`${baseUrl}/sales`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        data: {
          type: 'Sale',
          attributes: {
            saleType,
            people: 1,
            comment: commentParts.join(' | '),
          },
        },
      }),
    });

    if (!saleRes.ok) {
      const errText = await saleRes.text().catch(() => '');
      throw new Error(`Fudo POST /sales HTTP ${saleRes.status}${errText ? `: ${errText.slice(0, 140)}` : ''}`);
    }

    const saleJson = (await saleRes.json()) as { data?: { id?: string | number } };
    const fudoSaleId = saleJson.data?.id ? String(saleJson.data.id) : '';
    if (!fudoSaleId) {
      throw new Error('Fudo no devolvió ID de venta.');
    }

    for (const item of params.items) {
      const rawFudoProdId =
        item.externalId && item.externalId.startsWith('fudo-')
          ? item.externalId.slice('fudo-'.length)
          : '';
      const relationships: Record<string, unknown> = {
        sale: { data: { type: 'Sale', id: fudoSaleId } },
      };
      if (rawFudoProdId && /^\d+$/.test(rawFudoProdId)) {
        relationships.product = { data: { type: 'Product', id: rawFudoProdId } };
      }

      const itemRes = await fetch(`${baseUrl}/items`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          data: {
            type: 'Item',
            attributes: {
              name: item.name,
              quantity: item.quantity,
              price: item.unitPrice,
            },
            relationships,
          },
        }),
      });

      if (!itemRes.ok) {
        const itemErr = await itemRes.text().catch(() => '');
        throw new Error(`Fudo POST /items HTTP ${itemRes.status}${itemErr ? `: ${itemErr.slice(0, 120)}` : ''}`);
      }
    }

    return {
      fudoOrderId: fudoSaleId,
      fudoSyncStatus: 'synced_to_fudo',
      fudoError: '',
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Error enviando pedido a Fudo.';
    console.error('Fudo order push failed (order kept in PostgreSQL):', msg);
    return {
      fudoOrderId: '',
      fudoSyncStatus: 'fudo_error',
      fudoError: msg,
    };
  }
}

export async function createCustomerOrder(input: {
  customerName: string;
  customerPhone: string;
  orderType: 'takeaway' | 'table' | 'delivery';
  tableOrAddress: string;
  notes: string;
  items: Array<{ productId: number; quantity: number }>;
}) {
  await ensureSeeded();

  const requestedIds = Array.from(new Set(input.items.map((i) => i.productId)));
  if (requestedIds.length === 0) {
    throw new Error('Elegí al menos un producto para armar tu pedido.');
  }

  const dbProducts = await db
    .select()
    .from(products)
    .where(inArray(products.id, requestedIds));

  const productMap = new Map(dbProducts.map((p) => [p.id, p]));
  const lineItems: OrderLineItem[] = [];
  let totalAmount = 0;

  for (const reqItem of input.items) {
    const prod = productMap.get(reqItem.productId);
    if (!prod || !prod.isCustomerVisible || !prod.isAvailable) {
      throw new Error('Uno de los productos seleccionados ya no está disponible.');
    }
    const qty = Math.max(1, Math.min(50, Math.round(reqItem.quantity)));
    const lineTotal = prod.price * qty;
    totalAmount += lineTotal;
    lineItems.push({
      productId: prod.id,
      externalId: prod.externalId,
      name: prod.name,
      quantity: qty,
      unitPrice: prod.price,
      lineTotal,
    });
  }

  const fudoResult = await pushOrderToFudo({
    customerName: input.customerName,
    customerPhone: input.customerPhone,
    orderType: input.orderType,
    tableOrAddress: input.tableOrAddress,
    notes: input.notes,
    items: lineItems,
  });

  const inserted = await db
    .insert(orders)
    .values({
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      orderType: input.orderType,
      tableOrAddress: input.tableOrAddress,
      notes: input.notes,
      itemsJson: JSON.stringify(lineItems),
      totalAmount,
      fudoOrderId: fudoResult.fudoOrderId,
      fudoSyncStatus: fudoResult.fudoSyncStatus,
      fudoError: fudoResult.fudoError,
    })
    .returning();

  const row = inserted[0];
  return {
    id: row.id,
    customerName: row.customerName,
    customerPhone: row.customerPhone,
    orderType: row.orderType,
    tableOrAddress: row.tableOrAddress,
    notes: row.notes,
    items: lineItems,
    totalAmount: row.totalAmount,
    fudoOrderId: row.fudoOrderId,
    fudoSyncStatus: row.fudoSyncStatus,
    fudoError: row.fudoError,
    createdAt: row.createdAt ? row.createdAt.toISOString() : '',
  };
}

export async function retryOrderFudoPush(orderId: number) {
  const existing = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
  if (existing.length === 0) {
    throw new Error('Pedido no encontrado.');
  }
  const orderRow = existing[0];
  let parsedItems: OrderLineItem[] = [];
  try {
    parsedItems = JSON.parse(orderRow.itemsJson);
  } catch {
    parsedItems = [];
  }

  const fudoResult = await pushOrderToFudo({
    customerName: orderRow.customerName,
    customerPhone: orderRow.customerPhone,
    orderType: orderRow.orderType,
    tableOrAddress: orderRow.tableOrAddress,
    notes: orderRow.notes,
    items: parsedItems,
  });

  const updated = await db
    .update(orders)
    .set({
      fudoOrderId: fudoResult.fudoOrderId,
      fudoSyncStatus: fudoResult.fudoSyncStatus,
      fudoError: fudoResult.fudoError,
    })
    .where(eq(orders.id, orderId))
    .returning();

  return updated[0];
}

export async function syncFudoNow(): Promise<{
  status: 'synced' | 'fallback_manual';
  productsUpserted: number;
  salesSynced: number;
  message: string;
}> {
  await ensureSeeded();
  const baseUrl = process.env['FUDO_BASE_URL'] || 'https://api.fu.do/v1alpha1';
  const today = new Date().toISOString().slice(0, 10);

  try {
    const token = await getFudoToken();
    if (!token) {
      const msg = 'Fudo API no configurada en secretos; usando datos manuales en SQL.';
      await upsertSiteSettings({
        fudo_sync_status: 'fallback_manual',
        last_fudo_sync: `${new Date().toLocaleString('es-AR')} (Fallback manual)`,
      });
      return { status: 'fallback_manual', productsUpserted: 0, salesSynced: 0, message: msg };
    }

    const headers = { Authorization: `Bearer ${token}`, Accept: 'application/json' };
    const [prodRes, salesRes] = await Promise.all([
      fetch(`${baseUrl}/products`, { headers }),
      fetch(`${baseUrl}/sales?page[size]=50`, { headers }),
    ]);

    if (!prodRes.ok) {
      throw new Error(`Fudo products HTTP ${prodRes.status}`);
    }

    const prodJson = (await prodRes.json()) as {
      data?: Array<{
        id: string;
        attributes?: {
          name?: string;
          description?: string;
          price?: number;
          active?: boolean;
          sellAlone?: boolean;
          categoryName?: string;
        };
      }>;
    };

    let productsUpserted = 0;
    const fudoProducts = prodJson.data ?? [];
    for (const item of fudoProducts) {
      const attrs = item.attributes ?? {};
      const externalId = `fudo-${item.id}`;
      const existing = await db
        .select()
        .from(products)
        .where(eq(products.externalId, externalId))
        .limit(1);

      const nextPrice = Math.round(Number(attrs.price ?? 0));
      const isVisible = attrs.active !== false && attrs.sellAlone !== false;

      if (existing.length > 0) {
        const cur = existing[0];
        await db
          .update(products)
          .set({
            name: attrs.name || cur.name,
            price: cur.manualPriceOverride ? cur.price : nextPrice,
            isAvailable: attrs.active !== false,
            isCustomerVisible: cur.manualPriceOverride ? cur.isCustomerVisible : isVisible,
            fudoSynced: true,
            updatedAt: new Date(),
          })
          .where(eq(products.id, cur.id));
      } else {
        await db.insert(products).values({
          externalId,
          name: attrs.name || 'Producto Fudo',
          category: attrs.categoryName || 'Carta Fudo',
          description: attrs.description || 'Disponible en barra y salón.',
          price: nextPrice,
          imageUrl: '',
          isCustomerVisible: isVisible,
          isAvailable: attrs.active !== false,
          fudoSynced: true,
          manualPriceOverride: false,
          sortOrder: 20,
        });
      }
      productsUpserted++;
    }

    let salesSynced = 0;
    let totalSalesToday = 0;
    const productTally: Record<string, number> = {};

    if (salesRes.ok) {
      const salesJson = (await salesRes.json()) as {
        data?: Array<{
          id: string;
          attributes?: {
            total?: number;
            createdAt?: string;
            items?: Array<{ name?: string; quantity?: number; productId?: string; price?: number }>;
          };
        }>;
      };

      for (const s of salesJson.data ?? []) {
        const attrs = s.attributes ?? {};
        const total = Math.round(Number(attrs.total ?? 0));
        totalSalesToday += total;
        const firstItem = attrs.items?.[0];
        const productName = firstItem?.name || 'Consumición PIPA';

        for (const it of attrs.items ?? []) {
          const pName = it.name || 'Consumición PIPA';
          productTally[pName] = (productTally[pName] ?? 0) + Number(it.quantity ?? 1);
        }

        await db
          .insert(sales)
          .values({
            externalSaleId: `fudo-sale-${s.id}`,
            productExternalId: firstItem?.productId ? `fudo-${firstItem.productId}` : null,
            productName,
            quantity: Number(firstItem?.quantity ?? 1),
            totalAmount: total,
            soldAt: attrs.createdAt ? new Date(attrs.createdAt) : new Date(),
          })
          .onConflictDoNothing();
        salesSynced++;
      }
    }

    const sortedTop = Object.entries(productTally).sort((a, b) => b[1] - a[1])[0];
    await db
      .insert(eventsStats)
      .values({
        statDate: today,
        topProductName: sortedTop?.[0] ?? 'Doble Smash PIPA',
        topProductQty: sortedTop?.[1] ?? 0,
        totalSalesToday,
        ordersCountToday: salesSynced,
        source: 'fudo',
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: eventsStats.statDate,
        set: {
          topProductName: sortedTop?.[0] ?? sql`${eventsStats.topProductName}`,
          topProductQty: sortedTop?.[1] ?? sql`${eventsStats.topProductQty}`,
          totalSalesToday: totalSalesToday > 0 ? totalSalesToday : sql`${eventsStats.totalSalesToday}`,
          ordersCountToday: salesSynced > 0 ? salesSynced : sql`${eventsStats.ordersCountToday}`,
          source: 'fudo',
          updatedAt: new Date(),
        },
      });

    await upsertSiteSettings({
      fudo_sync_status: 'connected',
      last_fudo_sync: `${new Date().toLocaleString('es-AR')} (Fudo Sync OK)`,
    });

    return {
      status: 'synced',
      productsUpserted,
      salesSynced,
      message: `Sincronización completada: ${productsUpserted} productos y ${salesSynced} ventas procesadas.`,
    };
  } catch (error) {
    console.error('Fudo sync error (falling back to manual SQL):', error);
    await upsertSiteSettings({
      fudo_sync_status: 'fallback_manual',
      last_fudo_sync: `${new Date().toLocaleString('es-AR')} (Fallback por error de conexión Fudo)`,
    });
    return {
      status: 'fallback_manual',
      productsUpserted: 0,
      salesSynced: 0,
      message: 'No se pudo conectar con Fudo en este momento; se mantienen los precios y datos locales de la base SQL.',
    };
  }
}
