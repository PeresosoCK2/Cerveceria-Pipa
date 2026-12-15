import { ArrowRight, Beer, Plus, UtensilsCrossed } from 'lucide-react';
import { useEffect, useState } from 'react';
import { trackConversion } from '../../lib/analytics';
import { formatARS, type ProductRecord, type WindowId } from '../../types/pipa';

interface CartaWindowProps {
  products: ProductRecord[];
  fudoStatus: string;
  cart?: Record<number, number>;
  onAddToCart?: (productId: number) => void;
  onOpenWindow: (id: WindowId, e?: React.MouseEvent) => void;
}

export function CartaWindow({
  products,
  fudoStatus,
  cart = {},
  onAddToCart,
  onOpenWindow,
}: CartaWindowProps) {
  const visibleProducts = products.filter((p) => p.isCustomerVisible);
  const categories = ['Todas', ...Array.from(new Set(visibleProducts.map((p) => p.category)))];
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  useEffect(() => {
    trackConversion('view_carta', 'Ventana Carta abierta');
  }, []);

  const filtered =
    selectedCategory === 'Todas'
      ? visibleProducts
      : visibleProducts.filter((p) => p.category === selectedCategory);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-[#E59826]">
            Carta &amp; Canillas Jabalina Brewing Company ({fudoStatus === 'connected' ? 'Sincronizado con Fudo' : 'Catálogo SQL'})
          </p>
          <h1 className="font-display mt-1.5 text-3xl font-bold tracking-tight text-white">
            Bebidas tiradas y cocina de la casa.
          </h1>
        </div>

        <button
          type="button"
          onClick={(e) => onOpenWindow('pedidos', e)}
          className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-xl bg-[#E59826] px-4 py-2 text-xs font-semibold text-[#0C0B0A] transition-colors hover:bg-[#F59E0B] whitespace-nowrap shrink-0 cursor-pointer sm:self-auto"
        >
          Ir a Pedidos
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Category Filter Buttons */}
      <div
        role="tablist"
        aria-label="Categorías de la carta"
        className="flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-black/30 p-1.5"
      >
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-10 text-center text-sm text-white/60">
          No hay productos visibles en esta categoría por el momento.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const hasImage = Boolean(item.imageUrl) && !failedImages[item.id];
            return (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] transition-transform duration-200 hover:-translate-y-0.5 hover:border-white/20"
              >
                {hasImage ? (
                  <div className="aspect-[4/3] w-full overflow-hidden bg-black/40">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((prev) => ({ ...prev, [item.id]: true }))}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[4/3] w-full flex-col justify-between bg-gradient-to-br from-white/[0.06] to-black/40 p-4">
                    <span className="text-xs text-white/55">{item.category}</span>
                    {item.category.toLowerCase().includes('cerveza') ? (
                      <Beer className="h-7 w-7 text-[#E59826]/70" />
                    ) : (
                      <UtensilsCrossed className="h-7 w-7 text-[#E59826]/70" />
                    )}
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="font-display text-lg font-semibold text-white">
                        {item.name}
                      </h2>
                      <span className="font-mono-num text-base font-semibold text-[#E59826] shrink-0">
                        {formatARS(item.price)}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-white/50">
                      {item.category}
                      {!item.isAvailable ? ' · Sin stock momentáneo' : ''}
                    </p>

                    <p className="mt-2.5 text-sm leading-relaxed text-white/75">
                      {item.description}
                    </p>
                  </div>

                  {onAddToCart && item.isAvailable && (
                    <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                      <span className="text-xs text-white/60">
                        {cart[item.id] ? `En tu pedido: ${cart[item.id]}` : 'Disponible para pedir'}
                      </span>
                      <button
                        type="button"
                        onClick={() => onAddToCart(item.id)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#E59826]/45 bg-[#E59826]/15 px-3 py-1 text-xs font-semibold text-[#F59E0B] hover:bg-[#E59826] hover:text-[#0C0B0A] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Pedir
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
