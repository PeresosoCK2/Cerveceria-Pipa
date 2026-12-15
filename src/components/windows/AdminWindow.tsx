import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Activity,
  LogIn,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  getTrackedEvents,
  subscribeTrackedEvents,
  trackConversion,
  type TrackedEventLog,
} from '../../lib/analytics';
import { auth, authFetch, logOut, signInWithGoogle } from '../../lib/firebase';
import {
  formatARS,
  type AdminOverviewPayload,
  type ProductRecord,
  type PromoRecord,
} from '../../types/pipa';

interface AdminWindowProps {
  onRefreshPublicData: () => Promise<void>;
}

type AdminTab = 'general' | 'carta' | 'promos' | 'fudo_tracking';

export function AdminWindow({ onRefreshPublicData }: AdminWindowProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [tab, setTab] = useState<AdminTab>('general');
  const [overview, setOverview] = useState<AdminOverviewPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Editable settings state
  const [settingsForm, setSettingsForm] = useState<Record<string, string>>({});

  // New product form
  const [newProd, setNewProd] = useState({
    name: '',
    category: 'Cervezas Tiradas',
    description: '',
    price: '',
    imageUrl: '',
  });

  // New promo / event form
  const [newPromo, setNewPromo] = useState({
    title: '',
    kind: 'promo',
    schedule: '',
    eventDate: '',
    description: '',
    badgeText: '',
  });

  const [trackedEvents, setTrackedEvents] = useState<TrackedEventLog[]>(getTrackedEvents);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    const unsubEvents = subscribeTrackedEvents(() => {
      setTrackedEvents(getTrackedEvents());
    });
    return () => {
      unsubAuth();
      unsubEvents();
    };
  }, []);

  const loadAdminOverview = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await authFetch('/api/admin/overview');
      const data = (await res.json()) as AdminOverviewPayload & { error?: string };
      if (!res.ok) {
        setOverview(null);
        setErrorMsg(data.error || 'No se pudo cargar el panel.');
        return;
      }
      setOverview(data);
      setSettingsForm(data.settings);
      await onRefreshPublicData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error cargando datos.');
    } finally {
      setLoading(false);
    }
  }, [onRefreshPublicData]);

  useEffect(() => {
    if (user) {
      void loadAdminOverview();
    }
  }, [user, loadAdminOverview]);

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');
    try {
      const res = await authFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({ settings: settingsForm }),
      });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        setErrorMsg(d.error || 'Error al guardar.');
        return;
      }
      setStatusMsg('Configuración guardada en la base SQL.');
      await onRefreshPublicData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al guardar.');
    }
  };

  const handleImageFileUpload = (
    key: 'hero_bg_url' | 'brand_logo_url',
    e: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setErrorMsg('La imagen debe pesar menos de 3 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSettingsForm((prev) => ({ ...prev, [key]: reader.result as string }));
        setStatusMsg('Imagen cargada. Presioná Guardar cambios para aplicarla en todo el sitio.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateProduct = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');
    try {
      const res = await authFetch('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify({
          ...newProd,
          price: Number(newProd.price),
          isCustomerVisible: true,
          isAvailable: true,
          manualPriceOverride: true,
        }),
      });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        setErrorMsg(d.error || 'Error agregando producto.');
        return;
      }
      setNewProd({ name: '', category: 'Cervezas Tiradas', description: '', price: '', imageUrl: '' });
      setStatusMsg('Producto agregado a la carta.');
      await Promise.all([loadAdminOverview(), onRefreshPublicData()]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error agregando producto.');
    }
  };

  const handleUpdateProduct = async (prod: ProductRecord, patch: Partial<ProductRecord>) => {
    try {
      const res = await authFetch('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify({ ...prod, ...patch }),
      });
      if (res.ok) {
        await Promise.all([loadAdminOverview(), onRefreshPublicData()]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProduct = async (id: number) => {
    try {
      const res = await authFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        await Promise.all([loadAdminOverview(), onRefreshPublicData()]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreatePromo = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');
    try {
      const res = await authFetch('/api/admin/promos', {
        method: 'POST',
        body: JSON.stringify({ ...newPromo, isActive: true }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || 'No se pudo guardar la promoción o evento.');
        return;
      }
      setNewPromo({
        title: '',
        kind: newPromo.kind,
        schedule: '',
        eventDate: '',
        description: '',
        badgeText: '',
      });
      setStatusMsg(
        newPromo.kind === 'event'
          ? 'Evento creado con fecha y autorizado.'
          : 'Promoción creada y activada.',
      );
      await Promise.all([loadAdminOverview(), onRefreshPublicData()]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error creando promoción o evento.');
    }
  };

  const handleTogglePromo = async (promo: PromoRecord) => {
    setErrorMsg('');
    try {
      const res = await authFetch(`/api/admin/promos/${promo.id}/toggle`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !promo.isActive }),
      });
      if (res.ok) {
        await Promise.all([loadAdminOverview(), onRefreshPublicData()]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeletePromo = async (id: number) => {
    setErrorMsg('');
    try {
      const res = await authFetch(`/api/admin/promos/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setStatusMsg('Elemento eliminado.');
        await Promise.all([loadAdminOverview(), onRefreshPublicData()]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTogglePublicVisibility = async (
    key: 'show_promos_public' | 'show_events_public',
    nextVisible: boolean,
  ) => {
    setErrorMsg('');
    setStatusMsg('');
    const nextValue = nextVisible ? 'true' : 'false';
    const nextSettings = { ...settingsForm, [key]: nextValue };
    setSettingsForm(nextSettings);
    try {
      const res = await authFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({ settings: { [key]: nextValue } }),
      });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        setErrorMsg(d.error || 'No se pudo actualizar la visibilidad pública.');
        return;
      }
      setStatusMsg(
        key === 'show_promos_public'
          ? `Promociones ${nextVisible ? 'publicadas' : 'ocultas'} para clientes.`
          : `Eventos ${nextVisible ? 'publicados' : 'ocultos'} para clientes.`,
      );
      await Promise.all([loadAdminOverview(), onRefreshPublicData()]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error actualizando configuración.');
    }
  };

  const handleSyncFudo = async () => {
    setStatusMsg('');
    setErrorMsg('');
    try {
      const res = await authFetch('/api/admin/sync-fudo', { method: 'POST' });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || 'Error ejecutando sync-fudo.');
        return;
      }
      setStatusMsg(data.message || 'Sincronización finalizada.');
      await Promise.all([loadAdminOverview(), onRefreshPublicData()]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error sincronizando Fudo.');
    }
  };

  const handleRetryOrderFudo = async (orderId: number) => {
    setStatusMsg('');
    setErrorMsg('');
    try {
      const res = await authFetch(`/api/admin/orders/${orderId}/sync-fudo`, { method: 'POST' });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        setErrorMsg(d.error || 'No se pudo reenviar el pedido a Fudo.');
        return;
      }
      setStatusMsg(`Pedido #${orderId} verificado contra Fudo.`);
      await loadAdminOverview();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error reenviando pedido.');
    }
  };

  if (!authReady) {
    return <div className="py-12 text-center text-sm text-white/60">Verificando sesión...</div>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md space-y-5 py-8 text-center">
        <p className="text-xs font-medium tracking-wide text-[#E59826]">CMS Administrativo</p>
        <h1 className="font-display text-3xl font-bold text-white">Ingresá al panel de PIPA</h1>
        <p className="text-sm leading-relaxed text-white/70">
          Desde acá podés actualizar el fondo único, textos, carta, precios manuales o sincronizados
          con Fudo, activar/desactivar promociones y revisar estadísticas.
        </p>
        <button
          type="button"
          onClick={() => void signInWithGoogle()}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#E59826] px-6 py-2.5 text-sm font-semibold text-[#0C0B0A] hover:bg-[#F59E0B] cursor-pointer"
        >
          <LogIn className="h-4 w-4" />
          Iniciar sesión con Google
        </button>
      </div>
    );
  }

  if (user && !loading && !overview && errorMsg) {
    return (
      <div className="mx-auto max-w-md space-y-5 py-8 text-center">
        <p className="text-xs font-medium tracking-wide text-red-400">Acceso restringido</p>
        <h1 className="font-display text-2xl font-bold text-white">
          Panel exclusivo del administrador único
        </h1>
        <p className="text-sm leading-relaxed text-white/70">{errorMsg}</p>
        <button
          type="button"
          onClick={() => {
            setOverview(null);
            setErrorMsg('');
            void logOut().then(() => onRefreshPublicData());
          }}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-2 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Cerrar sesión ({user.email})
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#E59826]">
            CMS Activo (Administrador único) · {overview?.adminEmail || user.email}
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold text-white">
            Gestión de PIPA BAR &amp; Fudo
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setOverview(null);
            void logOut().then(() => onRefreshPublicData());
          }}
          className="inline-flex min-h-[38px] items-center gap-2 self-start rounded-xl border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/85 hover:bg-white/10 cursor-pointer sm:self-auto"
        >
          <LogOut className="h-3.5 w-3.5" />
          Cerrar sesión
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-black/35 p-1.5">
        {(
          [
            { id: 'general', label: 'Fondo, Textos y Contacto' },
            { id: 'carta', label: 'Carta & Precios' },
            { id: 'promos', label: 'Promociones y Eventos' },
            { id: 'fudo_tracking', label: 'Fudo Sync & Medición' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === t.id
                ? 'bg-[#E59826] text-[#0C0B0A] font-semibold'
                : 'text-white/75 hover:text-white hover:bg-white/5'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {statusMsg && (
        <div role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {errorMsg}
        </div>
      )}

      {loading && !overview ? (
        <div className="py-10 text-center text-sm text-white/60">Cargando datos del CMS...</div>
      ) : (
        <>
          {/* TAB 1: General, Background & Texts */}
          {tab === 'general' && (
            <form onSubmit={handleSaveSettings} className="space-y-5">
              <div className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <div>
                  <h2 className="font-display text-base font-semibold text-white">
                    Logo circular PIPA (centro del inicio)
                  </h2>
                  <div className="mt-2.5 grid gap-3 sm:grid-cols-12 sm:items-center">
                    <input
                      type="text"
                      value={settingsForm.brand_logo_url || ''}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, brand_logo_url: e.target.value }))
                      }
                      placeholder="URL del logo de Instagram o subí el archivo PNG/JPG"
                      className="rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-white sm:col-span-8"
                    />
                    <label className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium text-white hover:bg-white/20 cursor-pointer sm:col-span-4">
                      <Upload className="h-3.5 w-3.5" />
                      Subir logo circular
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageFileUpload('brand_logo_url', e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-4">
                  <h2 className="font-display text-base font-semibold text-white">
                    Imagen única de fondo (fija para todo el sitio)
                  </h2>
                  <div className="mt-2.5 grid gap-3 sm:grid-cols-12 sm:items-center">
                    <input
                      type="text"
                      value={settingsForm.hero_bg_url || ''}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, hero_bg_url: e.target.value }))
                      }
                      placeholder="URL de imagen del local o subí un archivo"
                      className="rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-white sm:col-span-8"
                    />
                    <label className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium text-white hover:bg-white/20 cursor-pointer sm:col-span-4">
                      <Upload className="h-3.5 w-3.5" />
                      Subir foto del local
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageFileUpload('hero_bg_url', e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-white/80">Título Nosotros</label>
                  <input
                    type="text"
                    value={settingsForm.nosotros_title || ''}
                    onChange={(e) =>
                      setSettingsForm((p) => ({ ...p, nosotros_title: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-white/80">
                    Horarios confirmados
                  </label>
                  <input
                    type="text"
                    value={settingsForm.hours || ''}
                    onChange={(e) => setSettingsForm((p) => ({ ...p, hours: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-white/80">Historia Nosotros</label>
                <textarea
                  rows={3}
                  value={settingsForm.nosotros_story || ''}
                  onChange={(e) =>
                    setSettingsForm((p) => ({ ...p, nosotros_story: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-white/80">
                    WhatsApp (solo números)
                  </label>
                  <input
                    type="text"
                    value={settingsForm.whatsapp || ''}
                    onChange={(e) => setSettingsForm((p) => ({ ...p, whatsapp: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-white/80">
                    Link tienda Fudo Pedidos
                  </label>
                  <input
                    type="text"
                    value={settingsForm.fudo_order_url || ''}
                    onChange={(e) =>
                      setSettingsForm((p) => ({ ...p, fudo_order_url: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-white/80">
                    Video Experiencia (URL MP4)
                  </label>
                  <input
                    type="text"
                    value={settingsForm.experiencia_video_url || ''}
                    onChange={(e) =>
                      setSettingsForm((p) => ({ ...p, experiencia_video_url: e.target.value }))
                    }
                    placeholder="https://..."
                    className="mt-1 w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#E59826] px-5 py-2 text-xs font-semibold text-[#0C0B0A] hover:bg-[#F59E0B] cursor-pointer"
              >
                <Save className="h-4 w-4" />
                Guardar cambios
              </button>
            </form>
          )}

          {/* TAB 2: Products & Prices */}
          {tab === 'carta' && overview && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateProduct}
                className="grid gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:grid-cols-12"
              >
                <input
                  type="text"
                  required
                  placeholder="Nombre del producto"
                  value={newProd.name}
                  onChange={(e) => setNewProd((p) => ({ ...p, name: e.target.value }))}
                  className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white sm:col-span-3"
                />
                <input
                  type="text"
                  required
                  placeholder="Categoría"
                  value={newProd.category}
                  onChange={(e) => setNewProd((p) => ({ ...p, category: e.target.value }))}
                  className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white sm:col-span-3"
                />
                <input
                  type="number"
                  required
                  min={0}
                  placeholder="Precio ARS"
                  value={newProd.price}
                  onChange={(e) => setNewProd((p) => ({ ...p, price: e.target.value }))}
                  className="font-mono-num rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white sm:col-span-2"
                />
                <input
                  type="text"
                  placeholder="Descripción breve"
                  value={newProd.description}
                  onChange={(e) => setNewProd((p) => ({ ...p, description: e.target.value }))}
                  className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white sm:col-span-4"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-[#E59826] px-4 py-2 text-xs font-semibold text-[#0C0B0A] hover:bg-[#F59E0B] cursor-pointer sm:col-span-12"
                >
                  <Plus className="h-4 w-4" />
                  Agregar producto manual a SQL
                </button>
              </form>

              <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/[0.03]">
                {overview.products.map((prod) => (
                  <div
                    key={prod.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-white">{prod.name}</span>
                        <span className="text-xs text-white/50">· {prod.category}</span>
                        <span className="text-xs text-[#E59826]">
                          · {prod.isCustomerVisible ? 'Visible clientes' : 'Oculto (interno)'}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-white/60">{prod.description}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <span className="font-mono-num text-sm font-semibold text-[#E59826]">
                        {formatARS(prod.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          void handleUpdateProduct(prod, {
                            isCustomerVisible: !prod.isCustomerVisible,
                          })
                        }
                        className="rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-white/80 hover:bg-white/10 cursor-pointer"
                      >
                        {prod.isCustomerVisible ? 'Ocultar' : 'Mostrar'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleUpdateProduct(prod, { price: prod.price + 500 })
                        }
                        className="rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-white/80 hover:bg-white/10 cursor-pointer"
                      >
                        +$500
                      </button>
                      <button
                        type="button"
                        aria-label={`Eliminar ${prod.name}`}
                        onClick={() => void handleDeleteProduct(prod.id)}
                        className="rounded-lg p-1.5 text-red-400 hover:bg-red-500/10 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: Promociones y Eventos (configuración separada + vencimiento automático) */}
          {tab === 'promos' && overview && (() => {
            const showPromosPublic = settingsForm.show_promos_public !== 'false';
            const showEventsPublic = settingsForm.show_events_public !== 'false';
            const todayAr = new Intl.DateTimeFormat('en-CA', {
              timeZone: 'America/Argentina/Buenos_Aires',
            }).format(new Date());
            const promoItems = overview.promos.filter((p) => p.kind !== 'event');
            const eventItems = overview.promos.filter((p) => p.kind === 'event');

            return (
              <div className="space-y-6">
                {/* Separate CMS Publication Config */}
                <div className="rounded-2xl border border-[#E59826]/30 bg-[#E59826]/[0.06] p-5">
                  <h2 className="font-display text-base font-semibold text-white">
                    Configuración de publicación al público
                  </h2>
                  <p className="mt-1 text-xs text-white/70">
                    Decidí por separado si los clientes ven la sección de Promociones y/o Eventos.
                    Los eventos con fecha vencida se ocultan automáticamente al pasar el día.
                  </p>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/30 p-3.5">
                      <div>
                        <p className="text-sm font-medium text-white">Publicar Promociones</p>
                        <p className="text-[11px] text-white/60">
                          {showPromosPublic ? 'Visible en la web pública' : 'Oculto para clientes'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void handleTogglePublicVisibility('show_promos_public', !showPromosPublic)
                        }
                        className={`min-h-[34px] rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                          showPromosPublic
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-white/5 text-white/60 border border-white/15'
                        }`}
                      >
                        {showPromosPublic ? 'PUBLICADO (ON)' : 'OCULTO (OFF)'}
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/30 p-3.5">
                      <div>
                        <p className="text-sm font-medium text-white">Publicar Eventos</p>
                        <p className="text-[11px] text-white/60">
                          {showEventsPublic
                            ? 'Visible solo eventos autorizados y vigentes'
                            : 'Oculto para clientes'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void handleTogglePublicVisibility('show_events_public', !showEventsPublic)
                        }
                        className={`min-h-[34px] rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                          showEventsPublic
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-white/5 text-white/60 border border-white/15'
                        }`}
                      >
                        {showEventsPublic ? 'PUBLICADO (ON)' : 'OCULTO (OFF)'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Creation Form */}
                <form
                  onSubmit={handleCreatePromo}
                  className="grid gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:grid-cols-12"
                >
                  <select
                    value={newPromo.kind}
                    onChange={(e) =>
                      setNewPromo((p) => ({
                        ...p,
                        kind: e.target.value,
                        eventDate: e.target.value === 'event' ? p.eventDate : '',
                      }))
                    }
                    className="rounded-xl border border-white/15 bg-black/60 px-3 py-2 text-xs text-white sm:col-span-3"
                  >
                    <option value="promo">Promoción</option>
                    <option value="event">Evento (con fecha)</option>
                  </select>
                  <input
                    type="text"
                    required
                    placeholder={newPromo.kind === 'event' ? 'Nombre del evento' : 'Título de la promo'}
                    value={newPromo.title}
                    onChange={(e) => setNewPromo((p) => ({ ...p, title: e.target.value }))}
                    className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white sm:col-span-5"
                  />
                  {newPromo.kind === 'event' ? (
                    <input
                      type="date"
                      required
                      aria-label="Fecha del evento"
                      value={newPromo.eventDate}
                      onChange={(e) => setNewPromo((p) => ({ ...p, eventDate: e.target.value }))}
                      className="font-mono-num rounded-xl border border-[#E59826]/40 bg-black/40 px-3 py-2 text-xs text-white sm:col-span-4"
                    />
                  ) : (
                    <input
                      type="text"
                      placeholder="Etiqueta (ej. Promo grupal)"
                      value={newPromo.badgeText}
                      onChange={(e) => setNewPromo((p) => ({ ...p, badgeText: e.target.value }))}
                      className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white sm:col-span-4"
                    />
                  )}
                  <input
                    type="text"
                    required
                    placeholder={
                      newPromo.kind === 'event'
                        ? 'Horario (ej. 21:30 hs)'
                        : 'Días / Vigencia (ej. Jueves y Viernes 19-21:30 hs)'
                    }
                    value={newPromo.schedule}
                    onChange={(e) => setNewPromo((p) => ({ ...p, schedule: e.target.value }))}
                    className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white sm:col-span-4"
                  />
                  <input
                    type="text"
                    placeholder="Descripción para clientes"
                    value={newPromo.description}
                    onChange={(e) => setNewPromo((p) => ({ ...p, description: e.target.value }))}
                    className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white sm:col-span-8"
                  />
                  <button
                    type="submit"
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-[#E59826] px-4 py-2 text-xs font-semibold text-[#0C0B0A] hover:bg-[#F59E0B] cursor-pointer sm:col-span-12"
                  >
                    <Plus className="h-4 w-4" />
                    {newPromo.kind === 'event' ? 'Cargar evento desde CMS' : 'Cargar promoción'}
                  </button>
                </form>

                {/* Eventos list */}
                <div className="space-y-3">
                  <h3 className="font-display text-sm font-semibold text-white">
                    Eventos cargados ({eventItems.length})
                  </h3>
                  {eventItems.length === 0 ? (
                    <p className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-xs text-white/55">
                      No hay eventos cargados todavía.
                    </p>
                  ) : (
                    eventItems.map((ev) => {
                      const hasValidDate = /^\d{4}-\d{2}-\d{2}$/.test(ev.eventDate);
                      const isExpired = hasValidDate && ev.eventDate < todayAr;
                      const statusLabel = !hasValidDate
                        ? 'Sin fecha (oculto al público)'
                        : isExpired
                          ? 'Fecha vencida · Oculto automáticamente'
                          : !ev.isActive
                            ? 'No autorizado (OFF)'
                            : !showEventsPublic
                              ? 'Autorizado (sección Eventos OFF)'
                              : 'Autorizado y visible al público';

                      return (
                        <div
                          key={ev.id}
                          className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:flex-row sm:items-center"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-medium text-white">{ev.title}</span>
                              <span className="font-mono-num text-xs text-[#E59826]">
                                · {ev.eventDate || 'Sin fecha'} ({ev.schedule})
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-white/65">{ev.description}</p>
                            <p
                              className={`mt-1.5 text-[11px] font-medium ${
                                isExpired || !hasValidDate
                                  ? 'text-amber-300/90'
                                  : ev.isActive && showEventsPublic
                                    ? 'text-emerald-300'
                                    : 'text-white/55'
                              }`}
                            >
                              {statusLabel}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => void handleTogglePromo(ev)}
                              className={`min-h-[36px] rounded-xl px-4 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                                ev.isActive
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                  : 'bg-white/5 text-white/55 border border-white/15'
                              }`}
                            >
                              {ev.isActive ? 'AUTORIZADO (ON)' : 'OCULTO (OFF)'}
                            </button>
                            <button
                              type="button"
                              aria-label={`Eliminar ${ev.title}`}
                              onClick={() => void handleDeletePromo(ev.id)}
                              className="rounded-lg p-2 text-red-400 hover:bg-red-500/10 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Promociones list */}
                <div className="space-y-3">
                  <h3 className="font-display text-sm font-semibold text-white">
                    Promociones cargadas ({promoItems.length})
                  </h3>
                  {promoItems.map((promo) => (
                    <div
                      key={promo.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-white">{promo.title}</span>
                          <span className="text-xs text-white/50">· {promo.schedule}</span>
                        </div>
                        <p className="mt-1 text-xs text-white/65">{promo.description}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleTogglePromo(promo)}
                          className={`min-h-[36px] rounded-xl px-4 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                            promo.isActive
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : 'bg-white/5 text-white/55 border border-white/15'
                          }`}
                        >
                          {promo.isActive ? 'ACTIVA (ON)' : 'DESACTIVADA (OFF)'}
                        </button>
                        <button
                          type="button"
                          aria-label={`Eliminar ${promo.title}`}
                          onClick={() => void handleDeletePromo(promo.id)}
                          className="rounded-lg p-2 text-red-400 hover:bg-red-500/10 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* TAB 4: Fudo Sync & Measurement (GA4 / GTM / Meta Pixel) */}
          {tab === 'fudo_tracking' && (
            <div className="space-y-6">
              {overview?.stats && (
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                    <p className="text-xs text-white/55">Movimiento interno del día (Fudo)</p>
                    <p className="font-mono-num mt-1 text-xl font-bold text-[#E59826]">
                      {formatARS(overview.stats.totalSalesToday)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                    <p className="text-xs text-white/55">Comandas registradas</p>
                    <p className="font-mono-num mt-1 text-xl font-bold text-white">
                      {overview.stats.ordersCountToday}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                    <p className="text-xs text-white/55">Más pedido hoy (uso interno)</p>
                    <p className="mt-1 text-sm font-semibold text-white">
                      {overview.stats.topProductName} ({overview.stats.topProductQty} u.)
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E59826]/30 bg-[#E59826]/[0.07] p-5 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-display text-lg font-bold text-white">
                    Sincronización Fudo → Base SQL
                  </h2>
                  <p className="mt-1 text-xs text-white/75">
                    Estado: {settingsForm.fudo_sync_status || 'fallback_manual'} · Última
                    ejecución: {settingsForm.last_fudo_sync}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleSyncFudo()}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#E59826] px-4 py-2 text-xs font-semibold text-[#0C0B0A] hover:bg-[#F59E0B] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw className="h-4 w-4" />
                  Sincronizar Fudo ahora
                </button>
              </div>

              <form
                onSubmit={handleSaveSettings}
                className="grid gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:grid-cols-3"
              >
                <div>
                  <label className="block text-xs font-medium text-white/80">GA4 Measurement ID</label>
                  <input
                    type="text"
                    placeholder="G-XXXXXXXXXX"
                    value={settingsForm.ga4_id || ''}
                    onChange={(e) => setSettingsForm((p) => ({ ...p, ga4_id: e.target.value }))}
                    className="font-mono-num mt-1 w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-white/80">GTM Container ID</label>
                  <input
                    type="text"
                    placeholder="GTM-XXXXXXX"
                    value={settingsForm.gtm_id || ''}
                    onChange={(e) => setSettingsForm((p) => ({ ...p, gtm_id: e.target.value }))}
                    className="font-mono-num mt-1 w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-white/80">Meta Pixel ID</label>
                  <input
                    type="text"
                    placeholder="123456789012345"
                    value={settingsForm.meta_pixel_id || ''}
                    onChange={(e) =>
                      setSettingsForm((p) => ({ ...p, meta_pixel_id: e.target.value }))
                    }
                    className="font-mono-num mt-1 w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-xl bg-white/15 px-4 py-2 text-xs font-medium text-white hover:bg-white/25 cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Guardar IDs de medición
                  </button>
                </div>
              </form>

              {/* Conversion Events Test Log */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-[#E59826]" />
                    <h3 className="font-display text-base font-semibold text-white">
                      Eventos de conversión registrados en esta sesión
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => trackConversion('click_whatsapp', 'Test desde CMS')}
                    className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white/85 hover:bg-white/10 cursor-pointer"
                  >
                    Probar evento ahora
                  </button>
                </div>

                {trackedEvents.length === 0 ? (
                  <p className="mt-3 text-xs text-white/55">
                    Navegá por Carta, WhatsApp, Cómo llegar o Pedidos para ver los disparos en tiempo real.
                  </p>
                ) : (
                  <div className="mt-3 divide-y divide-white/10">
                    {trackedEvents.slice(0, 6).map((ev) => (
                      <div key={ev.id} className="flex items-center justify-between py-2 text-xs">
                        <div>
                          <span className="font-mono-num font-semibold text-[#E59826]">{ev.name}</span>
                          <span className="ml-2 text-white/70">· {ev.detail}</span>
                        </div>
                        <span className="font-mono-num text-white/50">{ev.timestamp}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Web Orders queued / synced to Fudo */}
              {overview && (
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <h3 className="font-display text-base font-semibold text-white">
                    Pedidos Web recientes ({overview.orders.length})
                  </h3>
                  {overview.orders.length === 0 ? (
                    <p className="mt-2 text-xs text-white/55">
                      Todavía no ingresaron pedidos desde la tienda web.
                    </p>
                  ) : (
                    <div className="mt-3 divide-y divide-white/10">
                      {overview.orders.slice(0, 10).map((ord) => (
                        <div
                          key={ord.id}
                          className="flex flex-col justify-between gap-2 py-3 text-xs sm:flex-row sm:items-center"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-white">
                                #{ord.id} · {ord.customerName}
                              </span>
                              <span className="text-white/55">({ord.customerPhone})</span>
                              <span className="font-mono-num text-[#E59826]">
                                {formatARS(ord.totalAmount)}
                              </span>
                            </div>
                            <p className="mt-1 text-white/65">
                              {ord.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className={`rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                                ord.fudoSyncStatus === 'synced_to_fudo'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-amber-500/20 text-amber-200'
                              }`}
                            >
                              {ord.fudoSyncStatus === 'synced_to_fudo'
                                ? `En Fudo #${ord.fudoOrderId}`
                                : 'Pendiente Fudo'}
                            </span>
                            {ord.fudoSyncStatus !== 'synced_to_fudo' && (
                              <button
                                type="button"
                                onClick={() => void handleRetryOrderFudo(ord.id)}
                                className="rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-white hover:bg-white/10 cursor-pointer"
                              >
                                Enviar a Fudo
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
