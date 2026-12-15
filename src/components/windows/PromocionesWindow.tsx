import { ArrowRight, Calendar, Sparkles } from 'lucide-react';
import type { PromoRecord, WindowId } from '../../types/pipa';

interface PromocionesWindowProps {
  promos: PromoRecord[];
  onOpenWindow: (id: WindowId, e?: React.MouseEvent) => void;
}

function formatEventDateEs(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  const dateObj = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'America/Argentina/Buenos_Aires',
  }).format(dateObj);
}

export function PromocionesWindow({ promos, onOpenWindow }: PromocionesWindowProps) {
  const activeEvents = promos.filter((p) => p.kind === 'event');
  const activePromos = promos.filter((p) => p.kind !== 'event');

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-[#E59826]">
            Promociones Vigentes &amp; Agenda PIPA
          </p>
          <h1 className="font-display mt-1.5 text-3xl font-bold tracking-tight text-white">
            Noches especiales, Happy Hour y eventos.
          </h1>
        </div>
        <button
          type="button"
          onClick={(e) => onOpenWindow('ubicacion', e)}
          className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-xs font-medium text-white hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer sm:self-auto"
        >
          Reservar lugar
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {activeEvents.length === 0 && activePromos.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center text-sm text-white/65">
          No hay promociones ni eventos publicados en este momento.
        </div>
      ) : (
        <div className="space-y-8">
          {activeEvents.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-display text-lg font-semibold text-white">Próximos Eventos</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {activeEvents.map((ev) => {
                  const formattedDate = formatEventDateEs(ev.eventDate);
                  return (
                    <article
                      key={ev.id}
                      className="flex flex-col justify-between rounded-2xl border border-[#E59826]/30 bg-[#E59826]/[0.06] p-6"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-medium capitalize text-[#E59826]">
                            {formattedDate ? `${formattedDate} · ${ev.schedule}` : ev.schedule}
                          </span>
                          <Calendar className="h-4 w-4 text-[#E59826]" />
                        </div>

                        <h3 className="font-display mt-2 text-xl font-semibold text-white">
                          {ev.title}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-white/80">
                          {ev.description}
                        </p>
                      </div>

                      {ev.badgeText && (
                        <div className="mt-4 border-t border-white/10 pt-3 text-xs text-white/60">
                          {ev.badgeText}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {activePromos.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-display text-lg font-semibold text-white">
                Promociones de la Casa
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {activePromos.map((promo) => (
                  <article
                    key={promo.id}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-medium text-[#E59826]">
                          Promoción · {promo.schedule}
                        </span>
                        <Sparkles className="h-4 w-4 text-[#E59826]" />
                      </div>

                      <h3 className="font-display mt-2 text-xl font-semibold text-white">
                        {promo.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-white/75">
                        {promo.description}
                      </p>
                    </div>

                    {promo.badgeText && (
                      <div className="mt-4 border-t border-white/10 pt-3 text-xs text-white/55">
                        {promo.badgeText}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
