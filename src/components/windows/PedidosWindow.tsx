import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { trackConversion } from '../../lib/analytics';
import { formatARS, type OrderRecord, type ProductRecord, type WindowId } from '../../types/pipa';

interface PedidosWindowProps {
  settings: Record<string, string>;
  products: ProductRecord[];
  cart: Record<number, number>;
  onUpdateCartQty: (productId: number, qty: number) => void;
  onClearCart: () => void;
  onOpenWindow: (id: WindowId, e?: React.MouseEvent) => void;
}

export function PedidosWindow({
  settings,
  products,
  cart,
  onUpdateCartQty,
  onClearCart,
  onOpenWindow,
}: PedidosWindowProps) {
  const orderableProducts = useMemo(
    () => products.filter((p) => p.isCustomerVisible && p.isAvailable),
    [products],
  );
  const categories = useMemo(
    () => ['Todas', ...Array.from(new Set(orderableProducts.map((p) => p.category)))],
    [orderableProducts],
  );

  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [orderType, setOrderType] = useState<'takeaway' | 'table' | 'delivery'>('takeaway');
  const [tableOrAddress, setTableOrAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const filteredProducts =
    selectedCategory === 'Todas'
      ? orderableProducts
      : orderableProducts.filter((p) => p.category === selectedCategory);

  const cartLines = useMemo(() => {
    const prodMap = new Map(orderableProducts.map((p) => [p.id, p]));
    return Object.entries(cart)
      .map(([idStr, qty]) => {
        const prod = prodMap.get(Number(idStr));
        if (!prod || qty <= 0) return null;
        return { product: prod, quantity: qty, lineTotal: prod.price * qty };
      })
      .filter((x): x is { product: ProductRecord; quantity: number; lineTotal: number } => Boolean(x));
  }, [cart, orderableProducts]);

  const totalAmount = useMemo(
    () => cartLines.reduce((acc, line) => acc + line.lineTotal, 0),
    [cartLines],
  );
  const totalCount = useMemo(
    () => cartLines.reduce((acc, line) => acc + line.quantity, 0),
    [cartLines],
  );

  const waPhone = (settings.whatsapp || '5492475400000').replace(/\D/g, '');

  const handleSubmitOrder = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (cartLines.length === 0) {
      setErrorMsg('Elegí al menos un producto de la tienda antes de pedir.');
      return;
    }
    if (customerName.trim().length < 2 || customerPhone.trim().length < 6) {
      setErrorMsg('Ingresá tu nombre y WhatsApp para confirmar el pedido.');
      return;
    }
    if (orderType !== 'takeaway' && tableOrAddress.trim().length < 1) {
      setErrorMsg(
        orderType === 'table'
          ? 'Indicá el número de tu mesa.'
          : 'Indicá tu dirección de entrega en Rojas.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/public/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          orderType,
          tableOrAddress: tableOrAddress.trim(),
          notes: notes.trim(),
          website: honeypot,
          items: cartLines.map((l) => ({
            productId: l.product.id,
            quantity: l.quantity,
          })),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; order?: OrderRecord; error?: string };
      if (!res.ok || !data.order) {
        setErrorMsg(data.error || 'No se pudo procesar tu pedido. Probá nuevamente.');
        return;
      }

      trackConversion(
        'click_iniciar_pedido',
        `Pedido #${data.order.id} (${totalCount} items · ${formatARS(data.order.totalAmount)})`,
      );
      setConfirmedOrder(data.order);
      onClearCart();
      setTableOrAddress('');
      setNotes('');
    } catch {
      setErrorMsg('Error de conexión al enviar tu pedido.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    const orderWaText = `Hola PIPA! Acabo de enviar mi pedido web #${confirmedOrder.id} (${confirmedOrder.items
      .map((i) => `${i.quantity}x ${i.name}`)
      .join(', ')}) por ${formatARS(confirmedOrder.totalAmount)}.`;

    return (
      <div className="mx-auto max-w-2xl space-y-6 py-4">
        <div className="rounded-3xl border border-emerald-500/35 bg-emerald-500/10 p-6 sm:p-8">
          <div className="flex items-center gap-3 text-emerald-300">
            <CheckCircle2 className="h-7 w-7 shrink-0" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider">
                Pedido confirmado · #{confirmedOrder.id}
              </p>
              <h1 className="font-display text-2xl font-bold text-white">
                ¡Gracias, {confirmedOrder.customerName}!
              </h1>
            </div>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-white/80">
            {confirmedOrder.fudoSyncStatus === 'synced_to_fudo'
              ? `Tu pedido ya ingresó directo al sistema Fudo del local (Comanda #${confirmedOrder.fudoOrderId}).`
              : 'Tu pedido quedó registrado en PIPA BAR y lo recibe el equipo del local para prepararlo.'}
          </p>

          <div className="mt-5 divide-y divide-white/10 rounded-2xl border border-white/10 bg-black/35">
            {confirmedOrder.items.map((item) => (
              <div
                key={item.productId}
                className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
              >
                <span className="text-white/90">
                  <strong className="text-[#E59826]">{item.quantity}x</strong> {item.name}
                </span>
                <span className="font-mono-num font-medium text-white">
                  {formatARS(item.lineTotal)}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between px-4 py-3 text-base font-bold text-white">
              <span>Total del pedido</span>
              <span className="font-mono-num text-[#E59826]">
                {formatARS(confirmedOrder.totalAmount)}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setConfirmedOrder(null)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-[#FACC15] via-[#F59E0B] to-[#EA580C] px-5 py-2.5 text-xs font-bold text-[#0C0B0A] hover:brightness-110 cursor-pointer"
            >
              Hacer otro pedido
            </button>
            <a
              href={`https://wa.me/${waPhone}?text=${encodeURIComponent(orderWaText)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackConversion('click_whatsapp', `Seguimiento pedido #${confirmedOrder.id}`)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-medium text-white hover:bg-white/20"
            >
              <MessageCircle className="h-4 w-4 text-emerald-400" />
              Avisar por WhatsApp
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-[#E59826]">
            Tienda Online PIPA · Conectada con Fudo
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-white">
            Elegí tu pedido acá mismo.
          </h1>
          <p className="mt-1.5 text-sm text-white/75">
            Seleccioná los productos disponibles de nuestra tienda, completá tus datos y tocá{' '}
            <strong className="text-white">Listo / Pedir</strong> para enviarlo directo al bar.
          </p>
        </div>

        <button
          type="button"
          onClick={(e) => onOpenWindow('carta', e)}
          className="inline-flex min-h-[38px] items-center gap-1.5 self-start rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-white/85 hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer sm:self-auto"
        >
          <UtensilsCrossed className="h-3.5 w-3.5 text-[#E59826]" />
          Ver carta con fotos
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-black/30 p-1.5">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[34px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#E59826] text-[#0C0B0A] font-semibold'
                  : 'text-white/75 hover:text-white hover:bg-white/5'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Store Products synced from Fudo/SQL */}
        <div className="space-y-3 lg:col-span-7">
          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center text-sm text-white/60">
              No hay productos disponibles en esta categoría.
            </div>
          ) : (
            filteredProducts.map((prod) => {
              const qty = cart[prod.id] || 0;
              return (
                <div
                  key={prod.id}
                  className={`flex items-center justify-between gap-4 rounded-2xl border p-4 transition-colors ${
                    qty > 0
                      ? 'border-[#E59826]/45 bg-[#E59826]/[0.08]'
                      : 'border-white/10 bg-white/[0.04]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {prod.imageUrl ? (
                      <img
                        src={prod.imageUrl}
                        alt={prod.name}
                        referrerPolicy="no-referrer"
                        className="h-14 w-14 shrink-0 rounded-xl object-cover bg-black/40"
                      />
                    ) : (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-black/40 text-[#E59826]/80">
                        <UtensilsCrossed className="h-5 w-5" />
                      </div>
                    )}

                    <div className="min-w-0">
                      <h2 className="font-display truncate text-base font-semibold text-white">
                        {prod.name}
                      </h2>
                      <p className="line-clamp-1 text-xs text-white/60">{prod.description}</p>
                      <p className="font-mono-num mt-1 text-sm font-semibold text-[#E59826]">
                        {formatARS(prod.price)}
                      </p>
                    </div>
                  </div>

                  {qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => onUpdateCartQty(prod.id, 1)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#E59826]/45 bg-[#E59826]/15 px-3.5 py-1.5 text-xs font-semibold text-[#F59E0B] hover:bg-[#E59826] hover:text-[#0C0B0A] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Agregar
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/50 p-1 shrink-0">
                      <button
                        type="button"
                        aria-label={`Quitar una unidad de ${prod.name}`}
                        onClick={() => onUpdateCartQty(prod.id, qty - 1)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="font-mono-num min-w-[22px] text-center text-sm font-bold text-white">
                        {qty}
                      </span>
                      <button
                        type="button"
                        aria-label={`Agregar otra unidad de ${prod.name}`}
                        onClick={() => onUpdateCartQty(prod.id, qty + 1)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#E59826] text-[#0C0B0A] hover:bg-[#F59E0B] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Right: Order Builder & "Listo / Pedir" Checkout */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleSubmitOrder}
            className="sticky top-0 space-y-4 rounded-2xl border border-white/15 bg-black/45 p-5 backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-[#E59826]" />
                <h2 className="font-display text-lg font-semibold text-white">
                  Tu Pedido ({totalCount})
                </h2>
              </div>
              {cartLines.length > 0 && (
                <button
                  type="button"
                  onClick={onClearCart}
                  className="inline-flex items-center gap-1 text-xs text-white/55 hover:text-red-300 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Vaciar
                </button>
              )}
            </div>

            {cartLines.length === 0 ? (
              <p className="rounded-xl border border-dashed border-white/10 py-6 text-center text-xs text-white/55">
                Todavía no sumaste productos. Tocá <strong>+ Agregar</strong> en la lista.
              </p>
            ) : (
              <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                {cartLines.map((line) => (
                  <div
                    key={line.product.id}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="truncate text-white/85">
                      <strong className="text-[#E59826]">{line.quantity}x</strong> {line.product.name}
                    </span>
                    <span className="font-mono-num font-medium text-white shrink-0">
                      {formatARS(line.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between border-t border-white/10 pt-3 text-base font-bold">
              <span className="text-white">Total</span>
              <span className="font-mono-num text-lg text-[#E59826]">{formatARS(totalAmount)}</span>
            </div>

            {/* Honeypot anti-spam */}
            <div className="hidden" aria-hidden="true">
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div className="space-y-3 pt-1">
              <div>
                <label className="block text-xs font-medium text-white/80">Modalidad</label>
                <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'takeaway', label: 'Retiro local' },
                      { id: 'table', label: 'En mesa' },
                      { id: 'delivery', label: 'Delivery' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setOrderType(opt.id)}
                      className={`min-h-[34px] rounded-xl border px-2 py-1.5 text-[11px] font-medium cursor-pointer ${
                        orderType === opt.id
                          ? 'border-[#E59826] bg-[#E59826]/20 text-[#F59E0B] font-semibold'
                          : 'border-white/15 bg-black/40 text-white/75'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Tu nombre"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#E59826] focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  placeholder="WhatsApp (ej. 2475...)"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#E59826] focus:outline-none"
                />
              </div>

              {orderType !== 'takeaway' && (
                <input
                  type="text"
                  required
                  placeholder={
                    orderType === 'table'
                      ? 'Número de mesa (ej. Mesa 4 patio)'
                      : 'Dirección de entrega en Rojas'
                  }
                  value={tableOrAddress}
                  onChange={(e) => setTableOrAddress(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#E59826] focus:outline-none"
                />
              )}

              <input
                type="text"
                placeholder="Aclaraciones (opcional: sin cebolla, bien fría...)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#E59826] focus:outline-none"
              />
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs font-medium text-red-400">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || cartLines.length === 0}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FACC15] via-[#F59E0B] to-[#EA580C] px-5 py-2.5 text-sm font-bold text-[#0C0B0A] shadow-lg transition-all hover:brightness-110 disabled:opacity-45 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              {submitting ? 'Enviando a Fudo...' : 'Listo / Pedir'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
