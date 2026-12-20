import React, { useEffect, useState, useRef } from 'react';
import {
  motion,
  AnimatePresence,
  usePresence,
  useMotionValue,
  useTransform,
  animate,
} from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Maximize2,
  Plus,
  Minus,
  Check,
  Instagram,
  Phone,
  MessageCircle,
  ArrowUpRight,
} from 'lucide-react';
import { CONTACT_INFO, formatDT } from '../data/projectsData.js';

/**
 * Transition en arc courbé (Framer Motion spring : stiffness 180, damping 24)
 */
function CurvedArcFrame({ project, onOpenLightbox, isInitialMount }) {
  const [isPresent, safeToRemove] = usePresence();
  const [mediaError, setMediaError] = useState(false);
  const progress = useMotionValue(isInitialMount ? 1 : 0);

  useEffect(() => {
    setMediaError(false);
  }, [project.id]);

  useEffect(() => {
    const controls = animate(progress, isPresent ? 1 : 2, {
      type: 'spring',
      stiffness: 180,
      damping: 24,
      onComplete: () => {
        if (!isPresent && safeToRemove) {
          safeToRemove();
        }
      },
    });
    return () => controls.stop();
  }, [isPresent, progress, safeToRemove]);

  const x = useTransform(progress, (v) => {
    const factor = typeof window !== 'undefined' && window.innerWidth < 1024 ? 0.45 : 1;
    if (v <= 1) {
      const t = Math.max(0, Math.min(1, v));
      const inv = 1 - t;
      return (inv * inv * 320 + 2 * inv * t * 185 + t * t * 0) * factor;
    }
    const t = Math.max(0, Math.min(1, v - 1));
    const inv = 1 - t;
    return (inv * inv * 0 + 2 * inv * t * -125 + t * t * -330) * factor;
  });

  const y = useTransform(progress, (v) => {
    const factor = typeof window !== 'undefined' && window.innerWidth < 1024 ? 0.45 : 1;
    if (v <= 1) {
      const t = Math.max(0, Math.min(1, v));
      const inv = 1 - t;
      return (inv * inv * 195 + 2 * inv * t * -80 + t * t * 0) * factor;
    }
    const t = Math.max(0, Math.min(1, v - 1));
    const inv = 1 - t;
    return (inv * inv * 0 + 2 * inv * t * -225 + t * t * -160) * factor;
  });

  const scale = useTransform(progress, [0, 1, 2], [0.28, 1, 0.3]);
  const rotate = useTransform(progress, [0, 1, 2], [11, 0, -13]);
  const opacity = useTransform(progress, [0, 0.25, 1, 1.72, 2], [0, 0.94, 1, 0.4, 0]);

  const hasVideoPreview = Boolean(project.previewVideoUrl && !mediaError);
  const aspectClass =
    project.aspect === '9:16'
      ? 'h-[340px] sm:h-[385px] lg:h-[min(56vh,465px)] aspect-[9/16]'
      : project.aspect === '3:4' || project.aspect === '4:5'
      ? 'h-[320px] sm:h-[365px] lg:h-[min(53vh,435px)] aspect-[3/4]'
      : 'w-[310px] sm:w-[420px] lg:w-[min(36vw,490px)] aspect-video';

  return (
    <motion.div
      style={{ x, y, scale, rotate, opacity }}
      className="absolute inset-0 flex items-center justify-center pointer-events-none"
    >
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        onClick={onOpenLightbox}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenLightbox();
          }
        }}
        aria-label={`Ouvrir ${project.title}`}
        className={`pointer-events-auto relative group rounded-2xl overflow-hidden border border-white/25 bg-black shadow-[0_32px_80px_rgba(0,0,0,0.68)] cursor-pointer transition-transform duration-300 hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-white/60 ${aspectClass}`}
      >
        {/* Média net et sans voile : vidéo muette en boucle pour Montage, photo HD pour Photographie */}
        {hasVideoPreview ? (
          <video
            key={project.previewVideoUrl}
            src={project.previewVideoUrl}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onError={() => setMediaError(true)}
            className="w-full h-full object-cover"
          />
        ) : project.coverImage ? (
          <img
            src={project.coverImage}
            alt={project.title}
            onError={() => setMediaError(true)}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            draggable={false}
          />
        ) : null}

        {/* Scrims protecteurs uniquement en haut et en bas pour garder le centre net */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/65 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
        <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/20" />

        {/* Badges discrets en haut */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-[10px] tracking-[0.18em] uppercase text-white font-medium">
          <span className="px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/20 flex items-center gap-1.5">
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: project.palette.accent }}
            />
            {project.aspect}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/20">
            {project.duration}
          </span>
        </div>

        {/* Barre inférieure + bouton lecture/agrandir discret */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
          <p className="text-[10px] tracking-[0.14em] uppercase text-white/95 font-medium truncate drop-shadow">
            {project.clientTag}
          </p>
          <span className="shrink-0 w-9 h-9 rounded-full bg-white/95 text-neutral-950 shadow-lg flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
            {project.mediaType === 'video' ? (
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}

function NextThumbnailMedia({ project }) {
  const videoRef = useRef(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    setErr(false);
  }, [project.id]);

  if (project.previewVideoUrl && !err) {
    return (
      <video
        ref={videoRef}
        src={`${project.previewVideoUrl}#t=0.8`}
        muted
        playsInline
        preload="metadata"
        onLoadedMetadata={(e) => {
          const v = e.currentTarget;
          if (v.duration && v.duration > 0.9 && v.currentTime < 0.2) {
            v.currentTime = 0.8;
          }
        }}
        onError={() => setErr(true)}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
      />
    );
  }

  if (project.coverImage) {
    return (
      <img
        src={project.coverImage}
        alt={project.title}
        onError={() => setErr(true)}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        draggable={false}
      />
    );
  }

  return null;
}

export default function HeroShowcase({
  projects,
  activeIndex,
  selectedPackage,
  reelBasicQty = 1,
  onUpdateReelQty,
  onPrev,
  onNext,
  onSelectPackage,
  onAddToQuote,
  isCurrentInQuote,
  onOpenLightbox,
}) {
  const [hasInteracted, setHasInteracted] = useState(false);

  const project = projects[activeIndex];
  const nextIndex = (activeIndex + 1) % projects.length;
  const nextProject = projects[nextIndex];

  const handleNext = () => {
    setHasInteracted(true);
    onNext();
  };

  const handlePrev = () => {
    setHasInteracted(true);
    onPrev();
  };

  return (
    <div className="flex-1 min-h-0 w-full px-5 sm:px-8 lg:px-12 pb-5 pt-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-4 relative">
      {/* COLONNE GAUCHE : Navigation, titre éditorial, description, CTA, liens directs */}
      <div className="lg:col-span-4 h-full flex flex-col justify-between py-2 lg:py-4 order-2 lg:order-1">
        <div className="hidden lg:block h-4" />

        <div className="space-y-5 lg:space-y-6">
          {/* Flèches circulaires < > + compteur */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Projet précédent"
              className="w-11 h-11 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-neutral-950 transition-all duration-200 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Projet suivant"
              className="w-11 h-11 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-neutral-950 transition-all duration-200 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <div className="ml-2 flex items-center gap-2 text-[11px] tracking-[0.22em] uppercase text-white/65">
              <span className="text-white font-semibold">{project.code}</span>
              <span>/</span>
              <span>0{projects.length}</span>
            </div>
          </div>

          {/* Titre & Description */}
          <div className="min-h-[168px] sm:min-h-[185px] lg:min-h-[205px] flex flex-col justify-start">
            <AnimatePresence mode="wait">
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              >
                <p
                  className="text-[11px] font-semibold tracking-[0.22em] uppercase mb-2.5 flex items-center gap-2"
                  style={{ color: project.palette.accent }}
                >
                  <span
                    className="w-5 h-px inline-block"
                    style={{ backgroundColor: project.palette.accent }}
                  />
                  {project.category}
                </p>

                <h1 className="font-display font-extrabold text-4xl sm:text-5xl xl:text-[52px] tracking-[-0.03em] leading-[1.03] text-white">
                  {project.title}
                </h1>

                <p className="mt-4 text-sm sm:text-[15px] text-white/75 leading-relaxed max-w-sm">
                  {project.description}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bouton CTA principal */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenLightbox}
              className="group h-12 pl-6 pr-2.5 rounded-full bg-white text-neutral-950 hover:bg-white/90 transition-all shadow-[0_14px_40px_rgba(0,0,0,0.4)] flex items-center gap-3.5 text-xs font-bold tracking-wide cursor-pointer"
            >
              <span>{project.ctaLabel}</span>
              <span className="w-8 h-8 rounded-full bg-neutral-950 text-white flex items-center justify-center transition-transform duration-300 group-hover:scale-105 group-hover:rotate-6">
                {project.mediaType === 'video' ? (
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                ) : (
                  <ArrowUpRight className="w-4 h-4" />
                )}
              </span>
            </button>

            <span className="text-[11px] tracking-[0.12em] uppercase text-white/55 hidden sm:inline">
              {project.moodLabel}
            </span>
          </div>
        </div>

        {/* Bas-gauche : Liens directs Instagram, WhatsApp, Téléphone */}
        <div className="flex items-center gap-2.5 pt-6 lg:pt-0">
          <a
            href={CONTACT_INFO.instagramHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Instagram ${CONTACT_INFO.instagramHandle}`}
            title={`Instagram ${CONTACT_INFO.instagramHandle}`}
            className="w-9 h-9 rounded-full bg-white/[0.08] border border-white/15 flex items-center justify-center text-white/75 hover:text-white hover:bg-white/20 hover:border-white/35 transition-all"
          >
            <Instagram className="w-4 h-4" />
          </a>
          <a
            href={CONTACT_INFO.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`WhatsApp ${CONTACT_INFO.phoneDisplay}`}
            title={`WhatsApp ${CONTACT_INFO.phoneDisplay}`}
            className="w-9 h-9 rounded-full bg-white/[0.08] border border-white/15 flex items-center justify-center text-white/75 hover:text-white hover:bg-white/20 hover:border-white/35 transition-all"
          >
            <MessageCircle className="w-4 h-4" />
          </a>
          <a
            href={CONTACT_INFO.phoneHref}
            aria-label={`Appeler ${CONTACT_INFO.phoneDisplay}`}
            title={`Appeler ${CONTACT_INFO.phoneDisplay}`}
            className="h-9 px-3 rounded-full bg-white/[0.08] border border-white/15 flex items-center gap-2 text-white/80 hover:text-white hover:bg-white/20 hover:border-white/35 transition-all text-[11px] font-medium"
          >
            <Phone className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{CONTACT_INFO.phoneShort}</span>
          </a>
        </div>
      </div>

      {/* SCÈNE CENTRALE : Aperçu flottant avec transition en arc courbé */}
      <div className="lg:col-span-4 h-full flex flex-col items-center justify-center relative order-1 lg:order-2 min-h-[360px] sm:min-h-[410px] lg:min-h-0">
        <div
          className="pointer-events-none absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full blur-[100px] opacity-40 transition-colors duration-700"
          style={{ backgroundColor: project.palette.accent }}
        />

        <div className="relative w-full flex-1 flex items-center justify-center min-h-[340px] lg:min-h-0 z-10">
          <AnimatePresence initial={false}>
            <CurvedArcFrame
              key={project.id}
              project={project}
              onOpenLightbox={onOpenLightbox}
              isInitialMount={!hasInteracted && activeIndex === 0}
            />
          </AnimatePresence>
        </div>

        {/* Ombre portée douce au sol */}
        <div className="relative w-52 sm:w-64 h-6 -mt-2 lg:mb-4 flex items-center justify-center pointer-events-none shrink-0">
          <div className="w-full h-4 rounded-full bg-black/80 blur-xl" />
          <div
            className="absolute w-3/5 h-2.5 rounded-full blur-lg opacity-45 transition-colors duration-700"
            style={{ backgroundColor: project.palette.accent }}
          />
        </div>

        <p className="hidden lg:block text-[10px] tracking-[0.24em] uppercase text-white/45 text-center pb-1 whitespace-nowrap">
          {CONTACT_INFO.brandName} · {CONTACT_INFO.brandSubtitle}
        </p>
      </div>

      {/* COLONNE DROITE : Tarifs DT, sélecteur de pack Basic / Pro / Cinéma, Devis & carte suivant */}
      <div className="lg:col-span-4 h-full flex flex-col justify-between items-start lg:items-end py-1 lg:py-3 order-3">
        <div className="hidden lg:block h-2" />

        <div className="w-full max-w-[330px] lg:text-right flex flex-col lg:items-end space-y-3.5">
          <div>
            <p className="text-[10px] tracking-[0.22em] uppercase text-white/60 font-medium">
              Tarification · {selectedPackage.name}
            </p>
            <div className="flex flex-wrap items-baseline lg:justify-end gap-2.5 mt-1">
              <AnimatePresence mode="wait">
                <motion.span
                  key={`${project.id}-${selectedPackage.id}-${selectedPackage.isPerReel ? reelBasicQty : 1}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="font-display font-extrabold text-3xl sm:text-[38px] xl:text-[42px] tracking-tight text-white leading-none"
                >
                  {selectedPackage.isPerReel && reelBasicQty > 1
                    ? formatDT(reelBasicQty * selectedPackage.unitPrice)
                    : selectedPackage.priceDisplay}
                </motion.span>
              </AnimatePresence>
              {selectedPackage.isPerReel && reelBasicQty > 1 && (
                <span className="text-[11px] text-white/60 font-medium">
                  ({reelBasicQty} × 80 DT)
                </span>
              )}
            </div>

            {selectedPackage.badge && (
              <div className="mt-2 flex lg:justify-end">
                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wide border ${
                    selectedPackage.isPopular
                      ? 'bg-amber-300/20 border-amber-300/45 text-amber-100'
                      : 'bg-emerald-400/15 border-emerald-300/35 text-emerald-100'
                  }`}
                >
                  {selectedPackage.badge}
                </span>
              </div>
            )}
          </div>

          {/* Sélecteur circulaire de pack : Basic / Pro / Cinéma */}
          <div className="space-y-2 lg:flex lg:flex-col lg:items-end">
            <span className="text-[10px] tracking-[0.2em] uppercase text-white/55">
              Choisir un pack
            </span>
            <div className="flex items-center gap-3 pt-1">
              {project.packages.map((pkg) => {
                const isActive = pkg.id === selectedPackage.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => onSelectPackage(project.id, pkg.id)}
                    aria-pressed={isActive}
                    className={`relative w-[60px] h-[60px] rounded-full text-[11px] font-bold tracking-wide transition-all duration-200 flex items-center justify-center cursor-pointer ${
                      isActive
                        ? 'bg-white text-neutral-950 shadow-[0_10px_28px_rgba(255,255,255,0.28)] scale-105'
                        : 'bg-white/10 backdrop-blur-md border border-white/20 text-white/85 hover:bg-white/20 hover:text-white'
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

            {/* Quantité de reels pour Reels & Short-Form -> Basic (80 DT / reel) */}
            {selectedPackage.isPerReel && (
              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onUpdateReelQty?.(-1)}
                  disabled={reelBasicQty <= 1}
                  aria-label="Diminuer le nombre de reels"
                  className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-neutral-950 disabled:opacity-35 disabled:hover:bg-white/10 disabled:hover:text-white transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-semibold text-white min-w-[68px] text-center">
                  {reelBasicQty} {reelBasicQty > 1 ? 'reels' : 'reel'}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateReelQty?.(1)}
                  aria-label="Augmenter le nombre de reels"
                  className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-neutral-950 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <p className="text-[11.5px] text-white/75 leading-snug lg:text-right max-w-[310px]">
              {selectedPackage.isPerReel
                ? `${reelBasicQty} ${reelBasicQty > 1 ? 'reels' : 'reel'} (${formatDT(
                    selectedPackage.unitPrice
                  )} / reel)`
                : selectedPackage.deliverables}
            </p>

            {project.footnote && (
              <p className="text-[10px] italic text-white/55 leading-snug lg:text-right max-w-[310px]">
                {project.footnote}
              </p>
            )}
          </div>

          {/* Action Ajouter au devis */}
          <button
            type="button"
            onClick={() => onAddToQuote(project, selectedPackage, selectedPackage.isPerReel ? reelBasicQty : 1)}
            className={`h-10 px-5 rounded-full border backdrop-blur-md transition-all duration-200 text-xs font-semibold tracking-wide flex items-center gap-2 cursor-pointer ${
              isCurrentInQuote
                ? 'bg-white/20 border-white/45 text-white hover:bg-white/25'
                : 'bg-white/10 border-white/22 text-white hover:bg-white hover:text-neutral-950'
            }`}
          >
            {isCurrentInQuote ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Dans votre devis · Ouvrir</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>
                  {selectedPackage.unitPrice !== null
                    ? `Ajouter · ${formatDT(
                        selectedPackage.unitPrice * (selectedPackage.isPerReel ? reelBasicQty : 1)
                      )}`
                    : 'Demander sur devis'}
                </span>
              </>
            )}
          </button>
        </div>

        {/* Carte aperçu du projet suivant élargie (w-[316px]) pour zéro troncature */}
        <button
          type="button"
          onClick={handleNext}
          aria-label={`Passer au projet suivant : ${nextProject.title}`}
          className="mt-6 lg:mt-0 group relative w-full sm:w-[316px] p-2.5 pr-4 rounded-2xl backdrop-blur-md bg-white/10 border border-white/18 hover:bg-white/16 hover:border-white/32 transition-all duration-300 shadow-[0_16px_48px_rgba(0,0,0,0.42)] flex items-center gap-3.5 text-left cursor-pointer"
        >
          <div
            className="relative w-20 h-14 rounded-xl overflow-hidden shrink-0 border border-white/20 bg-black"
            style={{ background: nextProject.fallbackGradient }}
          >
            <NextThumbnailMedia project={nextProject} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[10px] tracking-[0.2em] uppercase text-white/60">
              Suivant · {nextProject.code}
            </p>
            <p className="font-display font-bold text-[13px] text-white leading-tight mt-0.5 whitespace-nowrap overflow-hidden text-ellipsis">
              {nextProject.title}
            </p>
            <p className="text-[10px] text-white/65 truncate mt-0.5">
              {nextProject.moodLabel}
            </p>
          </div>

          <ChevronRight className="w-4 h-4 text-white/60 group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0" />
        </button>
      </div>
    </div>
  );
}
