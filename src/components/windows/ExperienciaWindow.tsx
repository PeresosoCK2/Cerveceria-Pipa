import { ArrowRight, Play } from 'lucide-react';
import { useState } from 'react';
import type { WindowId } from '../../types/pipa';

interface ExperienciaWindowProps {
  settings: Record<string, string>;
  onOpenWindow: (id: WindowId, e?: React.MouseEvent) => void;
}

export function ExperienciaWindow({ settings, onOpenWindow }: ExperienciaWindowProps) {
  const [failed, setFailed] = useState<Record<number, boolean>>({});
  const photos = (settings.experiencia_photos || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  const videoUrl = (settings.experiencia_video_url || '').trim();
  const isSafeVideo = /^https?:\/\//i.test(videoUrl);

  return (
    <div className="space-y-7">
      <div className="max-w-2xl">
        <p className="text-xs font-medium tracking-wide text-[#E59826]">
          Ambiente &amp; Noches en Rojas
        </p>
        <h1 className="font-display mt-1.5 text-3xl font-bold tracking-tight text-white">
          {settings.experiencia_title || 'Experiencia PIPA'}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-white/80">
          {settings.experiencia_description}
        </p>
      </div>

      {/* Photo Grid */}
      <div className="grid gap-4 sm:grid-cols-2">
        {photos.map((url, idx) => (
          <div
            key={`${url}-${idx}`}
            className="group relative overflow-hidden rounded-2xl border border-white/10 bg-black/40"
          >
            {!failed[idx] ? (
              <img
                src={url}
                alt={`Experiencia nocturna y gastronomía en PIPA BAR (${idx + 1})`}
                referrerPolicy="no-referrer"
                onError={() => setFailed((prev) => ({ ...prev, [idx]: true }))}
                className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="flex aspect-[16/10] items-center justify-center bg-white/[0.03] text-xs text-white/50">
                Foto de experiencia configurable desde CMS
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Optional Video Showcase Slot */}
      {isSafeVideo ? (
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/50 p-4">
          <div className="mb-3 flex items-center justify-between text-xs text-white/70">
            <span>Video del patio y barra</span>
            <Play className="h-4 w-4 text-[#E59826]" />
          </div>
          <video
            controls
            playsInline
            src={videoUrl}
            className="aspect-video w-full rounded-xl bg-black object-cover"
          />
        </div>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Video real del patio y eventos
              </h2>
              <p className="mt-1 text-xs text-white/65">
                Podés cargar el link directo MP4 o reel desde el panel de Administración para mostrarlo acá.
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => onOpenWindow('promociones', e)}
              className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-xl bg-[#E59826] px-4 py-2 text-xs font-semibold text-[#0C0B0A] hover:bg-[#F59E0B] whitespace-nowrap shrink-0 cursor-pointer sm:self-auto"
            >
              Ver Promos y Eventos
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
