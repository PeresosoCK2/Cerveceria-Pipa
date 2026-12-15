// Supabase Edge Function: sync-fudo
// Schedule via pg_cron every 15 minutes: */15 * * * *
// Auto-renews Fudo API token every 24h and upserts products, sales, and events_stats.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const FUDO_BASE_URL = Deno.env.get('FUDO_BASE_URL') ?? 'https://api.fu.do/v1alpha1';
const FUDO_API_KEY = Deno.env.get('FUDO_API_KEY') ?? '';
const FUDO_API_SECRET = Deno.env.get('FUDO_API_SECRET') ?? '';

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getFudoToken(): Promise<string> {
  const now = Date.now();
  if (cachedToken && cachedToken.expiresAt > now + 60_000) {
    return cachedToken.token;
  }

  const res = await fetch(`${FUDO_BASE_URL}/auth`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apiKey: FUDO_API_KEY, apiSecret: FUDO_API_SECRET }),
  });

  if (!res.ok) {
    throw new Error(`Fudo auth failed: ${res.status}`);
  }

  const data = await res.json();
  cachedToken = {
    token: data.token,
    expiresAt: now + 24 * 60 * 60 * 1000,
  };
  return cachedToken.token;
}

Deno.serve(async () => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const token = await getFudoToken();
    const headers = { Authorization: `Bearer ${token}`, Accept: 'application/json' };

    const [prodRes, salesRes] = await Promise.all([
      fetch(`${FUDO_BASE_URL}/products`, { headers }),
      fetch(`${FUDO_BASE_URL}/sales?page[size]=50`, { headers }),
    ]);

    const prodJson = await prodRes.json();
    const productRows = (prodJson.data ?? []).map((item: any) => ({
      external_id: `fudo-${item.id}`,
      name: item.attributes?.name ?? 'Producto',
      category: item.attributes?.categoryName ?? 'Carta',
      price: Math.round(Number(item.attributes?.price ?? 0)),
      is_customer_visible: item.attributes?.active !== false && item.attributes?.sellAlone !== false,
      is_available: item.attributes?.active !== false,
      fudo_synced: true,
      updated_at: new Date().toISOString(),
    }));

    if (productRows.length > 0) {
      await supabase.from('products').upsert(productRows, { onConflict: 'external_id' });
    }

    const salesJson = await salesRes.json();
    let totalSalesToday = 0;
    const tally: Record<string, number> = {};

    const saleRows = (salesJson.data ?? []).map((s: any) => {
      const total = Math.round(Number(s.attributes?.total ?? 0));
      totalSalesToday += total;
      const items = s.attributes?.items ?? [];
      for (const it of items) {
        const name = it.name ?? 'Consumición';
        tally[name] = (tally[name] ?? 0) + Number(it.quantity ?? 1);
      }
      return {
        external_sale_id: `fudo-sale-${s.id}`,
        product_name: items[0]?.name ?? 'Consumición',
        quantity: Number(items[0]?.quantity ?? 1),
        total_amount: total,
        sold_at: s.attributes?.createdAt ?? new Date().toISOString(),
      };
    });

    if (saleRows.length > 0) {
      await supabase.from('sales').upsert(saleRows, { onConflict: 'external_sale_id' });
    }

    const top = Object.entries(tally).sort((a, b) => b[1] - a[1])[0];
    const today = new Date().toISOString().slice(0, 10);
    await supabase.from('events_stats').upsert(
      {
        stat_date: today,
        top_product_name: top?.[0] ?? 'Sin ventas hoy',
        top_product_qty: top?.[1] ?? 0,
        total_sales_today: totalSalesToday,
        orders_count_today: saleRows.length,
        source: 'fudo',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'stat_date' },
    );

    return new Response(JSON.stringify({ ok: true, products: productRows.length, sales: saleRows.length }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: String(err) }), { status: 500 });
  }
});
