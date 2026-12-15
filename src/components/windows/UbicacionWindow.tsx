import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Clock, Instagram, MapPin, MessageCircle, Navigation, Phone, Send } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { trackConversion } from '../../lib/analytics';

interface UbicacionWindowProps {
  settings: Record<string, string>;
}

interface ResolvedPlace {
  lat: number;
  lng: number;
  displayName: string;
  formattedAddress: string;
}

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
// Initial regional viewport center for Buenos Aires Province while Place.searchByText resolves exact address
const INITIAL_VIEWPORT = { lat: -34.197, lng: -60.735 };

function PipaMapContent({
  address,
  onMapInteract,
}: {
  address: string;
  onMapInteract: () => void;
}) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [resolvedPlace, setResolvedPlace] = useState<ResolvedPlace | null>(null);
  const [infoOpen, setInfoOpen] = useState(true);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const lastFetchedAddressRef = useRef<string | null>(null);
  const interactRef = useRef(onMapInteract);
  interactRef.current = onMapInteract;

  useEffect(() => {
    if (!placesLib || !address.trim()) return;
    const query = `${address.trim()}, Argentina`;
    if (lastFetchedAddressRef.current === query) return;
    lastFetchedAddressRef.current = query;

    let cancelled = false;
    void placesLib.Place.searchByText({
      textQuery: query,
      fields: ['location', 'formattedAddress', 'displayName'],
      maxResultCount: 1,
    })
      .then(
        (res: {
          places?: Array<{
            location?: { lat: () => number; lng: () => number } | null;
            displayName?: string | null;
            formattedAddress?: string | null;
          }>;
        }) => {
          if (cancelled) return;
          const first = res.places?.[0];
        if (first?.location) {
          const coords = {
            lat: first.location.lat(),
            lng: first.location.lng(),
            displayName: first.displayName ?? 'PIPA BAR',
            formattedAddress: first.formattedAddress ?? address,
          };
          setResolvedPlace(coords);
          setLookupError(null);
          if (map) {
            map.setCenter({ lat: coords.lat, lng: coords.lng });
            map.setZoom(16);
          }
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error('Places searchByText error:', err);
        setLookupError('No se pudo geocodificar la dirección exacta en el mapa.');
      });

    return () => {
      cancelled = true;
    };
  }, [placesLib, address, map]);

  return (
    <div className="relative h-full w-full">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={INITIAL_VIEWPORT}
        defaultZoom={14}
        gestureHandling="cooperative"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        onDragstart={() => interactRef.current()}
        onZoomChanged={() => interactRef.current()}
        style={{ width: '100%', height: '100%' }}
      >
        {resolvedPlace && (
          <AdvancedMarker
            ref={markerRef}
            position={{ lat: resolvedPlace.lat, lng: resolvedPlace.lng }}
            title="PIPA BAR"
            onClick={() => {
              setInfoOpen(true);
              interactRef.current();
            }}
          >
            <Pin background="#E59826" borderColor="#0C0B0A" glyphColor="#0C0B0A" scale={1.15} />
          </AdvancedMarker>
        )}

        {resolvedPlace && infoOpen && marker && (
          <InfoWindow anchor={marker} onCloseClick={() => setInfoOpen(false)} maxWidth={220}>
            <div className="text-xs text-slate-900">
              <div className="font-bold">PIPA BAR</div>
              <div className="mt-0.5 text-slate-600">{resolvedPlace.formattedAddress}</div>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>

      {lookupError && (
        <div className="absolute bottom-2 left-2 right-2 rounded-lg bg-black/80 px-3 py-1.5 text-[11px] text-amber-200">
          {lookupError}
        </div>
      )}
    </div>
  );
}

export function UbicacionWindow({ settings }: UbicacionWindowProps) {
  const address = settings.address || 'Av. J. P. Tormey 580, Rojas, Buenos Aires';
  const hours = settings.hours || 'Jueves a Domingos · 19:00 a 02:30 hs';
  const phone = settings.phone || '+54 9 2475 40-0000';
  const waPhone = (settings.whatsapp || '5492475400000').replace(/\D/g, '');
  const instagramUrl = /^https?:\/\//i.test(settings.instagram || '')
    ? settings.instagram
    : 'https://www.instagram.com/';
  const instagramHandle = settings.instagram_handle || '@pipa.rojas';

  const directionsHref = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${address}, Argentina`,
  )}`;
  const waHref = `https://wa.me/${waPhone}?text=${encodeURIComponent(
    'Hola PIPA BAR! Quiero consultar por reservas o info.',
  )}`;

  const [name, setName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [topic, setTopic] = useState('Reserva de mesa');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);
  const mapTrackedRef = useRef(false);

  const handleMapInteract = useCallback(() => {
    if (!mapTrackedRef.current) {
      mapTrackedRef.current = true;
      trackConversion('click_como_llegar', 'Interacción con mapa Google Maps');
    }
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess(false);

    if (name.trim().length < 2 || contactPhone.trim().length < 6 || message.trim().length < 4) {
      setFormError('Completá tu nombre, teléfono/WhatsApp y mensaje.');
      return;
    }

    setSending(true);
    try {
      const res = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: contactPhone.trim(),
          topic,
          message: message.trim(),
          website: honeypot,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setFormError(data.error || 'No se pudo enviar tu consulta.');
        return;
      }
      trackConversion('form_submit', `Contacto: ${topic}`);
      setFormSuccess(true);
      setName('');
      setContactPhone('');
      setMessage('');
    } catch {
      setFormError('Error de conexión. Probá contactarnos por WhatsApp.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-7">
      <div>
        <p className="text-xs font-medium tracking-wide text-[#E59826]">
          Ubicación &amp; Contacto · Rojas
        </p>
        <h1 className="font-display mt-1.5 text-3xl font-bold tracking-tight text-white">
          Encontranos en Av. J. P. Tormey 580.
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Google Maps + Venue Info */}
        <div className="space-y-5 lg:col-span-7">
          <div className="h-72 w-full overflow-hidden rounded-2xl border border-white/15 bg-black/50 sm:h-80">
            {MAPS_API_KEY ? (
              <APIProvider apiKey={MAPS_API_KEY} language="es" region="AR">
                <PipaMapContent address={address} onMapInteract={handleMapInteract} />
              </APIProvider>
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center text-sm text-white/65">
                <MapPin className="h-7 w-7 text-[#E59826]" />
                <p className="mt-2 font-medium text-white">{address}</p>
                <p className="mt-1 text-xs text-white/55">
                  Usá el botón Cómo llegar para abrir la ruta directa en Google Maps.
                </p>
              </div>
            )}
          </div>

          <div className="grid gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:grid-cols-2">
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5 text-white/85">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E59826]" />
                <span>{address}</span>
              </div>
              <div className="flex items-start gap-2.5 text-white/80">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#E59826]" />
                <span>{hours}</span>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2.5 text-white/85">
                <Phone className="h-4 w-4 shrink-0 text-[#E59826]" />
                <span>{phone}</span>
              </div>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-white/80 transition-colors hover:text-[#E59826]"
              >
                <Instagram className="h-4 w-4 shrink-0 text-[#E59826]" />
                <span>{instagramHandle}</span>
              </a>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={directionsHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackConversion('click_como_llegar', 'Botón Cómo llegar')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#E59826] px-5 py-2.5 text-xs font-semibold text-[#0C0B0A] transition-colors hover:bg-[#F59E0B]"
            >
              <Navigation className="h-4 w-4" />
              Cómo llegar
            </a>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackConversion('click_whatsapp', 'Contacto Ubicación')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-white/20"
            >
              <MessageCircle className="h-4 w-4" />
              Contactar por WhatsApp
            </a>
          </div>
        </div>

        {/* Right: Spam-Protected Contact Form */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-6 lg:col-span-5">
          <h2 className="font-display text-xl font-semibold text-white">Envianos tu consulta</h2>
          <p className="mt-1 text-xs text-white/60">
            Reservas de mesas, eventos privados o consultas generales.
          </p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            {/* Hidden honeypot field against bots */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="c-name" className="block text-xs font-medium text-white/80">
                Nombre
              </label>
              <input
                id="c-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tu nombre"
                className="mt-1 w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#E59826] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="c-phone" className="block text-xs font-medium text-white/80">
                Teléfono / WhatsApp
              </label>
              <input
                id="c-phone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="2475 ..."
                className="mt-1 w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#E59826] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="c-topic" className="block text-xs font-medium text-white/80">
                Motivo
              </label>
              <select
                id="c-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/15 bg-black/60 px-3.5 py-2.5 text-sm text-white focus:border-[#E59826] focus:outline-none"
              >
                <option value="Reserva de mesa">Reserva de mesa</option>
                <option value="Evento o cumpleaños">Evento o cumpleaños</option>
                <option value="Consulta de carta">Consulta de carta</option>
              </select>
            </div>

            <div>
              <label htmlFor="c-msg" className="block text-xs font-medium text-white/80">
                Mensaje
              </label>
              <textarea
                id="c-msg"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Día, horario aproximado y cantidad de personas..."
                className="mt-1 w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#E59826] focus:outline-none"
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs font-medium text-red-400">
                {formError}
              </p>
            )}
            {formSuccess && (
              <p role="status" className="text-xs font-medium text-emerald-400">
                Consulta recibida correctamente. ¡Te respondemos a la brevedad!
              </p>
            )}

            <button
              type="submit"
              disabled={sending}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#E59826] px-4 py-2.5 text-xs font-semibold text-[#0C0B0A] transition-colors hover:bg-[#F59E0B] disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-4 w-4" />
              {sending ? 'Enviando...' : 'Enviar consulta'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
