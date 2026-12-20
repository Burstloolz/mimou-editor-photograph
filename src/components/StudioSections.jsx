import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Play,
  Maximize2,
  Plus,
  Minus,
  Check,
  Film,
  Camera,
  MessageCircle,
  Phone,
  Instagram,
} from 'lucide-react';
import { CONTACT_INFO, formatDT } from '../data/projectsData.js';

function VideoGalleryCard({ item, index, onOpen }) {
  const videoRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const handleEnter = () => {
    setHovered(true);
    const v = videoRef.current;
    if (v) {
      v.play().catch(() => {});
    }
  };

  const handleLeave = () => {
    setHovered(false);
    const v = videoRef.current;
    if (v) {
      v.pause();
    }
  };

  const aspectClass =
    item.aspect === '16:9'
      ? 'aspect-video'
      : item.aspect === '1:1'
      ? 'aspect-square'
      : 'aspect-[9/16]';

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.04, 0.3), duration: 0.32 }}
      onClick={() => onOpen(item.index ?? index)}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      className={`group relative w-full ${aspectClass} rounded-2xl overflow-hidden border border-white/15 bg-neutral-950 shadow-[0_18px_48px_rgba(0,0,0,0.48)] text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-white/60`}
      aria-label={`Lire ${item.title}`}
    >
      <video
        ref={videoRef}
        src={`${item.src}#t=0.8`}
        muted
        loop
        playsInline
        preload="metadata"
        onLoadedMetadata={(e) => {
          const v = e.currentTarget;
          if (v.duration && v.duration > 0.9 && v.currentTime < 0.2) {
            v.currentTime = 0.8;
          }
        }}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />

      {/* Scrims protecteurs uniquement en haut et en bas : centre vidéo 100% net */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/60 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

      <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-[10px] tracking-[0.18em] uppercase text-white/95 font-medium">
        <span className="px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/20">
          {item.code} · {item.aspect}
        </span>
        <span className="px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/20">
          {item.duration || item.ext}
        </span>
      </div>

      <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2.5">
        <div className="min-w-0">
          <p className="text-[10px] tracking-[0.16em] uppercase text-white/65 truncate">
            {hovered ? 'Aperçu en cours' : 'Montage Vidéo'}
          </p>
          <h3 className="font-display font-bold text-sm text-white truncate mt-0.5">
            {item.title}
          </h3>
        </div>
        <span className="shrink-0 w-9 h-9 rounded-full bg-white text-neutral-950 shadow-lg flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
        </span>
      </div>
    </motion.button>
  );
}

