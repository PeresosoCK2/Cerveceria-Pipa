import { Check, Copy, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState, type FormEvent } from 'react';

interface ReservationModalProps {
  isOpen: boolean;
  initialTopic: string;
  onClose: () => void;
}

export function ReservationModal({ isOpen, initialTopic, onClose }: ReservationModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('Viernes 21:00 hs');
  const [guests, setGuests] = useState('4');
  const [topic, setTopic] = useState(initialTopic || 'Mesa en Patio');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTopic(initialTopic || 'Mesa en Patio');
      setSubmitted(false);
      setError('');
      setCopied(false);
    }
  }, [isOpen, initialTopic]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || phone.trim().length < 6) {
      setError('Ingresá tu nombre y un teléfono de contacto válido.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  const summaryText = `Hola Pipa Cervecería! Soy ${name}. Quiero consultar por: ${topic} (${guests} personas, ${date}). Tel: ${phone}.${
    notes.trim() ? ` Notas: ${notes.trim()}` : ''
  }`;

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reserve-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#F5EFE6]/15 bg-[#161310] p-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#F5EFE6]/10 pb-4">
              <div>
                <p className="text-xs font-medium text-[#E59826]">Pipa Cervecería · Rojas</p>
                <h3
                  id="reserve-modal-title"
                  className="font-display mt-1 text-2xl font-bold text-[#F5EFE6]"
                >
                  {submitted ? 'Solicitud lista' : 'Reservar mesa o evento'}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar ventana"
                className="rounded-lg p-1.5 text-[#A8A095] hover:bg-[#0C0B0A] hover:text-[#F5EFE6] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {submitted ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-xl border border-[#E59826]/30 bg-[#E59826]/10 p-4">
                  <p className="text-sm font-medium text-[#F5EFE6]">
                    ¡Gracias, {name}! Tu consulta quedó registrada para la presentación.
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#C8BFB3]">
                    {topic} · {guests} personas · {date}
                  </p>
                </div>

                <div className="rounded-xl border border-[#F5EFE6]/10 bg-[#0C0B0A] p-3.5 text-xs leading-relaxed text-[#B8AFA3]">
                  {summaryText}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#F5EFE6]/15 bg-[#1A1714] px-4 py-2 text-xs font-medium text-[#F5EFE6] hover:border-[#E59826]/50 cursor-pointer"
                  >
                    {copied ? <Check className="h-4 w-4 text-[#E59826]" /> : <Copy className="h-4 w-4" />}
                    {copied ? 'Mensaje copiado' : 'Copiar para WhatsApp'}
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[42px] rounded-lg bg-[#E59826] px-5 py-2 text-xs font-semibold text-[#0C0B0A] hover:bg-[#F59E0B] cursor-pointer"
                  >
                    Listo
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="res-topic" className="block text-xs font-medium text-[#C8BFB3]">
                    Motivo o sector
                  </label>
                  <select
                    id="res-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#F5EFE6]/15 bg-[#0C0B0A] px-3.5 py-2.5 text-sm text-[#F5EFE6] focus:border-[#E59826] focus:outline-none"
                  >
                    <option value="Mesa en Patio">Mesa en Patio</option>
                    <option value="Mesa en Salón">Mesa en Salón / Barra</option>
                    <option value="Viernes Acústicos en el Patio">Viernes Acústicos en el Patio</option>
                    <option value="Jueves de After & Vinilos">Jueves de After &amp; Vinilos</option>
                    <option value="Evento Privado / Cumpleaños">Evento Privado / Cumpleaños</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="res-name" className="block text-xs font-medium text-[#C8BFB3]">
                      Tu nombre
                    </label>
                    <input
                      id="res-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ej. Lucas"
                      className="mt-1.5 w-full rounded-lg border border-[#F5EFE6]/15 bg-[#0C0B0A] px-3.5 py-2.5 text-sm text-[#F5EFE6] placeholder:text-[#6E675F] focus:border-[#E59826] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="res-phone" className="block text-xs font-medium text-[#C8BFB3]">
                      WhatsApp / Teléfono
                    </label>
                    <input
                      id="res-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="2475 ..."
                      className="mt-1.5 w-full rounded-lg border border-[#F5EFE6]/15 bg-[#0C0B0A] px-3.5 py-2.5 text-sm text-[#F5EFE6] placeholder:text-[#6E675F] focus:border-[#E59826] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="res-date" className="block text-xs font-medium text-[#C8BFB3]">
                      Día y horario
                    </label>
                    <input
                      id="res-date"
                      type="text"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#F5EFE6]/15 bg-[#0C0B0A] px-3.5 py-2.5 text-sm text-[#F5EFE6] focus:border-[#E59826] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="res-guests" className="block text-xs font-medium text-[#C8BFB3]">
                      Personas
                    </label>
                    <input
                      id="res-guests"
                      type="number"
                      min={1}
                      max={60}
                      value={guests}
                      onChange={(e) => setGuests(e.target.value)}
                      className="font-mono-num mt-1.5 w-full rounded-lg border border-[#F5EFE6]/15 bg-[#0C0B0A] px-3.5 py-2.5 text-sm text-[#F5EFE6] focus:border-[#E59826] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="res-notes" className="block text-xs font-medium text-[#C8BFB3]">
                    Comentarios (opcional)
                  </label>
                  <input
                    id="res-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ej. Cumpleaños, mesa cerca del patio..."
                    className="mt-1.5 w-full rounded-lg border border-[#F5EFE6]/15 bg-[#0C0B0A] px-3.5 py-2.5 text-sm text-[#F5EFE6] placeholder:text-[#6E675F] focus:border-[#E59826] focus:outline-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-red-400">
                    {error}
                  </p>
                )}

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[42px] rounded-lg px-4 py-2 text-xs font-medium text-[#B8AFA3] hover:text-[#F5EFE6] cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="min-h-[42px] rounded-lg bg-[#E59826] px-5 py-2 text-xs font-semibold text-[#0C0B0A] transition-colors hover:bg-[#F59E0B] cursor-pointer"
                  >
                    Confirmar Consulta
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
