import { Beer, Plus, Minus, ShoppingBag, Sparkles, UtensilsCrossed, Wine, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { formatARS, MENU_ITEMS, type MenuCategory, type MenuItem } from '../data/pipaData';

type FilterTab = 'all' | MenuCategory;

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'Todo el Menú' },
  { id: 'cocina', label: 'Cocina & Burgers' },
  { id: 'picar', label: 'Para Picar' },
  { id: 'birras', label: 'Birras' },
  { id: 'tragos', label: 'Tragos' },
];

function MenuCardVisual({ item }: { item: MenuItem }) {
  const [failed, setFailed] = useState(false);

  if (item.image && !failed) {
    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#13110F]">
        <img
          src={item.image}
          alt={item.name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A1714]/70 via-transparent to-transparent"
        />
      </div>
    );
  }

  const Icon =
    item.category === 'birras'
      ? Beer
      : item.category === 'tragos'
        ? Wine
        : item.category === 'picar'
          ? Sparkles
          : UtensilsCrossed;

  return (
    <div
      className="relative flex aspect-[4/3] w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#1F1A15] via-[#171411] to-[#110F0D] p-5"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-8 h-36 w-36 rounded-full opacity-20 blur-2xl"
        style={{ backgroundColor: item.accentTint }}
      />
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[#A8A095]">{item.categoryLabel}</span>
        <Icon className="h-5 w-5 text-[#E59826]/80" />
      </div>

      <div>
        <div className="font-display text-2xl font-bold leading-tight text-[#F5EFE6]/90">
          {item.name}
        </div>
        <div className="mt-2 h-px w-12 bg-[#E59826]/60" />
      </div>
    </div>
  );
}