export function MontageSection({ videos, onOpenVideoLightbox, onOpenBooking }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.3 }}
      className="flex-1 min-h-0 w-full flex flex-col px-5 sm:px-8 lg:px-12 pb-6 pt-2"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 shrink-0 pb-4">
        <div>
          <p className="text-[10px] tracking-[0.24em] uppercase text-white/60 flex items-center gap-2">
            <Film className="w-3.5 h-3.5" />
            Galerie Vidéo · {videos.length} vidéo{videos.length > 1 ? 's' : ''}
          </p>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-white mt-1">
            Montage
          </h2>
        </div>
        <p className="text-xs text-white/70 max-w-sm">
          Survolez pour un aperçu muet. Cliquez sur une vidéo pour ouvrir le lecteur plein écran avec le son.
        </p>
      </div>

      {videos.length === 0 ? (
        <div className="flex-1 rounded-3xl border border-dashed border-white/20 bg-white/[0.04] flex flex-col items-center justify-center text-center p-8 gap-3">
          <Film className="w-8 h-8 text-white/50" />
          <h3 className="font-display font-bold text-lg text-white">
            Aucune vidéo dans public/media/montage/
          </h3>
          <p className="text-xs text-white/65 max-w-md leading-relaxed">
            Ajoutez vos fichiers `.mp4`, `.mov`, `.webm` ou `.m4v` dans `public/media/montage/` puis lancez `npm run sync-media`.
          </p>
          <button
            type="button"
            onClick={onOpenBooking}
            className="mt-2 h-10 px-5 rounded-full bg-white text-neutral-950 font-semibold text-xs cursor-pointer"
          >
            Demander un devis
          </button>
        </div>
      ) : (() => {
        const landscapeVideos = videos.filter((v) => v.aspect === '16:9');
        const portraitVideos = videos.filter((v) => v.aspect !== '16:9');
        const hasMixed = landscapeVideos.length > 0 && portraitVideos.length > 0;

        if (hasMixed) {
          return (
            <div className="flex-1 min-h-0 overflow-y-auto subtle-scroll pr-1 space-y-5 pb-6">
              {landscapeVideos.length === 1 ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center rounded-3xl bg-white/[0.04] border border-white/12 p-4 sm:p-5">
                  <div className="lg:col-span-7">
                    <VideoGalleryCard
                      item={landscapeVideos[0]}
                      index={0}
                      onOpen={onOpenVideoLightbox}
                    />
                  </div>
                  <div className="lg:col-span-5 flex flex-col justify-center space-y-3 px-2 lg:px-4">
                    <span className="text-[10px] tracking-[0.22em] uppercase text-sky-300 font-semibold">
                      Sélection à la une · 01
                    </span>
                    <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight">
                      {landscapeVideos[0].title}
                    </h3>
                    <p className="text-xs sm:text-sm text-white/70 leading-relaxed max-w-md">
                      Format panoramique {landscapeVideos[0].aspect} ({landscapeVideos[0].width}×{landscapeVideos[0].height}) · Durée {landscapeVideos[0].duration || landscapeVideos[0].ext}. Cliquez pour lancer la lecture plein écran avec le son.
                    </p>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => onOpenVideoLightbox(landscapeVideos[0].index ?? 0)}
                        className="h-10 px-5 rounded-full bg-white text-neutral-950 font-semibold text-xs inline-flex items-center gap-2 hover:bg-white/90 transition-colors cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Lire en plein écran</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {landscapeVideos.map((item, idx) => (
                    <VideoGalleryCard
                      key={item.id}
                      item={item}
                      index={idx}
                      onOpen={onOpenVideoLightbox}
                    />
                  ))}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {portraitVideos.map((item, idx) => (
                  <VideoGalleryCard
                    key={item.id}
                    item={item}
                    index={landscapeVideos.length + idx}
                    onOpen={onOpenVideoLightbox}
                  />
                ))}
              </div>
              <footer className="pt-8 pb-4 border-t border-white/10 text-center space-y-2">
                <img
                  src="/media/logo-lockup.png"
                  alt={CONTACT_INFO.brandName}
                  className="w-32 sm:w-36 mx-auto block opacity-95 select-none"
                  draggable={false}
                />
                <p className="text-[11px] tracking-[0.14em] uppercase text-white/55">
                  {CONTACT_INFO.phoneDisplay} · {CONTACT_INFO.instagramHandle}
                </p>
              </footer>
            </div>
          );
        }

        return (
          <div className="flex-1 min-h-0 overflow-y-auto subtle-scroll pr-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pb-6">
              {videos.map((item, idx) => (
                <VideoGalleryCard
                  key={item.id}
                  item={item}
                  index={idx}
                  onOpen={onOpenVideoLightbox}
                />
              ))}
            </div>
          </div>
        );
      })()}
    </motion.div>
  );
}

