import { motion } from 'motion/react';
import { useState } from 'react';
import { formatARS, HAPPY_HOUR_COMBOS, TAP_PRICES } from '../data/pipaData';

type PriceTab = 'canillas' | 'combos';

export function PricesSection() {
  const [activeTab, setActiveTab] = useState<PriceTab>('canillas');

  return (
    <section id="precios" className="border-b border-[#F5EFE6]/10 bg-[#100E0C] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-wide text-[#E59826]">
              02. Pizarra de Precios
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#F5EFE6] sm:text-4xl [text-wrap:balance]">
              Canillas del día, pintas y promos de patio.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Secciones de pizarra de precios"
            className="inline-flex self-start rounded-xl border border-[#F5EFE6]/10 bg-[#1A1714] p-1.5 md:self-auto"
          >
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === 'canillas'}
              onClick={() => setActiveTab('canillas')}
              className={`min-h-[38px] rounded-lg px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'canillas'
                  ? 'bg-[#E59826] text-[#0C0B0A] font-semibold'
                  : 'text-[#B8AFA3] hover:text-[#F5EFE6]'
              }`}
            >
              Canillas Tiradas
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === 'combos'}
              onClick={() => setActiveTab('combos')}
              className={`min-h-[38px] rounded-lg px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'combos'
                  ? 'bg-[#E59826] text-[#0C0B0A] font-semibold'
                  : 'text-[#B8AFA3] hover:text-[#F5EFE6]'
              }`}
            >
              Happy Hour &amp; Combos
            </button>
          </div>
        </div>

        {activeTab === 'canillas' ? (
          <motion.div
            key="canillas"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="mt-8 overflow-hidden rounded-2xl border border-[#F5EFE6]/10 bg-[#161310]"
          >
            {/* Desktop Header Row */}
            <div className="hidden grid-cols-12 items-center border-b border-[#F5EFE6]/10 px-6 py-3.5 text-xs font-medium text-[#A8A095] md:grid">
              <div className="col-span-5">Canilla &amp; Estilo</div>
              <div className="col-span-2">Perfil (ABV / IBU)</div>
              <div className="col-span-2 text-right">1/2 Pinta</div>
              <div className="col-span-1 text-right">Pinta</div>
              <div className="col-span-2 text-right">Growler 1.9L</div>
            </div>

            <div className="divide-y divide-[#F5EFE6]/8">
              {TAP_PRICES.map((beer) => {
                const ibuPercent = Math.min(100, Math.round((beer.ibu / 60) * 100));
                return (
                  <div
                    key={beer.tapNumber}
                    className="grid grid-cols-1 gap-4 px-5 py-5 transition-colors hover:bg-[#1D1915] sm:px-6 md:grid-cols-12 md:items-center"
                  >
                    <div className="md:col-span-5">
                      <div className="flex items-start gap-3.5">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-3.5 w-3.5 shrink-0 rounded-sm border border-white/15"
                          style={{ backgroundColor: beer.srmColor }}
                        />
                        <div>
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className="font-mono-num text-xs text-[#E59826]">
                              #{beer.tapNumber}
                            </span>
                            <h3 className="font-display text-lg font-semibold text-[#F5EFE6]">
                              {beer.name}
                            </h3>
                            <span className="text-xs text-[#A8A095]">· {beer.style}</span>
                          </div>
                          <p className="mt-1 text-sm text-[#B8AFA3]">{beer.notes}</p>
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <div className="font-mono-num text-xs text-[#E8DFD1]">
                        {beer.abv} ABV · {beer.ibu} IBU
                      </div>
                      <div
                        aria-label={`Amargor ${beer.ibu} IBU`}
                        className="mt-2 h-1.5 w-28 overflow-hidden rounded-full bg-[#2A2520]"
                      >
                        <div
                          className="h-full rounded-full bg-[#E59826]"
                          style={{ width: `${ibuPercent}%` }}
                        />
                      </div>
                    </div>

                    {/* Responsive Pricing Columns */}
                    <div className="grid grid-cols-3 gap-2 border-t border-[#F5EFE6]/8 pt-3 md:col-span-5 md:grid-cols-5 md:items-center md:border-t-0 md:pt-0">
                      <div className="md:col-span-2 md:text-right">
                        <div className="text-[11px] text-[#A8A095] md:hidden">1/2 Pinta</div>
                        <div className="font-mono-num text-sm text-[#D6CFC5]">
                          {formatARS(beer.halfPint)}
                        </div>
                      </div>
                      <div className="md:col-span-1 md:text-right">
                        <div className="text-[11px] text-[#A8A095] md:hidden">Pinta</div>
                        <div className="font-mono-num text-base font-semibold text-[#E59826]">
                          {formatARS(beer.pint)}
                        </div>
                      </div>
                      <div className="text-right md:col-span-2">
                        <div className="text-[11px] text-[#A8A095] md:hidden">Growler 1.9L</div>
                        <div className="font-mono-num text-sm text-[#D6CFC5]">
                          {formatARS(beer.growler)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="combos"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="mt-8 grid gap-5 sm:grid-cols-2"
          >
            {HAPPY_HOUR_COMBOS.map((combo) => (
              <div
                key={combo.id}
                className="flex flex-col justify-between rounded-2xl border border-[#F5EFE6]/10 bg-[#161310] p-6 transition-colors hover:border-[#E59826]/35"
              >
                <div>
                  <p className="text-xs font-medium text-[#E59826]">{combo.schedule}</p>
                  <h3 className="font-display mt-2 text-xl font-semibold text-[#F5EFE6]">
                    {combo.name}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#B8AFA3]">{combo.details}</p>
                </div>

                <div className="mt-6 flex items-baseline justify-between border-t border-[#F5EFE6]/10 pt-4">
                  <span className="text-xs text-[#A8A095]">Precio vigente en barra</span>
                  <div className="flex items-baseline gap-2.5">
                    {combo.regularPrice && (
                      <span className="font-mono-num text-sm text-[#857D73] line-through">
                        {formatARS(combo.regularPrice)}
                      </span>
                    )}
                    <span className="font-mono-num text-xl font-bold text-[#E59826]">
                      {formatARS(combo.price)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}
