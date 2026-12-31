import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface LightboxItem {
  src: string;
  alt: string;
}

const LABELS = {
  pt: {
    close: 'Fechar visualização',
    zoomIn: 'Aumentar zoom',
    zoomOut: 'Diminuir zoom',
    reset: 'Repor zoom',
    fullscreen: 'Ecrã inteiro',
    exitFullscreen: 'Sair de ecrã inteiro',
    prev: 'Imagem anterior',
    next: 'Próxima imagem',
    hint: 'Esc para fechar · Duplo clique para zoom',
  },
  en: {
    close: 'Close viewer',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    reset: 'Reset zoom',
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit fullscreen',
    prev: 'Previous image',
    next: 'Next image',
    hint: 'Esc to close · Double-click to zoom',
  },
  fr: {
    close: 'Fermer l’aperçu',
    zoomIn: 'Zoom avant',
    zoomOut: 'Zoom arrière',
    reset: 'Réinitialiser le zoom',
    fullscreen: 'Plein écran',
    exitFullscreen: 'Quitter le plein écran',
    prev: 'Image précédente',
    next: 'Image suivante',
    hint: 'Échap pour fermer · Double-clic pour zoomer',
  },
  sw: {
    close: 'Funga picha',
    zoomIn: 'Kuza picha',
    zoomOut: 'Punguza ukubwa',
    reset: 'Rudisha ukubwa',
    fullscreen: 'Skrini nzima',
    exitFullscreen: 'Toka skrini nzima',
    prev: 'Picha iliyopita',
    next: 'Picha inayofuata',
    hint: 'Esc kufunga · Bofya mara mbili kukuza',
  },
  ar: {
    close: 'إغلاق العرض',
    zoomIn: 'تكبير',
    zoomOut: 'تصغير',
    reset: 'إعادة الضبط',
    fullscreen: 'ملء الشاشة',
    exitFullscreen: 'الخروج من ملء الشاشة',
    prev: 'الصورة السابقة',
    next: 'الصورة التالية',
    hint: 'Esc للإغلاق · نقر مزدوج للتكبير',
  },
} as const;

function isLightboxEligible(img: HTMLImageElement): boolean {
  if (!img.currentSrc && !img.src) return false;
  if (img.closest('[data-no-lightbox="true"]')) return false;
  if (img.closest('#hdc-global-lightbox')) return false;
  if (img.closest('header button[aria-label]')) {
    const src = img.getAttribute('src') || '';
    if (src.includes('Log_tipo_HD_Computer')) return false;
  }
  const src = img.currentSrc || img.getAttribute('src') || '';
  if (src.includes('Log_tipo_HD_Computer')) return false;

  const rect = img.getBoundingClientRect();
  if (rect.width < 64 || rect.height < 64) return false;
  return true;
}

