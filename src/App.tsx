/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { onAuthStateChanged } from 'firebase/auth';
import { Instagram, MapPin, Menu, MessageCircle, Settings2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useState, type MouseEvent } from 'react';
import { WindowFrame } from './components/WindowFrame';
import { AdminWindow } from './components/windows/AdminWindow';
import { CartaWindow } from './components/windows/CartaWindow';
import { ExperienciaWindow } from './components/windows/ExperienciaWindow';
import { NosotrosWindow } from './components/windows/NosotrosWindow';
import { PedidosWindow } from './components/windows/PedidosWindow';
import { PrivacidadWindow } from './components/windows/PrivacidadWindow';
import { PromocionesWindow } from './components/windows/PromocionesWindow';
import { UbicacionWindow } from './components/windows/UbicacionWindow';
import { initMeasurementTags, trackConversion, updateWindowSeo } from './lib/analytics';
import { auth, authFetch } from './lib/firebase';
import type { BootstrapPayload, WindowId, WindowStackItem } from './types/pipa';

const TOP_MENU: { id: WindowId; label: string }[] = [
  { id: 'nosotros', label: 'Nosotros' },
  { id: 'carta', label: 'Carta' },
  { id: 'experiencia', label: 'Experiencia' },
  { id: 'promociones', label: 'Promociones y Eventos' },
  { id: 'pedidos', label: 'Pedidos' },
  { id: 'ubicacion', label: 'Ubicación y Contacto' },
];

const WINDOW_NAMES: Record<WindowId, string> = {
  nosotros: 'Nosotros',
  carta: 'Carta',
  experiencia: 'Experiencia',
  promociones: 'Promociones y Eventos',
  pedidos: 'Pedidos',
  ubicacion: 'Ubicación y Contacto',
  privacidad: 'Privacidad',
  admin: 'Admin CMS',
};

