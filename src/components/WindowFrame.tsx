import { ArrowLeft, X } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import type { WindowId, WindowStackItem } from '../types/pipa';

const WINDOW_LABELS: Record<WindowId, string> = {
  nosotros: 'Nosotros',
  carta: 'Carta',
  experiencia: 'Experiencia',
  promociones: 'Promociones y Eventos',
  pedidos: 'Pedidos',
  ubicacion: 'Ubicación y Contacto',
  privacidad: 'Privacidad',
  admin: 'Administración CMS',
};

interface WindowFrameProps {
  item: WindowStackItem;
  index: number;
  total: number;
  breadcrumb: string[];
  onBack: () => void;
  onCloseAll: () => void;
  onBringForward: (index: number) => void;
  children: ReactNode;
}

export function WindowFrame({
  item,
  index,
  total,
  breadcrumb,
  onBack,
  onCloseAll,
  onBringForward,
  children,
}: WindowFrameProps) {
  const depthFromTop = total - 1 - index;
  const isFront = depthFromTop === 0;

  const scale = Math.max(0.82, 1 - depthFromTop * 0.055);
  const offsetY = -depthFromTop * 28;
  const blurPx = depthFromTop * 6;
  const brightness = Math.max(0.4, 1 - depthFromTop * 0.28);
  const rearRotateX = isFront ? 0 : -Math.min(5.5, depthFromTop * 2.1);

  // Smooth 3D card sweep inspired by warm backlit taproom glass panels
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const deltaX = Math.max(-220, Math.min(220, (item.originX - vw / 2) * 0.42));
  const deltaY = Math.max(-160, Math.min(160, (item.originY - vh / 2) * 0.42));
  const entryRotateY = Math.max(-14, Math.min(14, -(item.originX - vw / 2) * 0.024));

  return (
    <motion.div
      initial={{
        opacity: 0,
        scale: 0.72,
        x: deltaX,
        y: deltaY + 42,
        rotateX: 11,
        rotateY: entryRotateY,
        filter: 'blur(8px) brightness(0.92)',
      }}
      animate={{
        opacity: 1,
        scale,
        x: 0,
        y: offsetY,
        rotateX: rearRotateX,
        rotateY: 0,
        filter: isFront ? 'blur(0px) brightness(1)' : `blur(${blurPx}px) brightness(${brightness})`,
      }}
      exit={{
        opacity: 0,
        scale: 0.78,
        x: deltaX * 0.55,
        y: deltaY * 0.55 + 34,
        rotateX: -7,
        rotateY: -entryRotateY * 0.5,
        filter: 'blur(8px) brightness(0.85)',
        transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
      }}
      whileHover={
        !isFront
          ? {
              y: offsetY - 7,
              scale: scale + 0.014,
              transition: { duration: 0.22, ease: 'easeOut' },
            }
          : undefined
      }
      transition={{
        type: 'spring',
        stiffness: 195,
        damping: 24,
        mass: 0.9,
      }}
      style={{
        zIndex: 20 + index,
        transformPerspective: 1500,
        transformOrigin: 'center center',
      }}
      onClick={() => {
        if (!isFront) {
          onBringForward(index);
        }
      }}
      className={`fixed inset-x-3 top-20 bottom-4 mx-auto flex max-w-5xl flex-col overflow-hidden rounded-3xl border backdrop-blur-2xl sm:inset-x-6 sm:top-22 sm:bottom-6 ${
        isFront
          ? 'border-[#FDE68A]/35 bg-[#12100E]/78 shadow-[0_34px_95px_rgba(0,0,0,0.82),0_0_48px_rgba(245,158,11,0.16)] ring-1 ring-[#F59E0B]/20'
          : 'border-white/15 bg-[#12100E]/68 shadow-[0_24px_70px_rgba(0,0,0,0.7)] cursor-pointer select-none'
      }`}
      role="dialog"
      aria-label={WINDOW_LABELS[item.id]}
    >
      {/* Luminous amber-gold top & bottom edge reflections when front card settles */}
      {isFront && (
        <>
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0.15, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-x-6 top-0 z-30 h-[1.5px] origin-center bg-gradient-to-r from-transparent via-[#FDE68A]/85 to-transparent"
          />
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0.15, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 0.75 }}
            transition={{ duration: 0.65, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-x-10 bottom-0 z-30 h-[1.5px] origin-center bg-gradient-to-r from-transparent via-[#F59E0B]/70 to-transparent"
          />
          <motion.div
            aria-hidden="true"
            initial={{ x: '-110%', opacity: 0.55 }}
            animate={{ x: '210%', opacity: 0 }}
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-y-0 left-0 z-20 w-2/5 -skew-x-12 bg-gradient-to-r from-transparent via-amber-200/12 to-transparent"
          />
        </>
      )}

      {/* Window Title Bar */}
      <div className="relative z-10 flex items-center justify-between gap-4 border-b border-white/10 bg-white/[0.04] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onBack();
            }}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/90 transition-colors hover:bg-white/15 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver
          </button>

          <div className="hidden items-center gap-1.5 truncate text-xs text-white/55 sm:flex">
            {breadcrumb.map((step, i) => (
              <span key={`${step}-${i}`} className="flex items-center gap-1.5 truncate">
                {i > 0 && <span aria-hidden="true">/</span>}
                <span className={i === breadcrumb.length - 1 ? 'font-medium text-white/90' : ''}>
                  {step}
                </span>
              </span>
            ))}
          </div>
          <span className="truncate text-xs font-medium text-white sm:hidden">
            {WINDOW_LABELS[item.id]}
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onCloseAll();
          }}
          aria-label="Cerrar ventana y volver a inicio"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white/80 transition-colors hover:bg-white/15 hover:text-white shrink-0 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Smooth Content Reveal */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08, duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
        className={`relative z-10 flex-1 overflow-y-auto px-5 py-6 sm:px-8 sm:py-8 ${
          isFront ? '' : 'pointer-events-none'
        }`}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