export function GlobalImageLightbox() {
  const { language } = useLanguage();
  const labels = LABELS[language] ?? LABELS.pt;
  const isRtl = language === 'ar';

  const [items, setItems] = useState<LightboxItem[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [zoom, setZoom] = useState(1);
  const [isNativeFs, setIsNativeFs] = useState(false);

  const overlayRef = useRef<HTMLDivElement>(null);
  const isOpen = activeIndex >= 0 && items[activeIndex] !== undefined;
  const activeItem = isOpen ? items[activeIndex] : null;

  const close = useCallback(() => {
    setActiveIndex(-1);
    setZoom(1);
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => undefined);
    }
  }, []);

  const goPrev = useCallback(() => {
    setZoom(1);
    setActiveIndex((prev) => (prev <= 0 ? items.length - 1 : prev - 1));
  }, [items.length]);

  const goNext = useCallback(() => {
    setZoom(1);
    setActiveIndex((prev) => (prev >= items.length - 1 ? 0 : prev + 1));
  }, [items.length]);

  const toggleNativeFullscreen = useCallback(async () => {
    const el = overlayRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        if (el.requestFullscreen) {
          await el.requestFullscreen();
        }
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Safe fallback inside restricted iframes: modal already covers 100vw x 100vh
    }
  }, []);

  useEffect(() => {
    const handleFsChange = () => {
      setIsNativeFs(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Global delegated capture click listener for ANY content image
  useEffect(() => {
    const handleClickCapture = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('#hdc-global-lightbox')) return;

      const img =
        target instanceof HTMLImageElement
          ? target
          : target.closest('img');

      if (!img || !isLightboxEligible(img)) return;

      event.preventDefault();
      event.stopPropagation();

      const clickedSrc = img.currentSrc || img.src;
      const allEligible = Array.from(
        document.querySelectorAll('#root img')
      ).filter((el): el is HTMLImageElement => el instanceof HTMLImageElement && isLightboxEligible(el));

      const unique: LightboxItem[] = [];
      const seen = new Set<string>();
      for (const el of allEligible) {
        const src = el.currentSrc || el.src;
        if (!src || seen.has(src)) continue;
        seen.add(src);
        unique.push({ src, alt: el.alt || '' });
      }

      const idx = unique.findIndex((item) => item.src === clickedSrc);
      setItems(unique.length > 0 ? unique : [{ src: clickedSrc, alt: img.alt || '' }]);
      setActiveIndex(idx >= 0 ? idx : 0);
      setZoom(1);
    };

    document.addEventListener('click', handleClickCapture, true);
    return () => document.removeEventListener('click', handleClickCapture, true);
  }, []);

  // Keyboard shortcuts & body scroll lock
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft' && items.length > 1) {
        if (isRtl) goNext();
        else goPrev();
      } else if (e.key === 'ArrowRight' && items.length > 1) {
        if (isRtl) goPrev();
        else goNext();
      } else if (e.key === '+' || e.key === '=') {
        setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))));
      } else if (e.key === '-') {
        setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))));
      } else if (e.key === '0') {
        setZoom(1);
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, close, goPrev, goNext, items.length, isRtl]);

  if (!isOpen || !activeItem) return null;

  return (
    <div
      id="hdc-global-lightbox"
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={activeItem.alt || labels.fullscreen}
      data-no-translate="true"
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-[100] flex flex-col bg-[#020B1C]/96 text-white backdrop-blur-md"
      onClick={close}
    >
      {/* Top control bar */}
      <div
        className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#04122B]/80 px-3 py-2.5 sm:px-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0 flex-1">
          {items.length > 1 && (
            <span className="me-2 inline-flex rounded-full bg-[#F5B922]/20 px-2 py-0.5 text-[11px] font-bold text-[#FFD43B] tabular-nums">
              {activeIndex + 1} / {items.length}
            </span>
          )}
          <span className="truncate text-xs font-medium text-slate-200 sm:text-sm">
            {activeItem.alt || 'HD Computer'}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
            aria-label={labels.zoomOut}
            title={labels.zoomOut}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white hover:bg-white/15 cursor-pointer"
          >
            <ZoomOut className="h-4 w-4" />
          </button>

          <span className="hidden min-w-[46px] text-center font-mono-num text-xs font-bold text-[#FFD43B] sm:inline-block">
            {Math.round(zoom * 100)}%
          </span>

          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
            aria-label={labels.zoomIn}
            title={labels.zoomIn}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white hover:bg-white/15 cursor-pointer"
          >
            <ZoomIn className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label={labels.reset}
            title={labels.reset}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white hover:bg-white/15 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => void toggleNativeFullscreen()}
            aria-label={isNativeFs ? labels.exitFullscreen : labels.fullscreen}
            title={isNativeFs ? labels.exitFullscreen : labels.fullscreen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#F5B922]/40 bg-[#F5B922]/15 text-[#FFD43B] hover:bg-[#F5B922]/25 cursor-pointer"
          >
            {isNativeFs ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={close}
            aria-label={labels.close}
            title={labels.close}
            className="ms-1 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#F5B922] text-[#041838] hover:brightness-105 cursor-pointer"
          >
            <X className="h-5 w-5 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Main image stage */}
      <div
        className="relative flex flex-1 items-center justify-center overflow-auto p-3 sm:p-6"
        onWheel={(e) => {
          if (e.ctrlKey || zoom > 1) {
            e.preventDefault();
            setZoom((z) =>
              Math.min(3, Math.max(0.5, Number((z + (e.deltaY < 0 ? 0.15 : -0.15)).toFixed(2))))
            );
          }
        }}
      >
        {items.length > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label={labels.prev}
            className={`absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#041838]/80 text-white shadow-lg transition-colors hover:bg-[#F5B922] hover:text-[#041838] cursor-pointer ${
              isRtl ? 'right-3 sm:right-5' : 'left-3 sm:left-5'
            }`}
          >
            {isRtl ? <ChevronRight className="h-6 w-6" /> : <ChevronLeft className="h-6 w-6" />}
          </button>
        )}

        <img
          src={activeItem.src}
          alt={activeItem.alt}
          onClick={(e) => e.stopPropagation()}
          onDoubleClick={(e) => {
            e.stopPropagation();
            setZoom((z) => (z > 1 ? 1 : 2));
          }}
          className={`max-h-[84vh] max-w-[92vw] rounded-xl object-contain shadow-2xl transition-transform duration-200 select-none ${
            zoom > 1 ? 'cursor-zoom-out' : 'cursor-zoom-in'
          }`}
          style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
        />

        {items.length > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            aria-label={labels.next}
            className={`absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#041838]/80 text-white shadow-lg transition-colors hover:bg-[#F5B922] hover:text-[#041838] cursor-pointer ${
              isRtl ? 'left-3 sm:left-5' : 'right-3 sm:right-5'
            }`}
          >
            {isRtl ? <ChevronLeft className="h-6 w-6" /> : <ChevronRight className="h-6 w-6" />}
          </button>
        )}
      </div>

      {/* Bottom subtle hint bar */}
      <div
        className="shrink-0 py-1.5 text-center text-[11px] text-slate-400"
        onClick={(e) => e.stopPropagation()}
      >
        {labels.hint}
      </div>
    </div>
  );
}
