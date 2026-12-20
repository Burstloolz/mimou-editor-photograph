import React from 'react';
import { motion } from 'framer-motion';
import { Film, Instagram, ArrowUpRight } from 'lucide-react';
import { navTabs, CONTACT_INFO } from '../data/projectsData.js';

export default function Navbar({
  activeTab,
  onSelectTab,
  quoteCount,
  onOpenBooking,
  onOpenShowreel,
}) {
  return (
    <header className="relative z-30 w-full px-5 sm:px-8 lg:px-12 pt-5 pb-3 flex items-center justify-between gap-4 shrink-0 bg-gradient-to-b from-black/55 via-black/20 to-transparent">
      {/* Gauche : Emblème logo Mimou Editor Photograph */}
      <button
        type="button"
        onClick={() => onSelectTab('showcase')}
        className="flex items-center gap-2.5 sm:gap-3 text-white group focus:outline-none cursor-pointer flex-1 md:flex-none min-w-0 overflow-hidden"
        aria-label={CONTACT_INFO.brandName}
      >
        <span className="w-10 h-10 rounded-full bg-[#101116] border border-white/20 shadow-[0_6px_20px_rgba(0,0,0,0.45)] overflow-hidden flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 group-hover:border-white/40">
          <img
            src="/media/logo-mark.png"
            alt={CONTACT_INFO.brandName}
            className="w-full h-full object-cover"
            draggable={false}
          />
        </span>
        <span className="flex flex-col items-start leading-tight min-w-0 overflow-hidden text-left">
          <span className="font-display font-bold text-[12px] sm:text-[13px] xl:text-sm tracking-[0.12em] uppercase text-white truncate max-w-full">
            <span className="xl:hidden">Mimou</span>
            <span className="hidden xl:inline">{CONTACT_INFO.brandName}</span>
          </span>
          <span className="text-[9px] sm:text-[10px] tracking-[0.14em] uppercase text-white/65 truncate max-w-full">
            <span className="xl:hidden">Editor Photograph</span>
            <span className="hidden xl:inline">{CONTACT_INFO.brandSubtitle}</span>
          </span>
        </span>
      </button>

      {/* Centre : Navigation pilule en verre dépoli */}
      <nav
        aria-label="Navigation principale"
        className="hidden md:flex items-center p-1 rounded-full backdrop-blur-md bg-white/10 border border-white/15 shadow-[0_8px_32px_rgba(0,0,0,0.3)] shrink-0"
      >
        {navTabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`relative px-5 py-2 rounded-full text-xs font-medium tracking-wide transition-colors duration-200 cursor-pointer ${
                isActive ? 'text-neutral-950 font-semibold' : 'text-white/80 hover:text-white'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="activeNavPill"
                  transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                  className="absolute inset-0 bg-white rounded-full shadow-sm"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Droite : Instagram, Showreel & Réserver */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        <a
          href={CONTACT_INFO.instagramHref}
          target="_blank"
          rel="noopener noreferrer"
          title={`Instagram ${CONTACT_INFO.instagramHandle}`}
          aria-label={`Instagram ${CONTACT_INFO.instagramHandle}`}
          className="hidden sm:flex w-10 h-10 rounded-full backdrop-blur-md bg-white/10 border border-white/15 text-white/85 hover:bg-white/20 hover:text-white transition-all items-center justify-center"
        >
          <Instagram className="w-4 h-4" />
        </a>

        <button
          type="button"
          onClick={onOpenShowreel}
          title="Voir le showreel"
          aria-label="Voir le showreel"
          className="h-10 px-3 sm:px-3.5 rounded-full backdrop-blur-md bg-white/10 border border-white/15 text-white/85 hover:bg-white/20 hover:text-white transition-all flex items-center gap-2 text-xs font-medium cursor-pointer"
        >
          <Film className="w-4 h-4" />
          <span className="hidden xl:inline tracking-wide">Showreel</span>
        </button>

        <button
          type="button"
          onClick={onOpenBooking}
          className="relative h-10 pl-4 pr-2.5 sm:pl-5 sm:pr-3 rounded-full bg-white text-neutral-950 hover:bg-white/90 transition-all shadow-[0_10px_30px_rgba(0,0,0,0.34)] flex items-center gap-2.5 text-xs font-semibold tracking-wide cursor-pointer"
        >
          <span className="whitespace-nowrap">Réserver</span>
          <span className="relative flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full bg-neutral-950 text-white text-[10px] font-bold">
            {quoteCount > 0 ? (
              <motion.span
                key={quoteCount}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 18 }}
              >
                {quoteCount}
              </motion.span>
            ) : (
              <ArrowUpRight className="w-3 h-3" />
            )}
          </span>
        </button>
      </div>
    </header>
  );
}
