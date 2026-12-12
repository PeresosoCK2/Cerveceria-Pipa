import { Calendar, ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { EVENTS_LIST, IMAGES } from '../data/pipaData';

interface EventsSectionProps {
  onSelectEventInquiry: (eventTitle: string) => void;
}

export function EventsSection({ onSelectEventInquiry }: EventsSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="eventos" className="border-b border-[#F5EFE6]/10 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-xl">
          <p className="text-xs font-medium tracking-wide text-[#E59826]">
            03. Agenda &amp; Eventos
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#F5EFE6] sm:text-4xl [text-wrap:balance]">
            Noches de patio, música en vivo y festejos privados.
          </h2>
        </div>

        {/* Featured Patio Atmosphere Banner */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mt-8 grid items-stretch overflow-hidden rounded-2xl border border-[#F5EFE6]/10 bg-[#1A1714] lg:grid-cols-12"
        >
          <div className="relative lg:col-span-7">
            {!imgError ? (
              <img
                src={IMAGES.eventosPatio}
                alt="Patio cervecero con luces cálidas y música acústica en vivo"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-64 w-full object-cover sm:h-80 lg:h-full lg:min-h-[360px]"
              />
            ) : (
              <div className="flex h-64 w-full flex-col items-center justify-center bg-gradient-to-br from-[#231B13] to-[#12100E] p-8 text-center lg:h-full">
                <Calendar className="h-8 w-8 text-[#E59826]" />
                <p className="font-display mt-3 text-xl font-bold text-[#F5EFE6]">
                  Patio Cervecero Pipa
                </p>
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A1714]/80 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#1A1714]/60"
            />
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-[#E59826]">
                Patio abierto · Rojas, Buenos Aires
              </p>
              <h3 className="font-display mt-2 text-2xl font-bold text-[#F5EFE6]">
                ¿Armamos tu cumpleaños o despedida en Pipa?
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#C8BFB3]">
                Reservamos mesas largas para grupos, armamos menú cerrado de burgers o picadas y
                también contamos con servicio de chopera para eventos afuera del bar.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#F5EFE6]/10 pt-5">
              <span className="text-xs text-[#A8A095]">Capacidad de 10 a 60 invitados</span>
              <button
                type="button"
                onClick={() => onSelectEventInquiry('Evento Privado / Cumpleaños')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#E59826] px-4 py-2 text-xs font-semibold text-[#0C0B0A] transition-colors hover:bg-[#F59E0B] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Consultar Fecha
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.div>

        {/* 3 Event Format Cards */}
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {EVENTS_LIST.map((ev) => (
            <article
              key={ev.id}
              className="flex flex-col justify-between rounded-xl border border-[#F5EFE6]/10 bg-[#161310] p-6 transition-colors hover:border-[#F5EFE6]/20"
            >
              <div>
                <div className="text-xs font-medium text-[#E59826]">
                  {ev.dayLabel} · {ev.timeLabel}
                </div>
                <h3 className="font-display mt-2 text-xl font-semibold text-[#F5EFE6]">
                  {ev.title}
                </h3>
                <p className="mt-1 text-xs text-[#A8A095]">{ev.format}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#C8BFB3]">{ev.description}</p>

                <ul className="mt-4 space-y-1.5 border-t border-[#F5EFE6]/8 pt-4 text-xs text-[#B8AFA3]">
                  {ev.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span aria-hidden="true" className="text-[#E59826]">
                        —
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectEventInquiry(ev.title)}
                className="mt-6 inline-flex min-h-[40px] w-full items-center justify-center rounded-lg border border-[#F5EFE6]/15 bg-[#1A1714] px-4 py-2 text-xs font-medium text-[#F5EFE6] transition-colors hover:border-[#E59826]/50 hover:text-[#E59826] cursor-pointer"
              >
                Reservar para este evento
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