export function MenuSection() {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [tableCart, setTableCart] = useState<Record<string, number>>({});
  const [showSummary, setShowSummary] = useState(false);

  const filteredItems =
    activeFilter === 'all'
      ? MENU_ITEMS
      : MENU_ITEMS.filter((item) => item.category === activeFilter);

  const updateQty = (id: string, delta: number) => {
    setTableCart((prev) => {
      const nextQty = (prev[id] ?? 0) + delta;
      if (nextQty <= 0) {
        const rest = { ...prev };
        delete rest[id];
        return rest;
      }
      return { ...prev, [id]: nextQty };
    });
  };

  const totalCount = Object.values(tableCart).reduce((acc, qty) => acc + qty, 0);
  const totalAmount = Object.entries(tableCart).reduce((acc, [id, qty]) => {
    const found = MENU_ITEMS.find((m) => m.id === id);
    return acc + (found ? found.price * qty : 0);
  }, 0);

  return (
    <section id="menu" className="border-b border-[#F5EFE6]/10 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-wide text-[#E59826]">01. Carta &amp; Cocina</p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#F5EFE6] sm:text-4xl [text-wrap:balance]">
              Menú pensado para acompañar la pinta.
            </h2>
          </div>

          {/* Interactive Table Estimator Trigger */}
          {totalCount > 0 && (
            <button
              type="button"
              onClick={() => setShowSummary((prev) => !prev)}
              className="inline-flex min-h-[42px] items-center gap-2.5 self-start rounded-lg border border-[#E59826]/40 bg-[#E59826]/10 px-4 py-2 text-xs font-semibold text-[#E59826] transition-colors hover:bg-[#E59826]/20 whitespace-nowrap shrink-0 cursor-pointer md:self-auto"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Tu Mesa ({totalCount})</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">{formatARS(totalAmount)}</span>
            </button>
          )}
        </div>

        {/* Interactive Filter Tabs */}
        <div
          role="tablist"
          aria-label="Categorías del menú"
          className="mt-8 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#F5EFE6]/10 bg-[#13110F] p-1.5 sm:inline-flex"
        >
          {FILTER_TABS.map((tab) => {
            const isSelected = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => setActiveFilter(tab.id)}
                className={`min-h-[38px] rounded-lg px-4 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#E59826] text-[#0C0B0A] font-semibold'
                    : 'text-[#B8AFA3] hover:text-[#F5EFE6]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Optional Live Table Calculator Panel */}
        <AnimatePresence>
          {showSummary && totalCount > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mt-6 rounded-xl border border-[#E59826]/30 bg-[#161310] p-5"
            >
              <div className="flex items-center justify-between gap-4 border-b border-[#F5EFE6]/10 pb-3">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#F5EFE6]">
                    Resumen estimado de mesa
                  </h3>
                  <p className="text-xs text-[#A8A095]">
                    Referencia rápida para calcular gastos entre amigos antes de pedir en barra.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTableCart({});
                    setShowSummary(false);
                  }}
                  className="text-xs font-medium text-[#A8A095] underline-offset-4 hover:text-[#F5EFE6] hover:underline cursor-pointer"
                >
                  Limpiar
                </button>
              </div>

              <div className="mt-4 space-y-2.5">
                {Object.entries(tableCart).map(([id, qty]) => {
                  const item = MENU_ITEMS.find((m) => m.id === id);
                  if (!item) return null;
                  return (
                    <div key={id} className="flex items-center justify-between gap-4 text-sm">
                      <span className="text-[#E8DFD1]">{item.name}</span>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center rounded-md border border-[#F5EFE6]/15 bg-[#0C0B0A]">
                          <button
                            type="button"
                            onClick={() => updateQty(id, -1)}
                            aria-label={`Quitar uno de ${item.name}`}
                            className="p-1.5 text-[#B8AFA3] hover:text-[#F5EFE6] cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="font-mono-num px-2 text-xs text-[#F5EFE6]">{qty}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(id, 1)}
                            aria-label={`Sumar uno de ${item.name}`}
                            className="p-1.5 text-[#B8AFA3] hover:text-[#F5EFE6] cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="font-mono-num w-20 text-right font-medium text-[#F5EFE6]">
                          {formatARS(item.price * qty)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#F5EFE6]/10 pt-3">
                <span className="text-xs text-[#A8A095]">Total aproximado</span>
                <span className="font-mono-num text-lg font-semibold text-[#E59826]">
                  {formatARS(totalAmount)}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 3-Column Uniform Menu Grid */}
        <motion.div layout className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const qty = tableCart[item.id] ?? 0;
            return (
              <motion.article
                layout
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#F5EFE6]/10 bg-[#1A1714] transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#F5EFE6]/20"
              >
                <button
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className="text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E59826] cursor-pointer"
                >
                  <MenuCardVisual item={item} />
                </button>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-display text-lg font-semibold text-[#F5EFE6]">
                        {item.name}
                      </h3>
                      <span className="font-mono-num text-base font-semibold text-[#E59826] shrink-0">
                        {formatARS(item.price)}
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs text-[#A8A095]">{item.meta}</p>

                    <p className="mt-3 text-sm leading-relaxed text-[#C8BFB3]">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#F5EFE6]/8 pt-4">
                    <button
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      className="text-xs font-medium text-[#B8AFA3] underline-offset-4 transition-colors hover:text-[#F5EFE6] hover:underline cursor-pointer"
                    >
                      Ver maridaje
                    </button>

                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, 1)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#F5EFE6]/15 bg-[#13110F] px-3 py-1.5 text-xs font-medium text-[#F5EFE6] transition-colors hover:border-[#E59826]/50 hover:text-[#E59826] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Sumar a mesa
                      </button>
                    ) : (
                      <div className="flex items-center gap-1 rounded-lg border border-[#E59826]/40 bg-[#E59826]/10 p-0.5">
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, -1)}
                          aria-label={`Restar ${item.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-md text-[#E59826] hover:bg-[#E59826]/20 cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="font-mono-num min-w-[1.5rem] text-center text-xs font-semibold text-[#F5EFE6]">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, 1)}
                          aria-label={`Agregar otro ${item.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-md text-[#E59826] hover:bg-[#E59826]/20 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </div>

      {/* Item Quick-View & Pairing Modal */}
      <AnimatePresence>
        {selectedItem && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-item-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setSelectedItem(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md overflow-hidden rounded-2xl border border-[#F5EFE6]/15 bg-[#1A1714]"
            >
              <MenuCardVisual item={selectedItem} />

              <div className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#E59826]">
                      {selectedItem.categoryLabel} · {selectedItem.meta}
                    </p>
                    <h3
                      id="modal-item-title"
                      className="font-display mt-1 text-2xl font-bold text-[#F5EFE6]"
                    >
                      {selectedItem.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedItem(null)}
                    aria-label="Cerrar detalle"
                    className="rounded-lg p-1.5 text-[#A8A095] hover:bg-[#0C0B0A] hover:text-[#F5EFE6] cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#C8BFB3]">
                  {selectedItem.description}
                </p>

                <div className="mt-5 rounded-xl border border-[#F5EFE6]/10 bg-[#13110F] p-4">
                  <div className="text-xs font-medium text-[#A8A095]">Maridaje sugerido</div>
                  <div className="mt-1 text-sm font-medium text-[#F5EFE6]">
                    {selectedItem.pairing}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between gap-4">
                  <span className="font-mono-num text-xl font-bold text-[#E59826]">
                    {formatARS(selectedItem.price)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      updateQty(selectedItem.id, 1);
                      setSelectedItem(null);
                    }}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#E59826] px-5 py-2.5 text-sm font-semibold text-[#0C0B0A] transition-colors hover:bg-[#F59E0B] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    Sumar a la mesa
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