export function PhotographeSection({ photos, onOpenPhotoLightbox, onOpenBooking }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.3 }}
      className="flex-1 min-h-0 w-full flex flex-col px-5 sm:px-8 lg:px-12 pb-6 pt-2"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 shrink-0 pb-4">
        <div>
          <p className="text-[10px] tracking-[0.24em] uppercase text-white/60 flex items-center gap-2">
            <Camera className="w-3.5 h-3.5" />
            Galerie Photo · {photos.length} photo{photos.length > 1 ? 's' : ''}
          </p>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-white mt-1">
            Photographe
          </h2>
        </div>
        <p className="text-xs text-white/70 max-w-sm">
          Cliquez sur n’importe quel cliché pour l’afficher en plein écran avec navigation clavier (← / → / Échap).
        </p>
      </div>

      {photos.length === 0 ? (
        <div className="flex-1 rounded-3xl border border-dashed border-white/20 bg-white/[0.04] flex flex-col items-center justify-center text-center p-8 gap-3">
          <Camera className="w-8 h-8 text-white/50" />
          <h3 className="font-display font-bold text-lg text-white">
            Aucune photo dans public/media/photographe/
          </h3>
          <p className="text-xs text-white/65 max-w-md leading-relaxed">
            Ajoutez vos fichiers `.jpg`, `.jpeg`, `.png` ou `.webp` dans `public/media/photographe/` puis lancez `npm run sync-media`.
          </p>
          <button
            type="button"
            onClick={onOpenBooking}
            className="mt-2 h-10 px-5 rounded-full bg-white text-neutral-950 font-semibold text-xs cursor-pointer"
          >
            Réserver une séance
          </button>
        </div>
      ) : (
        <div className="flex-1 min-h-0 overflow-y-auto subtle-scroll pr-1">
          <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 pb-6">
            {photos.map((photo, idx) => (
              <motion.button
                key={photo.id}
                type="button"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.025, 0.35), duration: 0.3 }}
                onClick={() => onOpenPhotoLightbox(idx)}
                className="group relative block w-full break-inside-avoid mb-4 rounded-2xl overflow-hidden border border-white/15 bg-neutral-950 shadow-[0_14px_36px_rgba(0,0,0,0.42)] text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-white/60"
                aria-label={`Ouvrir ${photo.title}`}
              >
                <img
                  src={photo.src}
                  alt={photo.title}
                  loading="lazy"
                  className="w-full h-auto block object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/85 via-black/35 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <span className="font-display font-semibold text-xs text-white truncate drop-shadow">
                    {photo.title}
                  </span>
                  <span className="shrink-0 w-7 h-7 rounded-full bg-white text-neutral-950 flex items-center justify-center">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
          <footer className="pt-8 pb-4 border-t border-white/10 text-center space-y-2">
            <img
              src="/media/logo-lockup.png"
              alt={CONTACT_INFO.brandName}
              className="w-32 sm:w-36 mx-auto block opacity-95 select-none"
              draggable={false}
            />
            <p className="text-[11px] tracking-[0.14em] uppercase text-white/55">
              {CONTACT_INFO.phoneDisplay} · {CONTACT_INFO.instagramHandle}
            </p>
          </footer>
        </div>
      )}
    </motion.div>
  );
}

