import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { IMAGES } from '../data/pipaData';
import type { SectionId } from './Navbar';

interface HeroSectionProps {
  onNavigate: (id: SectionId) => void;
}

export function HeroSection({ onNavigate }: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="inicio" className="relative overflow-hidden border-b border-[#F5EFE6]/10">
      {/* Subtle warm ambient glow behind hero visual */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-[420px] w-[420px] rounded-full bg-[#E59826]/10 blur-[110px]"
      />

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Editorial Headline & Direct Routes */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-7"
          >
            <div>
              <p className="text-xs font-medium tracking-wide text-[#E59826]">
                Rojas, Buenos Aires · Cervecería Artesanal &amp; Patio
              </p>

              <h1 className="font-display mt-4 max-w-xl text-[clamp(2.25rem,4.2vw,3.75rem)] font-bold leading-[1.06] tracking-tight text-[#F5EFE6] [text-wrap:balance]">
                Cerveza artesanal tirada y cocina al fuego en Rojas.
              </h1>

              <p className="mt-5 max-w-lg text-base leading-relaxed text-[#B8AFA3] sm:text-lg">
                Seis canillas de elaboración cuidada, hamburguesas smash, tablas para compartir y
                noches de música en vivo bajo las luces del patio.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('menu')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#E59826] px-6 py-3 text-sm font-semibold text-[#0C0B0A] transition-colors duration-150 hover:bg-[#F59E0B] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E59826]"
                >
                  Explorar Menú
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('precios')}
                  className="inline-flex min-h-[44px] items-center rounded-lg border border-[#F5EFE6]/15 bg-[#1A1714] px-5 py-3 text-sm font-medium text-[#F5EFE6] transition-colors duration-150 hover:border-[#E59826]/50 hover:text-[#E59826] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E59826]"
                >
                  Ver Pizarra de Precios
                </button>
              </div>
            </div>

            <div className="mt-10 border-t border-[#F5EFE6]/10 pt-5 text-xs text-[#A8A095]">
              <span>@pipacerveceria.rojas</span>
              <span aria-hidden="true" className="mx-2.5 text-[#F5EFE6]/25">
                ·
              </span>
              <span>Jueves a Domingos desde las 19:00 hs</span>
              <span aria-hidden="true" className="mx-2.5 text-[#F5EFE6]/25">
                ·
              </span>
              <span>Canillas frescas y recarga de growlers</span>
            </div>
          </motion.div>

          {/* Right Column: Hero Visual Frame */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="relative overflow-hidden rounded-2xl border border-[#F5EFE6]/10 bg-[#1A1714] lg:col-span-5"
          >
            {!imgError ? (
              <img
                src={IMAGES.ipaPint}
                alt="Pinta fría de cerveza artesanal Hazy IPA en la barra de Pipa Cervecería Rojas"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-72 w-full object-cover sm:h-96 lg:h-full lg:min-h-[430px]"
              />
            ) : (
              <div className="flex h-72 w-full flex-col items-center justify-center bg-gradient-to-br from-[#261C12] to-[#13110F] p-8 text-center sm:h-96 lg:h-full">
                <span className="font-display text-2xl font-bold text-[#E59826]">Pipa Cervecería</span>
                <span className="mt-2 text-sm text-[#B8AFA3]">Canillas artesanales en Rojas</span>
              </div>
            )}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0B0A]/90 via-[#0C0B0A]/20 to-transparent"
            />

            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
              <div className="text-xs font-medium text-[#E59826]">
                Canilla destacada · Pinta 500ml
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-4">
                <p className="font-display text-xl font-semibold text-[#F5EFE6]">
                  Pipa Hazy IPA
                </p>
                <span className="font-mono-num text-sm font-medium text-[#E8DFD1]">
                  6.2% ABV · 45 IBU
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-width 4-Column Quick Overview Strip below Hero Split */}
        <div className="mt-10 grid grid-cols-2 divide-y divide-[#F5EFE6]/10 rounded-xl border border-[#F5EFE6]/10 bg-[#13110F] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="p-4 sm:p-5">
            <div className="font-mono-num text-xl font-semibold text-[#F5EFE6]">06 Canillas</div>
            <div className="mt-1 text-xs text-[#A8A095]">Estilos propios y rotativos</div>
          </div>
          <div className="p-4 sm:p-5">
            <div className="font-mono-num text-xl font-semibold text-[#F5EFE6]">Cocina Abierta</div>
            <div className="mt-1 text-xs text-[#A8A095]">Smash burgers y tablas</div>
          </div>
          <div className="p-4 sm:p-5">
            <div className="font-mono-num text-xl font-semibold text-[#F5EFE6]">19:00 – 21:30</div>
            <div className="mt-1 text-xs text-[#A8A095]">Happy Hour jueves y viernes</div>
          </div>
          <div className="p-4 sm:p-5">
            <div className="font-mono-num text-xl font-semibold text-[#F5EFE6]">Patio en Vivo</div>
            <div className="mt-1 text-xs text-[#A8A095]">Acústicos y eventos privados</div>
          </div>
        </div>
      </div>
    </section>
  );
}
