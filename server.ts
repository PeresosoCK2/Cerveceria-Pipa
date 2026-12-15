import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createCustomerOrder,
  createOrUpdateProduct,
  createOrUpdatePromo,
  deleteProductById,
  deletePromoById,
  getAdminOverview,
  getPublicBootstrap,
  retryOrderFudoPush,
  saveContactMessage,
  syncFudoNow,
  togglePromoStatus,
  upsertSiteSettings,
} from './src/db/repository.ts';
import { requireAdminAuth, type AuthRequest } from './src/middleware/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '6mb' }));

// Security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Simple in-memory rate limit for spam-protected contact form
const contactRateMap = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = contactRateMap.get(ip);
  if (!entry || entry.resetAt < now) {
    contactRateMap.set(ip, { count: 1, resetAt: now + 10 * 60_000 });
    return false;
  }
  if (entry.count >= 5) return true;
  entry.count += 1;
  return false;
}

// Public bootstrap endpoint (reads strictly from PostgreSQL)
app.get('/api/public/bootstrap', async (_req, res) => {
  try {
    const payload = await getPublicBootstrap();
    res.json(payload);
  } catch (error) {
    console.error('GET /api/public/bootstrap failed:', error);
    res.status(500).json({ error: 'No se pudo cargar la información de PIPA BAR.' });
  }
});

// Spam-protected contact & reservation inquiry form
app.post('/api/public/contact', async (req, res) => {
  try {
    const body = req.body as Record<string, unknown>;

    // Honeypot anti-spam trap
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.json({ ok: true });
      return;
    }

    const ip = req.ip || 'unknown';
    if (isRateLimited(ip)) {
      res.status(429).json({ error: 'Demasiados envíos seguidos. Esperá unos minutos.' });
      return;
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const topic = typeof body.topic === 'string' ? body.topic.trim() : 'Consulta general';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (name.length < 2 || phone.length < 6 || message.length < 4) {
      res.status(400).json({ error: 'Completá nombre, WhatsApp/teléfono y tu mensaje.' });
      return;
    }

    if (name.length > 100 || phone.length > 40 || message.length > 1000) {
      res.status(400).json({ error: 'El texto excede el límite permitido.' });
      return;
    }

    const saved = await saveContactMessage({ name, phone, topic, message });
    res.status(201).json({ ok: true, id: saved.id });
  } catch (error) {
    console.error('POST /api/public/contact failed:', error);
    res.status(500).json({ error: 'No se pudo enviar tu consulta. Probá por WhatsApp.' });
  }
});

// On-site customer checkout -> persists order and sends to Fudo API server-side
app.post('/api/public/orders', async (req, res) => {
  try {
    const body = req.body as Record<string, unknown>;

    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(201).json({ ok: true });
      return;
    }

    const ip = req.ip || 'unknown';
    if (isRateLimited(ip)) {
      res.status(429).json({ error: 'Demasiados pedidos seguidos. Esperá unos minutos.' });
      return;
    }

    const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : '';
    const customerPhone = typeof body.customerPhone === 'string' ? body.customerPhone.trim() : '';
    const orderType =
      body.orderType === 'table' || body.orderType === 'delivery' ? body.orderType : 'takeaway';
    const tableOrAddress =
      typeof body.tableOrAddress === 'string' ? body.tableOrAddress.trim() : '';
    const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (customerName.length < 2 || customerPhone.length < 6) {
      res.status(400).json({ error: 'Ingresá tu nombre y WhatsApp para confirmar el pedido.' });
      return;
    }

    if (orderType !== 'takeaway' && tableOrAddress.length < 1) {
      res.status(400).json({
        error:
          orderType === 'table'
            ? 'Indicá tu número de mesa.'
            : 'Indicá tu dirección de entrega en Rojas.',
      });
      return;
    }

    const items = rawItems
      .filter((it): it is Record<string, unknown> => Boolean(it && typeof it === 'object'))
      .map((it) => ({
        productId: Number(it.productId),
        quantity: Number(it.quantity),
      }))
      .filter((it) => Number.isInteger(it.productId) && it.productId > 0 && it.quantity > 0)
      .slice(0, 50);

    if (items.length === 0) {
      res.status(400).json({ error: 'Seleccioná al menos un producto para pedir.' });
      return;
    }

    const order = await createCustomerOrder({
      customerName: customerName.slice(0, 100),
      customerPhone: customerPhone.slice(0, 40),
      orderType,
      tableOrAddress: tableOrAddress.slice(0, 180),
      notes: notes.slice(0, 500),
      items,
    });

    res.status(201).json({ ok: true, order });
  } catch (error) {
    console.error('POST /api/public/orders failed:', error);
    const msg = error instanceof Error ? error.message : 'No se pudo registrar el pedido.';
    res.status(400).json({ error: msg });
  }
});

// Protected CMS Admin endpoints
app.get('/api/admin/session', requireAdminAuth, (req: AuthRequest, res) => {
  res.json({ isAdmin: true, email: req.user?.email ?? '' });
});

app.get('/api/admin/overview', requireAdminAuth, async (req: AuthRequest, res) => {
  try {
    const overview = await getAdminOverview();
    res.json({ ...overview, adminEmail: req.user?.email ?? '' });
  } catch (error) {
    console.error('GET /api/admin/overview failed:', error);
    res.status(500).json({ error: 'Error cargando el panel administrativo.' });
  }
});

