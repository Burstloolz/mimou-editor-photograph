import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Plus,
  Check,
  Film,
  Camera,
} from 'lucide-react';

export default function LightboxModal({
  isOpen,
  item,
  mode, // 'showcase' | 'showreel' | 'montage' | 'photographe'
  counterLabel,
  selectedPackage,
  onClose,
  onPrev,
  onNext,
  onAddToQuote,
  isInQuote,
}) {
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setZoomed(false);
  }, [item?.id, item?.src, isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (mode !== 'showreel' && e.key === 'ArrowLeft') onPrev?.();
      if (mode !== 'showreel' && e.key === 'ArrowRight') onNext?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, mode, onClose, onPrev, onNext]);

  if (!item) return null;

  const videoSrc = item.videoUrl || (item.type === 'montage' ? item.src : null);
  const imageSrc = item.coverImage || item.src;
  const isVideo = Boolean(videoSrc || item.embedUrl);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-2xl flex flex-col justify-between p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
        >
          {/* Barre supérieure */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-6xl mx-auto flex items-center justify-between gap-4 shrink-0"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-full bg-white/10 border border-white/15 flex items-center justify-center shrink-0 text-white">
                {isVideo ? <Film className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
              </span>
              <div className="min-w-0">
                <p className="text-[10px] tracking-[0.2em] uppercase text-white/60 truncate">
                  {counterLabel || item.code} · {item.category || (isVideo ? 'Montage Vidéo' : 'Photographie')}
                </p>
                <h2 className="font-display font-bold text-base sm:text-lg text-white truncate">
                  {item.title}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!isVideo && (
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  aria-label={zoomed ? 'Ajuster la photo' : 'Zoomer la photo'}
                  title={zoomed ? 'Ajuster' : 'Zoom'}
                  className="hidden sm:flex h-9 px-3.5 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-white hover:bg-white hover:text-neutral-950 transition-colors items-center gap-1.5 cursor-pointer"
                >
                  {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
                  <span>{zoomed ? 'Ajuster' : 'Zoom'}</span>
                </button>
              )}

              {mode !== 'showreel' && (
                <>
                  <button
                    type="button"
                    onClick={onPrev}
                    aria-label="Média précédent"
                    className="w-9 h-9 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white hover:bg-white hover:text-neutral-950 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onNext}
                    aria-label="Média suivant"
                    className="w-9 h-9 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white hover:bg-white hover:text-neutral-950 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer la visionneuse"
                className="w-9 h-9 rounded-full bg-white/15 border border-white/25 flex items-center justify-center text-white hover:bg-white hover:text-neutral-950 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Zone centrale média : plein cadre net (object-contain) + son activé pour vidéos */}
          <div className="relative flex-1 min-h-0 flex items-center justify-center my-4 overflow-hidden">
            <motion.div
              key={item.src || item.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 250, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-full max-h-full flex items-center justify-center"
            >
              {item.embedUrl ? (
                <div className="w-[90vw] max-w-4xl aspect-video rounded-2xl overflow-hidden border border-white/15 bg-black">
                  <iframe
                    src={item.embedUrl}
                    title={item.title}
                    className="w-full h-full"
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : isVideo ? (
                <video
                  key={videoSrc}
                  src={videoSrc}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[76vh] max-w-[92vw] w-auto h-auto rounded-2xl border border-white/15 bg-black shadow-2xl object-contain"
                />
              ) : (
                <div className="max-h-[78vh] max-w-[92vw] overflow-auto subtle-scroll rounded-2xl border border-white/15 bg-neutral-950 shadow-2xl">
                  <img
                    src={imageSrc}
                    alt={item.title}
                    onClick={() => setZoomed((z) => !z)}
                    className={`block mx-auto transition-transform duration-300 cursor-zoom-in ${
                      zoomed
                        ? 'max-w-none w-[140vw] sm:w-[1100px] h-auto cursor-zoom-out'
                        : 'max-h-[76vh] max-w-[90vw] w-auto h-auto object-contain'
                    }`}
                  />
                </div>
              )}
            </motion.div>
          </div>

          {/* Barre inférieure */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0"
          >
            <p className="text-xs text-white/65 truncate">
              {item.description ||
                item.specs ||
                `${item.ext || 'HD'}${item.width && item.height ? ` · ${item.width}×${item.height}` : ''}${item.aspect ? ` · Format ${item.aspect}` : ''}`}
            </p>

            {mode === 'showcase' && selectedPackage && onAddToQuote && (
              <button
                type="button"
                onClick={() => onAddToQuote(item, selectedPackage)}
                className="shrink-0 h-10 px-5 rounded-full bg-white text-neutral-950 hover:bg-white/90 transition-colors font-semibold text-xs tracking-wide flex items-center justify-center gap-2 cursor-pointer"
              >
                {isInQuote ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Dans le devis ({selectedPackage.label} · {selectedPackage.priceDisplay})</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>Ajouter ({selectedPackage.label} · {selectedPackage.priceDisplay})</span>
                  </>
                )}
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
