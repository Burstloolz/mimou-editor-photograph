import React, { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/Navbar.jsx';
import HeroShowcase from './components/HeroShowcase.jsx';
import LightboxModal from './components/LightboxModal.jsx';
import BookingDrawer from './components/BookingDrawer.jsx';
import {
  MontageSection,
  PhotographeSection,
  ServicesSection,
} from './components/StudioSections.jsx';
import {
  projectsData,
  studioShowreel,
  navTabs,
  montageMedia,
  photographeMedia,
} from './data/projectsData.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('showcase');
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedTiers, setSelectedTiers] = useState(() =>
    projectsData.reduce((acc, project) => {
      acc[project.id] = project.defaultPackage;
      return acc;
    }, {})
  );
  const [reelBasicQty, setReelBasicQty] = useState(1);
  const [quoteItems, setQuoteItems] = useState([]);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [lightboxState, setLightboxState] = useState({
    isOpen: false,
    mode: 'showcase', // 'showcase' | 'showreel' | 'montage' | 'photographe'
    index: 0,
  });

  const currentProject = projectsData[activeIndex];
  const currentTierId = selectedTiers[currentProject.id] || currentProject.defaultPackage;
  const currentPackage =
    currentProject.packages.find((p) => p.id === currentTierId) || currentProject.packages[1];

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % projectsData.length);
  }, []);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + projectsData.length) % projectsData.length);
  }, []);

  // Navigation clavier (Gauche / Droite) sur le Showcase
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (activeTab !== 'showcase' || lightboxState.isOpen || isBookingOpen) return;
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, lightboxState.isOpen, isBookingOpen, handleNext, handlePrev]);

  const handleSelectPackage = useCallback(
    (projectId, tierId) => {
      setSelectedTiers((prev) => ({ ...prev, [projectId]: tierId }));
      setQuoteItems((prev) =>
        prev.map((item) => {
          if (item.serviceId !== projectId) return item;
          const proj = projectsData.find((p) => p.id === projectId);
          const pkg = proj?.packages.find((p) => p.id === tierId);
          if (!pkg) return item;
          return {
            ...item,
            tierId: pkg.id,
            tierName: pkg.name,
            unitPrice: pkg.unitPrice,
            priceDisplay: pkg.priceDisplay,
            badge: pkg.badge,
            deliverables: pkg.deliverables,
            isPerReel: Boolean(pkg.isPerReel),
            allowQuantity: Boolean(pkg.allowQuantity),
            unitSingular: pkg.unitSingular || 'pack',
            unitPlural: pkg.unitPlural || 'packs',
            quantity: pkg.isPerReel ? reelBasicQty : 1,
          };
        })
      );
    },
    [reelBasicQty]
  );

  const handleAddToQuote = useCallback(
    (project, pkg, customQty) => {
      const resolvedQty = pkg.isPerReel ? Math.max(1, customQty ?? reelBasicQty) : 1;
      setQuoteItems((prev) => {
        const existingIndex = prev.findIndex((i) => i.serviceId === project.id);
        const entry = {
          serviceId: project.id,
          title: project.title,
          tierId: pkg.id,
          tierName: pkg.name,
          unitPrice: pkg.unitPrice,
          priceDisplay: pkg.priceDisplay,
          badge: pkg.badge,
          deliverables: pkg.deliverables,
          isPerReel: Boolean(pkg.isPerReel),
          allowQuantity: Boolean(pkg.allowQuantity),
          unitSingular: pkg.unitSingular || 'pack',
          unitPlural: pkg.unitPlural || 'packs',
          quantity: resolvedQty,
          coverImage: project.coverImage,
          previewVideoUrl: project.previewVideoUrl,
          fallbackGradient: project.fallbackGradient,
        };
        if (existingIndex >= 0) {
          const copy = [...prev];
          copy[existingIndex] = entry;
          return copy;
        }
        return [...prev, entry];
      });
      setLightboxState((prev) => ({ ...prev, isOpen: false }));
      setIsBookingOpen(true);
    },
    [reelBasicQty]
  );

  const handleUpdateReelQty = useCallback((delta) => {
    setReelBasicQty((prev) => {
      const next = Math.max(1, prev + delta);
      setQuoteItems((items) =>
        items.map((item) =>
          item.serviceId === 'reels-short-form' && item.isPerReel
            ? { ...item, quantity: next }
            : item
        )
      );
      return next;
    });
  }, []);

  const handleUpdateItemQuantity = useCallback((serviceId, delta) => {
    setQuoteItems((prev) =>
      prev.map((item) => {
        if (item.serviceId !== serviceId) return item;
        const nextQty = Math.max(1, (item.quantity || 1) + delta);
        if (serviceId === 'reels-short-form' && item.isPerReel) {
          setReelBasicQty(nextQty);
        }
        return { ...item, quantity: nextQty };
      })
    );
  }, []);

  const handleRemoveQuoteItem = useCallback((serviceId) => {
    setQuoteItems((prev) => prev.filter((item) => item.serviceId !== serviceId));
  }, []);

  const handleCycleTier = useCallback(
    (serviceId) => {
      const project = projectsData.find((p) => p.id === serviceId);
      if (!project) return;
      setQuoteItems((prev) =>
        prev.map((item) => {
          if (item.serviceId !== serviceId) return item;
          const idx = project.packages.findIndex((p) => p.id === item.tierId);
          const nextPkg = project.packages[(idx + 1) % project.packages.length];
          setSelectedTiers((t) => ({ ...t, [serviceId]: nextPkg.id }));
          return {
            ...item,
            tierId: nextPkg.id,
            tierName: nextPkg.name,
            unitPrice: nextPkg.unitPrice,
            priceDisplay: nextPkg.priceDisplay,
            badge: nextPkg.badge,
            deliverables: nextPkg.deliverables,
            isPerReel: Boolean(nextPkg.isPerReel),
            allowQuantity: Boolean(nextPkg.allowQuantity),
            unitSingular: nextPkg.unitSingular || 'pack',
            unitPlural: nextPkg.unitPlural || 'packs',
            quantity: nextPkg.isPerReel ? reelBasicQty : 1,
          };
        })
      );
    },
    [reelBasicQty]
  );

  const isCurrentInQuote = quoteItems.some(
    (item) => item.serviceId === currentProject.id && item.tierId === currentPackage.id
  );

  // Calcul du média actif dans la visionneuse
  let lightboxItem = null;
  let lightboxCollectionLength = 1;
  let lightboxCounterLabel = null;
  let lightboxPackage = null;
  let isLightboxItemInQuote = false;

  if (lightboxState.mode === 'showreel') {
    lightboxItem = studioShowreel;
    lightboxCounterLabel = 'SHOWREEL';
  } else if (lightboxState.mode === 'montage' && montageMedia.length > 0) {
    const safeIdx = ((lightboxState.index % montageMedia.length) + montageMedia.length) % montageMedia.length;
    lightboxItem = montageMedia[safeIdx];
    lightboxCollectionLength = montageMedia.length;
    lightboxCounterLabel = `${String(safeIdx + 1).padStart(2, '0')} / ${String(montageMedia.length).padStart(2, '0')}`;
  } else if (lightboxState.mode === 'photographe' && photographeMedia.length > 0) {
    const safeIdx = ((lightboxState.index % photographeMedia.length) + photographeMedia.length) % photographeMedia.length;
    lightboxItem = photographeMedia[safeIdx];
    lightboxCollectionLength = photographeMedia.length;
    lightboxCounterLabel = `${String(safeIdx + 1).padStart(2, '0')} / ${String(photographeMedia.length).padStart(2, '0')}`;
  } else {
    const safeIdx = ((lightboxState.index % projectsData.length) + projectsData.length) % projectsData.length;
    lightboxItem = projectsData[safeIdx];
    lightboxCollectionLength = projectsData.length;
    lightboxCounterLabel = `${lightboxItem.code} / 0${projectsData.length}`;
    const tierId = selectedTiers[lightboxItem.id] || lightboxItem.defaultPackage;
    lightboxPackage =
      lightboxItem.packages.find((p) => p.id === tierId) || lightboxItem.packages[1];
    isLightboxItemInQuote = quoteItems.some(
      (i) => i.serviceId === lightboxItem.id && i.tierId === lightboxPackage.id
    );
  }

  const handleLightboxPrev = () => {
    setLightboxState((prev) => ({
      ...prev,
      index: (prev.index - 1 + lightboxCollectionLength) % lightboxCollectionLength,
    }));
  };

  const handleLightboxNext = () => {
    setLightboxState((prev) => ({
      ...prev,
      index: (prev.index + 1) % lightboxCollectionLength,
    }));
  };

  // Variables CSS pour interpolation fluide 820ms des dégradés radiaux
  const bgStyle = {
    '--bg-center': currentProject.palette.center,
    '--bg-mid': currentProject.palette.mid,
    '--bg-edge': currentProject.palette.edge,
    '--bg-accent-glow': currentProject.palette.glow,
  };

  return (
    <div
      style={bgStyle}
      className="cinema-stage-bg relative min-h-screen lg:h-screen lg:max-h-screen lg:overflow-hidden overflow-x-hidden flex flex-col justify-between text-white"
    >
      <div className="pointer-events-none fixed inset-0 cinema-grain opacity-40 z-0" />

      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        quoteCount={quoteItems.length}
        onOpenBooking={() => setIsBookingOpen(true)}
        onOpenShowreel={() =>
          setLightboxState({ isOpen: true, mode: 'showreel', index: 0 })
        }
      />

      {/* Barre de navigation compacte mobile */}
      <div className="md:hidden relative z-20 px-5 pb-2">
        <div className="flex items-center justify-between p-1 rounded-full backdrop-blur-md bg-white/10 border border-white/15">
          {navTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-1.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                  active ? 'bg-white text-neutral-950 font-semibold' : 'text-white/80'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Contenu principal */}
      <main className="relative z-10 flex-1 min-h-0 flex flex-col">
        <AnimatePresence mode="wait">
          {activeTab === 'showcase' && (
            <motion.div
              key="showcase-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="flex-1 min-h-0 flex flex-col"
            >
              <HeroShowcase
                projects={projectsData}
                activeIndex={activeIndex}
                selectedPackage={currentPackage}
                reelBasicQty={reelBasicQty}
                onUpdateReelQty={handleUpdateReelQty}
                onPrev={handlePrev}
                onNext={handleNext}
                onSelectPackage={handleSelectPackage}
                onAddToQuote={handleAddToQuote}
                isCurrentInQuote={isCurrentInQuote}
                onOpenLightbox={() =>
                  setLightboxState({
                    isOpen: true,
                    mode: 'showcase',
                    index: activeIndex,
                  })
                }
              />
            </motion.div>
          )}

          {activeTab === 'montage' && (
            <MontageSection
              key="montage-view"
              videos={montageMedia}
              onOpenVideoLightbox={(idx) =>
                setLightboxState({ isOpen: true, mode: 'montage', index: idx })
              }
              onOpenBooking={() => setIsBookingOpen(true)}
            />
          )}

          {activeTab === 'photographe' && (
            <PhotographeSection
              key="photographe-view"
              photos={photographeMedia}
              onOpenPhotoLightbox={(idx) =>
                setLightboxState({ isOpen: true, mode: 'photographe', index: idx })
              }
              onOpenBooking={() => setIsBookingOpen(true)}
            />
          )}

          {activeTab === 'services' && (
            <ServicesSection
              key="services-view"
              projects={projectsData}
              selectedTiers={selectedTiers}
              quoteItems={quoteItems}
              reelBasicQty={reelBasicQty}
              onUpdateReelQty={handleUpdateReelQty}
              onSelectPackage={handleSelectPackage}
              onAddToQuote={handleAddToQuote}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Lecteur vidéo & visionneuse photo plein écran */}
      <LightboxModal
        isOpen={lightboxState.isOpen}
        item={lightboxItem}
        mode={lightboxState.mode}
        counterLabel={lightboxCounterLabel}
        selectedPackage={lightboxPackage}
        isInQuote={isLightboxItemInQuote}
        onClose={() => setLightboxState((prev) => ({ ...prev, isOpen: false }))}
        onPrev={handleLightboxPrev}
        onNext={handleLightboxNext}
        onAddToQuote={handleAddToQuote}
      />

      {/* Panneau latéral Réserver / Devis WhatsApp */}
      <BookingDrawer
        isOpen={isBookingOpen}
        quoteItems={quoteItems}
        currentProject={currentProject}
        currentPackage={currentPackage}
        reelBasicQty={reelBasicQty}
        onClose={() => setIsBookingOpen(false)}
        onRemoveItem={handleRemoveQuoteItem}
        onAddItem={handleAddToQuote}
        onUpdateQuantity={handleUpdateItemQuantity}
        onCycleTier={handleCycleTier}
        onClearQuote={() => setQuoteItems([])}
      />
    </div>
  );
}