export function ServicesSection({
  projects,
  selectedTiers,
  quoteItems,
  reelBasicQty = 1,
  onUpdateReelQty,
  onSelectPackage,
  onAddToQuote,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.3 }}
      className="flex-1 min-h-0 w-full px-5 sm:px-8 lg:px-12 pb-6 pt-2 flex flex-col justify-between gap-4 overflow-y-auto subtle-scroll"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 shrink-0">
        <div>
          <p className="text-[10px] tracking-[0.24em] uppercase text-white/60">
            Offres Sur Mesure · Mimou Editor Photograph
          </p>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-white mt-1">
            Services &amp; Packs
          </h2>
        </div>

        {/* Liens directs compacts */}
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={CONTACT_INFO.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="h-9 px-3.5 rounded-full bg-white/10 border border-white/15 hover:bg-white hover:text-neutral-950 transition-colors text-[11px] font-medium flex items-center gap-1.5"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            WhatsApp
          </a>
          <a
            href={CONTACT_INFO.phoneHref}
            className="h-9 px-3.5 rounded-full bg-white/10 border border-white/15 hover:bg-white hover:text-neutral-950 transition-colors text-[11px] font-medium flex items-center gap-1.5"
          >
            <Phone className="w-3.5 h-3.5" />
            {CONTACT_INFO.phoneShort}
          </a>
          <a
            href={CONTACT_INFO.instagramHref}
            target="_blank"
            rel="noopener noreferrer"
            className="h-9 px-3.5 rounded-full bg-white/10 border border-white/15 hover:bg-white hover:text-neutral-950 transition-colors text-[11px] font-medium flex items-center gap-1.5"
          >
            <Instagram className="w-3.5 h-3.5" />
            {CONTACT_INFO.instagramHandle}
          </a>
        </div>
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        {projects.map((project) => {
          const activeTierId = selectedTiers[project.id] || project.defaultPackage;
          const activePkg =
            project.packages.find((p) => p.id === activeTierId) || project.packages[1];
          const inQuote = quoteItems.some(
            (item) => item.serviceId === project.id && item.tierId === activePkg.id
          );

          return (
            <div
              key={project.id}
              className="rounded-3xl bg-white/[0.07] backdrop-blur-xl border border-white/15 p-5 flex flex-col justify-between gap-4 hover:border-white/30 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: project.palette.accent }}
                  />
                  <span className="text-[10px] tracking-[0.2em] uppercase text-white/55">
                    {project.code} · {project.category.split(' ')[0]}
                  </span>
                </div>
                <h3 className="font-display font-bold text-lg text-white">
                  {project.title}
                </h3>
                <p className="text-xs text-white/70 leading-relaxed mt-1.5">
                  {project.description}
                </p>

                {/* Sélecteur de pack : Basic / Pro / Cinéma */}
                <div className="flex items-center gap-2 mt-4 pt-1">
                  {project.packages.map((pkg) => {
                    const active = pkg.id === activePkg.id;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => onSelectPackage(project.id, pkg.id)}
                        className={`relative flex-1 h-9 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-white text-neutral-950 shadow-sm'
                            : 'bg-white/10 border border-white/15 text-white/80 hover:bg-white/18'
                        }`}
                      >
                        {pkg.isPopular && (
                          <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full bg-amber-300 text-neutral-950 text-[8px] font-extrabold uppercase tracking-wider shadow whitespace-nowrap">
                            Populaire
                          </span>
                        )}
                        {pkg.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-white/12">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-display font-extrabold text-2xl text-white">
                    {activePkg.isPerReel && reelBasicQty > 1
                      ? formatDT(reelBasicQty * activePkg.unitPrice)
                      : activePkg.priceDisplay}
                  </span>
                  <span className="text-[10px] tracking-[0.18em] uppercase text-white/55">
                    {activePkg.name}
                  </span>
                </div>

                {activePkg.badge && (
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                      activePkg.isPopular
                        ? 'bg-amber-300/20 border-amber-300/45 text-amber-100'
                        : 'bg-emerald-400/15 border-emerald-300/35 text-emerald-100'
                    }`}
                  >
                    {activePkg.badge}
                  </span>
                )}

                {activePkg.isPerReel && (
                  <div className="flex items-center justify-between rounded-xl bg-white/[0.06] border border-white/12 px-2.5 py-1.5">
                    <span className="text-[11px] text-white/70">Quantité (80 DT / reel)</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onUpdateReelQty?.(-1)}
                        disabled={reelBasicQty <= 1}
                        aria-label="Diminuer les reels"
                        className="w-6 h-6 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white disabled:opacity-35 hover:bg-white hover:text-neutral-950 transition-colors cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-bold text-white min-w-[18px] text-center">
                        {reelBasicQty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateReelQty?.(1)}
                        aria-label="Augmenter les reels"
                        className="w-6 h-6 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white hover:bg-white hover:text-neutral-950 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )}

                <p className="text-[11px] text-white/75 leading-relaxed min-h-[34px]">
                  {activePkg.isPerReel
                    ? `${reelBasicQty} ${reelBasicQty > 1 ? 'reels' : 'reel'} (${formatDT(
                        activePkg.unitPrice
                      )} / reel)`
                    : activePkg.deliverables}
                </p>

                {project.footnote && (
                  <p className="text-[10px] italic text-white/55 leading-snug">
                    {project.footnote}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() =>
                    onAddToQuote(
                      project,
                      activePkg,
                      activePkg.isPerReel ? reelBasicQty : 1
                    )
                  }
                  className={`w-full h-10 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    inQuote
                      ? 'bg-white/20 border border-white/40 text-white'
                      : 'bg-white text-neutral-950 hover:bg-white/90'
                  }`}
                >
                  {inQuote ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Ajouté au devis</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>
                        {activePkg.unitPrice !== null
                          ? `Ajouter · ${formatDT(
                              activePkg.unitPrice * (activePkg.isPerReel ? reelBasicQty : 1)
                            )}`
                          : 'Demander sur devis'}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