app.put('/api/admin/settings', requireAdminAuth, async (req, res) => {
  try {
    const settings = req.body?.settings as Record<string, unknown> | undefined;
    if (!settings || typeof settings !== 'object') {
      res.status(400).json({ error: 'Formato de configuración inválido.' });
      return;
    }

    const sanitized: Record<string, string> = {};
    for (const [k, v] of Object.entries(settings)) {
      if (typeof v === 'string' && k.length <= 80) {
        sanitized[k] = v;
      }
    }

    await upsertSiteSettings(sanitized);
    res.json({ ok: true });
  } catch (error) {
    console.error('PUT /api/admin/settings failed:', error);
    res.status(500).json({ error: 'No se pudieron guardar los cambios.' });
  }
});

app.post('/api/admin/products', requireAdminAuth, async (req, res) => {
  try {
    const b = req.body as Record<string, unknown>;
    const name = typeof b.name === 'string' ? b.name.trim() : '';
    const category = typeof b.category === 'string' ? b.category.trim() : 'Carta';
    const description = typeof b.description === 'string' ? b.description.trim() : '';
    const price = Number(b.price);

    if (!name || !Number.isFinite(price) || price < 0) {
      res.status(400).json({ error: 'Ingresá nombre y precio válido.' });
      return;
    }

    const saved = await createOrUpdateProduct({
      id: typeof b.id === 'number' ? b.id : undefined,
      name,
      category,
      description,
      price,
      imageUrl: typeof b.imageUrl === 'string' ? b.imageUrl.trim() : '',
      isCustomerVisible: typeof b.isCustomerVisible === 'boolean' ? b.isCustomerVisible : true,
      isAvailable: typeof b.isAvailable === 'boolean' ? b.isAvailable : true,
      manualPriceOverride:
        typeof b.manualPriceOverride === 'boolean' ? b.manualPriceOverride : true,
      sortOrder: typeof b.sortOrder === 'number' ? b.sortOrder : 10,
    });
    res.json({ product: saved });
  } catch (error) {
    console.error('POST /api/admin/products failed:', error);
    res.status(500).json({ error: 'Error guardando el producto.' });
  }
});

app.delete('/api/admin/products/:id', requireAdminAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'ID inválido.' });
      return;
    }
    await deleteProductById(id);
    res.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/admin/products failed:', error);
    res.status(500).json({ error: 'No se pudo eliminar el producto.' });
  }
});

app.post('/api/admin/promos', requireAdminAuth, async (req, res) => {
  try {
    const b = req.body as Record<string, unknown>;
    const title = typeof b.title === 'string' ? b.title.trim() : '';
    const kind = b.kind === 'event' ? 'event' : 'promo';
    const schedule = typeof b.schedule === 'string' ? b.schedule.trim() : '';
    const eventDate = typeof b.eventDate === 'string' ? b.eventDate.trim() : '';
    const description = typeof b.description === 'string' ? b.description.trim() : '';

    if (!title || !schedule) {
      res.status(400).json({ error: 'Ingresá título y horario.' });
      return;
    }

    if (kind === 'event' && !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
      res.status(400).json({ error: 'Los eventos requieren una fecha válida (YYYY-MM-DD).' });
      return;
    }

    const saved = await createOrUpdatePromo({
      id: typeof b.id === 'number' ? b.id : undefined,
      title,
      kind,
      schedule,
      eventDate,
      description,
      badgeText: typeof b.badgeText === 'string' ? b.badgeText.trim() : '',
      isActive: typeof b.isActive === 'boolean' ? b.isActive : true,
    });
    res.json({ promo: saved });
  } catch (error) {
    console.error('POST /api/admin/promos failed:', error);
    res.status(500).json({ error: 'Error guardando promoción o evento.' });
  }
});

app.patch('/api/admin/promos/:id/toggle', requireAdminAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const isActive = Boolean(req.body?.isActive);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'ID inválido.' });
      return;
    }
    const promo = await togglePromoStatus(id, isActive);
    res.json({ promo });
  } catch (error) {
    console.error('PATCH /api/admin/promos/toggle failed:', error);
    res.status(500).json({ error: 'No se pudo cambiar el estado.' });
  }
});

app.delete('/api/admin/promos/:id', requireAdminAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'ID inválido.' });
      return;
    }
    await deletePromoById(id);
    res.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/admin/promos failed:', error);
    res.status(500).json({ error: 'No se pudo eliminar.' });
  }
});

app.post('/api/admin/sync-fudo', requireAdminAuth, async (_req, res) => {
  try {
    const result = await syncFudoNow();
    res.json(result);
  } catch (error) {
    console.error('POST /api/admin/sync-fudo failed:', error);
    res.status(500).json({ error: 'Error ejecutando sincronización Fudo.' });
  }
});

app.post('/api/admin/orders/:id/sync-fudo', requireAdminAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'ID de pedido inválido.' });
      return;
    }
    const order = await retryOrderFudoPush(id);
    res.json({ ok: true, order });
  } catch (error) {
    console.error('POST /api/admin/orders/sync-fudo failed:', error);
    res.status(500).json({ error: 'Error reenviando pedido a Fudo.' });
  }
});

// Automatic 15-minute Fudo background sync when Fudo credentials are configured
if (process.env['FUDO_API_KEY'] && process.env['FUDO_API_SECRET']) {
  setInterval(() => {
    void syncFudoNow().catch((err) => console.error('Scheduled Fudo sync error:', err));
  }, 15 * 60 * 1000);
}

async function startServer() {
  const isProd = process.env['NODE_ENV'] === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  const port = Number(process.env['PORT'] || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`PIPA BAR server running on http://0.0.0.0:${port}`);
  });
}

void startServer();