export default function App() {
  const [data, setData] = useState<BootstrapPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [stack, setStack] = useState<WindowStackItem[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [isAdminSession, setIsAdminSession] = useState(false);
  const [cart, setCart] = useState<Record<number, number>>({});

  const addToCart = useCallback((productId: number) => {
    setCart((prev) => ({ ...prev, [productId]: (prev[productId] || 0) + 1 }));
  }, []);

  const updateCartQty = useCallback((productId: number, qty: number) => {
    setCart((prev) => {
      if (qty <= 0) {
        const next = { ...prev };
        delete next[productId];
        return next;
      }
      return { ...prev, [productId]: qty };
    });
  }, []);

  const clearCart = useCallback(() => setCart({}), []);

  const checkAdminSession = useCallback(async () => {
    if (!auth.currentUser) {
      setIsAdminSession(false);
      return;
    }
    try {
      const res = await authFetch('/api/admin/session');
      setIsAdminSession(res.ok);
    } catch {
      setIsAdminSession(false);
    }
  }, []);

  const loadBootstrap = useCallback(async () => {
    try {
      setLoadError('');
      const res = await fetch('/api/public/bootstrap');
      if (!res.ok) {
        throw new Error('Error al obtener la carta y configuración.');
      }
      const payload = (await res.json()) as BootstrapPayload;
      setData(payload);
      initMeasurementTags({
        ga4Id: payload.settings.ga4_id,
        gtmId: payload.settings.gtm_id,
        metaPixelId: payload.settings.meta_pixel_id,
      });
      await checkAdminSession();
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'No se pudo cargar PIPA BAR.');
    } finally {
      setLoading(false);
    }
  }, [checkAdminSession]);

  useEffect(() => {
    void loadBootstrap();
  }, [loadBootstrap]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, () => {
      void checkAdminSession();
    });
    return () => unsub();
  }, [checkAdminSession]);

  // Listen for Maps Demo Key quota exceeded events
  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  // Support opening a window directly via ?win=... (SEO sitemap links) or /admin
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const win = params.get('win') as WindowId | null;
    const isAdminPath = window.location.pathname.replace(/\/+$/, '') === '/admin';
    const initialWin: WindowId | null = isAdminPath
      ? 'admin'
      : win && win in WINDOW_NAMES
        ? win
        : null;

    if (initialWin) {
      setStack([
        {
          id: initialWin,
          originX: window.innerWidth / 2,
          originY: window.innerHeight / 2,
          openedAt: Date.now(),
        },
      ]);
    }
  }, []);

  // Sync dynamic SEO title & meta description per active window
  const frontWindow = stack.length > 0 ? stack[stack.length - 1].id : 'home';
  useEffect(() => {
    updateWindowSeo(frontWindow);
  }, [frontWindow]);

  // Keyboard Escape pops the top window
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setStack((prev) => (prev.length > 0 ? prev.slice(0, -1) : prev));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const openWindow = useCallback((id: WindowId, e?: MouseEvent) => {
    setMobileMenuOpen(false);
    const originX = e?.clientX ?? (typeof window !== 'undefined' ? window.innerWidth / 2 : 600);
    const originY = e?.clientY ?? (typeof window !== 'undefined' ? window.innerHeight / 2 : 400);

    setStack((prev) => {
      const existingIndex = prev.findIndex((item) => item.id === id);
      if (existingIndex !== -1) {
        // Bring existing window to the top of the stack
        const existing = prev[existingIndex];
        return [
          ...prev.slice(0, existingIndex),
          ...prev.slice(existingIndex + 1),
          { ...existing, originX, originY },
        ];
      }
      return [...prev, { id, originX, originY, openedAt: Date.now() }];
    });
  }, []);

  const popTopWindow = useCallback(() => {
    setStack((prev) => prev.slice(0, -1));
  }, []);

  const closeAllWindows = useCallback(() => {
    setStack([]);
  }, []);

  const bringForward = useCallback((index: number) => {
    setStack((prev) => prev.slice(0, index + 1));
  }, []);

  const settings = data?.settings ?? {};
  const bgUrl = settings.hero_bg_url || '/assets/aistudio/pip_e112055c.webp';
  const venueAddress = settings.address || 'Av. J. P. Tormey 580, Rojas, Buenos Aires';
  const waNumber = (settings.whatsapp || '5492475400000').replace(/\D/g, '');
  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    'Hola PIPA BAR! Te escribo desde la web.',
  )}`;
  const mapsHref = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${venueAddress}, Argentina`,
  )}`;
  const instagramHref = /^https?:\/\//i.test(settings.instagram || '')
    ? settings.instagram
    : 'https://www.instagram.com/';
  const hasOpenWindows = stack.length > 0;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#080706] text-white">
      {/* Mandatory Demo Key Quota Banner */}
      {mapsQuotaExceeded && (
        <div className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900 shadow-sm md:text-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-amber-950 underline hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* ONE SINGLE FIXED FULL-SCREEN BACKGROUND IMAGE (Never changes, subtle lens depth when windows open) */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <motion.img
          src={bgUrl}
          alt=""
          referrerPolicy="no-referrer"
          animate={{
            scale: hasOpenWindows ? 1.12 : 1.05,
            filter: hasOpenWindows
              ? 'blur(7px) brightness(0.62)'
              : 'blur(4px) brightness(0.76)',
          }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/25 to-black/60" />
      </div>

      {/* Fixed Top Navigation Bar */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-black/35 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={closeAllWindows}
            className="font-display text-2xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            PIPA
          </button>

          <nav aria-label="Menú principal" className="hidden items-center gap-6 lg:flex">
            {TOP_MENU.map((item) => {
              const isFront = frontWindow === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={(e) => openWindow(item.id, e)}
                  className={`relative py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isFront ? 'text-[#E59826]' : 'text-white/80 hover:text-white'
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#E59826] transition-transform duration-200 origin-left ${
                      isFront ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {data && (!data.adminRegistered || isAdminSession) && (
              <button
                type="button"
                onClick={(e) => openWindow('admin', e)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md transition-colors hover:bg-white/20 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Settings2 className="h-3.5 w-3.5 text-[#E59826]" />
                CMS
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white lg:hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Menú móvil"
            className="border-t border-white/10 bg-[#110F0D]/95 p-3 backdrop-blur-xl lg:hidden"
          >
            <div className="grid grid-cols-2 gap-2">
              {TOP_MENU.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={(e) => openWindow(item.id, e)}
                  className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    frontWindow === item.id
                      ? 'border-[#E59826]/50 bg-[#E59826]/15 text-[#E59826]'
                      : 'border-white/10 bg-white/5 text-white/85'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </nav>
        )}
      </header>

      {/* HOME LAYER (Base Layer 0 — stays blurred behind when windows stack) */}
      <motion.main
        animate={{
          scale: hasOpenWindows ? 0.89 : 1,
          opacity: hasOpenWindows ? 0.3 : 1,
          rotateX: hasOpenWindows ? 3 : 0,
          filter: hasOpenWindows ? 'blur(10px)' : 'blur(0px)',
        }}
        transition={{ type: 'spring', stiffness: 220, damping: 24 }}
        style={{ transformPerspective: 1300 }}
        onClick={() => {
          if (hasOpenWindows) closeAllWindows();
        }}
        className={`relative z-10 flex h-full w-full flex-col justify-between px-4 pt-20 pb-16 sm:px-6 sm:pb-6 ${
          hasOpenWindows ? 'cursor-pointer' : ''
        }`}
      >
        {/* Center Hero Lockup */}
        <div className="mx-auto my-auto flex max-w-3xl flex-col items-center text-center">
          <p className="text-xs font-medium tracking-[0.22em] text-[#E59826]">
            {settings.address || 'AV. J. P. TORMEY 580 · ROJAS, BUENOS AIRES'}
          </p>

          {/* Circular PIPA Center Logo (uses uploaded IG logo if set, or simulated circular crest) */}
          <div className="mt-5 flex items-center justify-center">
            {settings.brand_logo_url ? (
              <div className="h-32 w-32 overflow-hidden rounded-full border-2 border-[#F59E0B]/80 bg-black/75 shadow-[0_0_55px_rgba(245,158,11,0.34)] ring-4 ring-[#F59E0B]/15 sm:h-40 sm:w-40">
                <img
                  src={settings.brand_logo_url}
                  alt="Logo circular PIPA BAR"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <div
                aria-label="Logo circular PIPA BAR"
                className="relative flex h-32 w-32 flex-col items-center justify-center rounded-full border-2 border-[#F59E0B]/85 bg-gradient-to-b from-[#211A13]/95 via-[#14100C]/95 to-[#0B0907]/95 shadow-[0_0_55px_rgba(245,158,11,0.34)] ring-4 ring-[#F59E0B]/15 sm:h-40 sm:w-40"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2 rounded-full border border-dashed border-[#F59E0B]/40"
                />
                <span className="text-[9px] font-semibold tracking-[0.28em] text-[#F59E0B] uppercase sm:text-[10px]">
                  CERVECERÍA
                </span>
                <span className="font-display mt-0.5 text-3xl font-extrabold tracking-wider text-white sm:text-4xl">
                  {settings.brand_name || 'PIPA'}
                </span>
                <span className="mt-1 h-0.5 w-10 rounded-full bg-gradient-to-r from-[#FACC15] to-[#EA580C]" />
                <span className="mt-1 text-[9px] font-medium tracking-[0.22em] text-white/75 uppercase sm:text-[10px]">
                  ROJAS · BS. AS.
                </span>
              </div>
            )}
          </div>

          <p className="font-display mt-5 text-lg font-medium tracking-[0.14em] text-white/90 sm:text-2xl">
            {settings.brand_tagline || 'TU LUGAR DE ENCUENTRO'}
          </p>

          <p className="mt-3 max-w-md text-sm leading-relaxed text-white/75 sm:text-base">
            {settings.brand_subtitle ||
              'Un espacio para disfrutar bebidas, gastronomía y buenos momentos.'}
          </p>

          {loadError ? (
            <div className="mt-6 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-xs text-red-200">
              {loadError}
            </div>
          ) : (
            <button
              type="button"
              disabled={loading}
              onClick={(e) => {
                e.stopPropagation();
                openWindow('nosotros', e);
              }}
              className="mt-8 inline-flex min-h-[52px] items-center justify-center rounded-2xl border border-[#FDE047]/65 bg-gradient-to-r from-[#FACC15] via-[#F59E0B] to-[#EA580C] px-11 py-3.5 text-sm font-bold tracking-[0.22em] text-[#0C0B0A] shadow-[0_14px_40px_rgba(245,158,11,0.42)] transition-all duration-200 hover:scale-[1.04] hover:brightness-110 active:scale-[0.98] disabled:opacity-60 cursor-pointer"
            >
              {loading ? 'CARGANDO...' : 'START'}
            </button>
          )}
        </div>

        {/* Home Footer */}
        <footer
          onClick={(e) => e.stopPropagation()}
          className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-white/65 sm:flex-row"
        >
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="font-display font-bold text-white">PIPA</span>
            <span aria-hidden="true">·</span>
            <span>{settings.address || 'Av. J. P. Tormey 580, Rojas, Buenos Aires'}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#E59826]/90 font-medium">Jabalina Brewing Company</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={(e) => openWindow('carta', e)}
              className="hover:text-[#E59826] cursor-pointer"
            >
              Carta
            </button>
            <button
              type="button"
              onClick={(e) => openWindow('ubicacion', e)}
              className="hover:text-[#E59826] cursor-pointer"
            >
              Contacto
            </button>
            <a
              href={
                /^https?:\/\//i.test(settings.instagram || '')
                  ? settings.instagram
                  : 'https://www.instagram.com/'
              }
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#E59826]"
            >
              {settings.instagram_handle || '@pipa.rojas'}
            </a>
            <button
              type="button"
              onClick={(e) => openWindow('privacidad', e)}
              className="hover:text-white underline-offset-4 hover:underline cursor-pointer"
            >
              Privacidad
            </button>
          </div>
        </footer>
      </motion.main>

      {/* STACKED FLOATING WINDOWS */}
      <AnimatePresence>
        {stack.map((item, idx) => {
          const breadcrumb = ['Home', ...stack.slice(0, idx + 1).map((s) => WINDOW_NAMES[s.id])];
          return (
            <WindowFrame
              key={item.id}
              item={item}
              index={idx}
              total={stack.length}
              breadcrumb={breadcrumb}
              onBack={popTopWindow}
              onCloseAll={closeAllWindows}
              onBringForward={bringForward}
            >
              {item.id === 'nosotros' && (
                <NosotrosWindow settings={settings} onOpenWindow={openWindow} />
              )}
              {item.id === 'carta' && (
                <CartaWindow
                  products={data?.products ?? []}
                  fudoStatus={settings.fudo_sync_status || 'manual_fallback'}
                  cart={cart}
                  onAddToCart={addToCart}
                  onOpenWindow={openWindow}
                />
              )}
              {item.id === 'experiencia' && (
                <ExperienciaWindow settings={settings} onOpenWindow={openWindow} />
              )}
              {item.id === 'promociones' && (
                <PromocionesWindow promos={data?.promos ?? []} onOpenWindow={openWindow} />
              )}
              {item.id === 'pedidos' && (
                <PedidosWindow
                  settings={settings}
                  products={data?.products ?? []}
                  cart={cart}
                  onUpdateCartQty={updateCartQty}
                  onClearCart={clearCart}
                  onOpenWindow={openWindow}
                />
              )}
              {item.id === 'ubicacion' && <UbicacionWindow settings={settings} />}
              {item.id === 'privacidad' && <PrivacidadWindow />}
              {item.id === 'admin' && <AdminWindow onRefreshPublicData={loadBootstrap} />}
            </WindowFrame>
          );
        })}
      </AnimatePresence>

      {/* Floating Quick Action Buttons: Google Maps, Instagram & WhatsApp */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2 sm:bottom-5 sm:right-5">
        <a
          href={mapsHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Cómo llegar en Google Maps"
          onClick={() => trackConversion('click_como_llegar', 'Botón flotante Google Maps')}
          className="inline-flex h-11 items-center gap-2 rounded-full border border-black/10 bg-white/95 px-3.5 text-xs font-semibold text-slate-900 shadow-xl backdrop-blur-md transition-all duration-150 hover:scale-105 hover:bg-white"
        >
          <MapPin className="h-4 w-4 text-[#EA4335]" />
          <span className="hidden sm:inline">Maps</span>
        </a>

        <a
          href={instagramHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Abrir Instagram de PIPA BAR"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-white/25 bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] px-3.5 text-xs font-semibold text-white shadow-xl backdrop-blur-md transition-all duration-150 hover:scale-105 hover:brightness-110"
        >
          <Instagram className="h-4 w-4 text-white" />
          <span className="hidden sm:inline">Instagram</span>
        </a>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contactar por WhatsApp"
          onClick={() => trackConversion('click_whatsapp', 'Botón flotante WhatsApp')}
          className="inline-flex h-11 items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-600/95 px-3.5 text-xs font-semibold text-white shadow-xl backdrop-blur-md transition-all duration-150 hover:scale-105 hover:bg-emerald-500"
        >
          <MessageCircle className="h-4 w-4" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
