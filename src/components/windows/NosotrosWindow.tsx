import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import type { WindowId } from '../../types/pipa';

interface NosotrosWindowProps {
  settings: Record<string, string>;
  onOpenWindow: (id: WindowId, e?: React.MouseEvent) => void;
}

export function NosotrosWindow({ settings, onOpenWindow }: NosotrosWindowProps) {
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const differentials = (settings.nosotros_differentials || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  const photos = (settings.nosotros_photos || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="space-y-8">
      <div className="max-w-2xl">
        <p className="text-xs font-medium tracking-wide text-[#E59826]">
          PIPA · Rojas, Buenos Aires
        </p>
        <h1 className="font-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
          {settings.nosotros_title || 'Nuestra historia en Rojas'}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-white/80">
          {settings.nosotros_story}
        </p>
      </div>

      {/* Philosophy & Differentials */}
      <div className="grid gap-6 md:grid-cols-12">
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 md:col-span-6">
          <h2 className="font-display text-lg font-semibold text-white">Nuestra filosofía</h2>
          <p className="mt-3 text-sm leading-relaxed text-white/75">
            {settings.nosotros_philosophy}
          </p>
          <p className="mt-4 text-xs font-medium text-[#E59826]">
            Canillas seleccionadas · Jabalina Brewing Company
          </p>
          <p className="mt-1 text-xs text-white/50">
            Dirección confirmada: {settings.address || 'Av. J. P. Tormey 580, Rojas, Buenos Aires'}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 md:col-span-6">
          <h2 className="font-display text-lg font-semibold text-white">Qué nos hace distintos</h2>
          <ul className="mt-3 space-y-2.5 text-sm text-white/80">
            {differentials.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span aria-hidden="true" className="mt-0.5 text-[#E59826]">
                  —
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Place Photos */}
      {photos.length > 0 && (
        <div>
          <h2 className="font-display text-lg font-semibold text-white">El espacio</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {photos.map((url, idx) => (
              <div
                key={`${url}-${idx}`}
                className="overflow-hidden rounded-2xl border border-white/10 bg-black/30"
              >
                {!failedImages[idx] ? (
                  <img
                    src={url}
                    alt={`Espacio de PIPA BAR en Rojas (${idx + 1})`}
                    referrerPolicy="no-referrer"
                    onError={() => setFailedImages((prev) => ({ ...prev, [idx]: true }))}
                    className="aspect-[16/10] w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[16/10] items-center justify-center bg-white/[0.03] p-6 text-xs text-white/50">
                    Imagen del local lista para reemplazar desde el CMS
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Next Stacked Projection Action */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
        <p className="text-xs text-white/60">
          Seguí navegando apilando la siguiente ventana al frente.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={(e) => onOpenWindow('carta', e)}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#E59826] px-5 py-2 text-xs font-semibold text-[#0C0B0A] transition-colors hover:bg-[#F59E0B] cursor-pointer"
          >
            Proyectar Carta
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={(e) => onOpenWindow('experiencia', e)}
            className="inline-flex min-h-[42px] items-center rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/10 cursor-pointer"
          >
            Ver Experiencia
          </button>
        </div>
      </div>
    </div>
  );
}
