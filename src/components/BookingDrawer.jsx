import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Trash2,
  Plus,
  Minus,
  MessageCircle,
  Phone,
  Instagram,
  CheckCircle2,
  ArrowRight,
  RotateCcw,
  ShieldCheck,
  Copy,
  Check,
  ExternalLink,
} from 'lucide-react';
import {
  CONTACT_INFO,
  buildWhatsAppQuoteUrl,
  calculateQuoteTotals,
  formatDT,
} from '../data/projectsData.js';
import {
  PAYMENT_CONFIG,
  getEnabledPaymentMethods,
  calculateDepositBreakdown,
} from '../data/paymentConfig.js';

export default function BookingDrawer({
  isOpen,
  quoteItems,
  currentProject,
  currentPackage,
  reelBasicQty = 1,
  onClose,
  onRemoveItem,
  onAddItem,
  onUpdateQuantity,
  onCycleTier,
  onClearQuote,
}) {
  const enabledMethods = getEnabledPaymentMethods();
  const [selectedMethodId, setSelectedMethodId] = useState(
    () => enabledMethods[0]?.id || 'd17'
  );
  const [copiedKey, setCopiedKey] = useState(null);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [date, setDate] = useState('');
  const [brief, setBrief] = useState('');
  const [sentInfo, setSentInfo] = useState(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const totals = calculateQuoteTotals(quoteItems);
  const deposit = calculateDepositBreakdown(totals);
  const selectedMethod =
    enabledMethods.find((m) => m.id === selectedMethodId) || enabledMethods[0];

  const handleCopy = async (value, key) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      // ignore clipboard errors in restricted sandboxes
    }
  };

  const paymentPayload = selectedMethod
    ? {
        methodId: selectedMethod.id,
        methodLabel: selectedMethod.label,
        requiresDeposit: selectedMethod.requiresDeposit,
        depositPercent: deposit.depositPercent,
        depositDisplay: deposit.depositDisplay,
        remainingDisplay: deposit.remainingDisplay,
        customDepositNote: deposit.customDepositNote,
        totalDisplay: totals.totalDisplay,
      }
    : null;

  const waUrl = buildWhatsAppQuoteUrl({
    items: quoteItems,
    name,
    contact,
    date,
    brief,
    payment: paymentPayload,
    fallbackService: currentProject
      ? `${currentProject.title} (${currentPackage?.label || 'Pro'} · ${currentPackage?.priceDisplay || 'Sur devis'})`
      : '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    setSentInfo({
      name: name.trim(),
      date: date || 'À définir ensemble',
      url: waUrl,
      totalDisplay: quoteItems.length > 0 ? totals.totalDisplay : 'Sur devis',
      methodLabel: selectedMethod?.label || 'Paiement par D17',
      requiresDeposit: selectedMethod?.requiresDeposit !== false,
      depositPercent: deposit.depositPercent,
      depositDisplay: deposit.depositDisplay,
      remainingDisplay: deposit.remainingDisplay,
      customDepositNote: deposit.customDepositNote,
      hasItems: quoteItems.length > 0,
      summary:
        quoteItems.length > 0
          ? quoteItems
              .map((i) => {
                const qty = i.quantity || 1;
                const unitLabel = i.isPerReel
                  ? `${qty} ${qty > 1 ? 'reels' : 'reel'}`
                  : qty > 1
                  ? `${qty} ${i.unitPlural || 'packs'}`
                  : '';
                return `${i.title} (${i.tierId}${unitLabel ? ` · ${unitLabel}` : ''})`;
              })
              .join(', ')
          : currentProject?.title || 'Demande sur mesure',
    });
  };

  const handleReset = () => {
    setSentInfo(null);
    setName('');
    setContact('');
    setDate('');
    setBrief('');
    onClearQuote();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 280, damping: 32 }}
            role="dialog"
            aria-modal="true"
            aria-label="Réserver et demander un devis"
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-[440px] bg-neutral-950/95 backdrop-blur-2xl border-l border-white/15 shadow-[-20px_0_80px_rgba(0,0,0,0.7)] flex flex-col"
          >
            {/* En-tête */}
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-full bg-[#101116] border border-white/20 overflow-hidden shrink-0">
                  <img
                    src="/media/logo-mark.png"
                    alt={CONTACT_INFO.brandName}
                    className="w-full h-full object-cover"
                    draggable={false}
                  />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] tracking-[0.2em] uppercase text-white/55 truncate">
                    {CONTACT_INFO.brandName}
                  </p>
                  <h2 className="font-display font-bold text-lg text-white leading-tight flex items-center gap-2">
                    Réserver &amp; Devis
                    {quoteItems.length > 0 && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white text-neutral-950">
                        {quoteItems.length}
                      </span>
                    )}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer le panneau"
                className="w-9 h-9 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white/85 hover:bg-white hover:text-neutral-950 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Contenu */}
            <div className="flex-1 overflow-y-auto subtle-scroll px-6 py-5">
              <AnimatePresence mode="wait">
                {sentInfo ? (
                  <motion.div
                    key="confirmed"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    className="h-full flex flex-col items-center justify-center text-center py-8"
                  >
                    <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center text-emerald-300 mb-5">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <p className="text-[11px] tracking-[0.22em] uppercase text-emerald-300 font-medium">
                      Message prêt sur WhatsApp
                    </p>
                    <h3 className="font-display font-bold text-2xl text-white mt-2">
                      Merci, {sentInfo.name}
                    </h3>
                    <p className="text-xs text-white/70 leading-relaxed mt-2 max-w-xs">
                      Votre demande de devis a été préparée pour <span className="text-white font-medium">{CONTACT_INFO.phoneDisplay}</span>.
                    </p>

                    <div className="w-full mt-6 p-4 rounded-2xl bg-white/[0.05] border border-white/12 text-left space-y-2.5 text-xs">
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-white/55 shrink-0">Prestations</span>
                        <span className="text-white text-right">{sentInfo.summary}</span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-white/55">Date souhaitée</span>
                        <span className="text-white">{sentInfo.date}</span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-white/55">Paiement</span>
                        <span className="text-white text-right">{sentInfo.methodLabel}</span>
                      </div>
                      {sentInfo.hasItems && sentInfo.requiresDeposit && (
                        <>
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-emerald-200/90">
                              Acompte ({sentInfo.depositPercent}%)
                            </span>
                            <span className="font-semibold text-emerald-200 text-right">
                              {sentInfo.depositDisplay}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-white/55">Reste à payer</span>
                            <span className="text-white/90 text-right">
                              {sentInfo.remainingDisplay}
                            </span>
                          </div>
                          {sentInfo.customDepositNote && (
                            <p className="text-[11px] italic text-amber-200/85">
                              {sentInfo.customDepositNote}
                            </p>
                          )}
                        </>
                      )}
                      <div className="flex items-center justify-between pt-2 border-t border-white/10">
                        <span className="text-white/60">Total estimé</span>
                        <span className="font-display font-bold text-white text-right">
                          {sentInfo.totalDisplay}
                        </span>
                      </div>
                    </div>

                    <p className="text-[11px] text-white/60 leading-relaxed mt-3 max-w-xs">
                      {PAYMENT_CONFIG.screenshotReminder}
                    </p>

                    <div className="w-full mt-6 flex flex-col gap-2.5">
                      <a
                        href={sentInfo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full h-11 rounded-full bg-white text-neutral-950 font-semibold text-xs flex items-center justify-center gap-2 hover:bg-white/90 transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Rouvrir WhatsApp</span>
                      </a>
                      <button
                        type="button"
                        onClick={onClose}
                        className="w-full h-10 rounded-full bg-white/10 border border-white/15 text-white text-xs font-medium flex items-center justify-center gap-2 hover:bg-white/15 transition-colors cursor-pointer"
                      >
                        <span>Retour au portfolio</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={handleReset}
                        className="w-full h-9 text-white/55 hover:text-white text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Nouvelle demande</span>
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-6"
                  >
                    {/* Prestations sélectionnées */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[11px] font-medium tracking-[0.18em] uppercase text-white/60">
                          Prestations sélectionnées
                        </span>
                        {quoteItems.length > 0 && (
                          <button
                            type="button"
                            onClick={onClearQuote}
                            className="text-[11px] text-white/50 hover:text-white transition-colors cursor-pointer"
                          >
                            Tout effacer
                          </button>
                        )}
                      </div>

                      {quoteItems.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-white/18 bg-white/[0.04] p-4 text-center">
                          <p className="text-xs text-white/65 leading-relaxed">
                            Aucune prestation ajoutée. Ajoutez un service ou envoyez directement votre besoin sur WhatsApp.
                          </p>
                          {currentProject && currentPackage && (
                            <button
                              type="button"
                              onClick={() =>
                                onAddItem(
                                  currentProject,
                                  currentPackage,
                                  currentPackage.isPerReel ? reelBasicQty : 1
                                )
                              }
                              className="mt-3 px-4 py-2 rounded-full bg-white/12 border border-white/20 hover:bg-white hover:text-neutral-950 transition-colors text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Ajouter {currentProject.title} ({currentPackage.label} · {currentPackage.priceDisplay})
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          <AnimatePresence initial={false}>
                            {quoteItems.map((item) => (
                              <motion.div
                                key={item.serviceId}
                                layout
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, x: 24 }}
                                className="rounded-2xl bg-white/[0.06] border border-white/15 p-3.5 flex items-center gap-3"
                              >
                                <div
                                  className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-white/15 bg-black"
                                  style={{ background: item.fallbackGradient }}
                                >
                                  {item.previewVideoUrl ? (
                                    <video
                                      src={`${item.previewVideoUrl}#t=0.8`}
                                      muted
                                      playsInline
                                      preload="metadata"
                                      className="w-full h-full object-cover"
                                    />
                                  ) : item.coverImage ? (
                                    <img
                                      src={item.coverImage}
                                      alt={item.title}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : null}
                                </div>

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <h3 className="font-display font-semibold text-xs text-white truncate">
                                      {item.title}
                                    </h3>
                                    <span className="font-display font-bold text-xs text-white shrink-0">
                                      {typeof item.unitPrice === 'number'
                                        ? formatDT(item.unitPrice * (item.quantity || 1))
                                        : 'Sur devis'}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-white/60 leading-snug mt-0.5 line-clamp-2">
                                    {item.tierName} ·{' '}
                                    {item.isPerReel
                                      ? `${item.quantity || 1} ${
                                          (item.quantity || 1) > 1 ? 'reels' : 'reel'
                                        } (${formatDT(item.unitPrice)} / reel)`
                                      : item.deliverables}
                                  </p>
                                  <div className="flex flex-wrap items-center gap-2 mt-2">
                                    <button
                                      type="button"
                                      onClick={() => onCycleTier(item.serviceId)}
                                      className="text-[10px] tracking-wider uppercase font-semibold px-2.5 py-0.5 rounded-full bg-white text-neutral-950 hover:bg-white/85 transition-colors cursor-pointer"
                                      title="Changer de pack"
                                    >
                                      {item.tierId} · Changer
                                    </button>

                                    {item.allowQuantity && (
                                      <div className="flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-1.5 py-0.5">
                                        <button
                                          type="button"
                                          onClick={() => onUpdateQuantity?.(item.serviceId, -1)}
                                          disabled={(item.quantity || 1) <= 1}
                                          aria-label={`Diminuer ${item.title}`}
                                          className="w-5 h-5 rounded-full flex items-center justify-center text-white disabled:opacity-35 hover:bg-white hover:text-neutral-950 transition-colors cursor-pointer"
                                        >
                                          <Minus className="w-3 h-3" />
                                        </button>
                                        <span className="text-[10px] font-semibold text-white whitespace-nowrap px-0.5">
                                          {item.quantity || 1}{' '}
                                          {(item.quantity || 1) > 1
                                            ? item.unitPlural || 'packs'
                                            : item.unitSingular || 'pack'}
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => onUpdateQuantity?.(item.serviceId, 1)}
                                          aria-label={`Augmenter ${item.title}`}
                                          className="w-5 h-5 rounded-full flex items-center justify-center text-white hover:bg-white hover:text-neutral-950 transition-colors cursor-pointer"
                                        >
                                          <Plus className="w-3 h-3" />
                                        </button>
                                      </div>
                                    )}

                                    <button
                                      type="button"
                                      onClick={() => onRemoveItem(item.serviceId)}
                                      aria-label={`Retirer ${item.title}`}
                                      className="ml-auto text-white/45 hover:text-rose-300 transition-colors p-1 cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              </motion.div>
                            ))}
                          </AnimatePresence>

                          {/* Total estimé en DT */}
                          <div className="rounded-2xl bg-white/[0.04] border border-white/12 p-3.5 flex items-center justify-between gap-3">
                            <span className="text-xs text-white/70 font-medium">
                              Total estimé
                            </span>
                            <span className="font-display font-extrabold text-base text-white text-right">
                              {totals.totalDisplay}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Acompte & Paiement */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium tracking-[0.18em] uppercase text-white/60">
                          Acompte &amp; Paiement
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-400/15 border border-emerald-300/35 text-emerald-100 text-[10px] font-semibold">
                          Recommandé
                        </span>
                      </div>

                      {/* Calcul automatique d'acompte (30%) */}
                      <div className="rounded-2xl bg-white/[0.05] border border-white/14 p-3.5 space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-semibold text-white">
                          <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
                          <span>
                            Acompte ({deposit.depositPercent}%) pour bloquer la date
                          </span>
                        </div>

                        {quoteItems.length > 0 ? (
                          <div className="space-y-1.5 pt-1 text-xs">
                            <div className="flex items-center justify-between gap-3">
                              <span className="text-white/70">
                                Acompte ({deposit.depositPercent}%)
                              </span>
                              <span className="font-display font-extrabold text-sm text-emerald-200">
                                {deposit.depositDisplay}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                              <span className="text-white/65">Reste à payer</span>
                              <span className="font-display font-semibold text-white">
                                {deposit.remainingDisplay}
                              </span>
                            </div>
                            {deposit.customDepositNote && (
                              <p className="text-[11px] italic text-amber-200/90 pt-0.5">
                                {deposit.customDepositNote}
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className="text-[11px] text-white/60 leading-relaxed">
                            Ajoutez une prestation ci-dessus pour calculer automatiquement l’acompte de {deposit.depositPercent}% et le solde.
                          </p>
                        )}
                      </div>

                      {/* Sélecteur radio des moyens de paiement */}
                      <div
                        role="radiogroup"
                        aria-label="Moyen de paiement"
                        className="space-y-2"
                      >
                        {enabledMethods.map((method) => {
                          const active = method.id === selectedMethod?.id;
                          return (
                            <button
                              key={method.id}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() => setSelectedMethodId(method.id)}
                              className={`w-full px-3.5 py-2.5 rounded-xl border text-left flex items-center gap-3 text-xs transition-all cursor-pointer ${
                                active
                                  ? 'bg-white text-neutral-950 border-white font-semibold shadow-sm'
                                  : 'bg-white/[0.06] text-white/85 border-white/15 hover:bg-white/12'
                              }`}
                            >
                              <span
                                className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                  active ? 'border-neutral-950' : 'border-white/40'
                                }`}
                              >
                                {active && (
                                  <span className="w-2 h-2 rounded-full bg-neutral-950" />
                                )}
                              </span>
                              <span className="flex-1 truncate">{method.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Coordonnées du moyen sélectionné (zéro faux numéro) */}
                      {selectedMethod && (
                        <div className="rounded-xl bg-white/[0.04] border border-white/12 p-3 text-[11px] text-white/75 leading-relaxed space-y-2">
                          {selectedMethod.id === 'd17' &&
                            (selectedMethod.d17Phone?.trim() ? (
                              <div className="flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  {selectedMethod.accountHolder?.trim() && (
                                    <p className="text-white/55 text-[10px] uppercase tracking-wider">
                                      {selectedMethod.accountHolder}
                                    </p>
                                  )}
                                  <p className="font-mono font-semibold text-white truncate">
                                    D17 : {selectedMethod.d17Phone}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopy(selectedMethod.d17Phone.trim(), 'd17')
                                  }
                                  className="shrink-0 h-7 px-2.5 rounded-lg bg-white/10 border border-white/15 hover:bg-white hover:text-neutral-950 text-[10px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                                >
                                  {copiedKey === 'd17' ? (
                                    <>
                                      <Check className="w-3 h-3" /> Copié
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3 h-3" /> Copier
                                    </>
                                  )}
                                </button>
                              </div>
                            ) : (
                              <p>{PAYMENT_CONFIG.emptyCredentialsNotice}</p>
                            ))}

                          {selectedMethod.id === 'flouci' &&
                            (selectedMethod.flouciLink?.trim() ? (
                              <div className="flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  {selectedMethod.accountHolder?.trim() && (
                                    <p className="text-white/55 text-[10px] uppercase tracking-wider">
                                      {selectedMethod.accountHolder}
                                    </p>
                                  )}
                                  {selectedMethod.flouciLink.trim().startsWith('http') ? (
                                    <a
                                      href={selectedMethod.flouciLink.trim()}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 font-semibold text-white underline underline-offset-2 truncate max-w-full"
                                    >
                                      Ouvrir Flouci
                                      <ExternalLink className="w-3 h-3 shrink-0" />
                                    </a>
                                  ) : (
                                    <p className="font-mono font-semibold text-white truncate">
                                      Flouci : {selectedMethod.flouciLink}
                                    </p>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopy(selectedMethod.flouciLink.trim(), 'flouci')
                                  }
                                  className="shrink-0 h-7 px-2.5 rounded-lg bg-white/10 border border-white/15 hover:bg-white hover:text-neutral-950 text-[10px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                                >
                                  {copiedKey === 'flouci' ? (
                                    <>
                                      <Check className="w-3 h-3" /> Copié
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3 h-3" /> Copier
                                    </>
                                  )}
                                </button>
                              </div>
                            ) : (
                              <p>{PAYMENT_CONFIG.emptyCredentialsNotice}</p>
                            ))}

                          {selectedMethod.id === 'virement' &&
                            (selectedMethod.rib?.trim() ? (
                              <div className="flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  {(selectedMethod.bankName?.trim() ||
                                    selectedMethod.accountHolder?.trim()) && (
                                    <p className="text-white/55 text-[10px] uppercase tracking-wider truncate">
                                      {[selectedMethod.bankName, selectedMethod.accountHolder]
                                        .filter(Boolean)
                                        .join(' · ')}
                                    </p>
                                  )}
                                  <p className="font-mono font-semibold text-white break-all">
                                    RIB : {selectedMethod.rib}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopy(selectedMethod.rib.trim(), 'rib')
                                  }
                                  className="shrink-0 h-7 px-2.5 rounded-lg bg-white/10 border border-white/15 hover:bg-white hover:text-neutral-950 text-[10px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                                >
                                  {copiedKey === 'rib' ? (
                                    <>
                                      <Check className="w-3 h-3" /> Copié
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3 h-3" /> Copier
                                    </>
                                  )}
                                </button>
                              </div>
                            ) : (
                              <p>{PAYMENT_CONFIG.emptyCredentialsNotice}</p>
                            ))}

                          {selectedMethod.id === 'livraison' && (
                            <p>{selectedMethod.localNote}</p>
                          )}
                        </div>
                      )}

                      <p className="text-[11px] text-white/60 leading-relaxed">
                        {PAYMENT_CONFIG.reassuranceNotice}
                      </p>
                    </div>

                    {/* Formulaire WhatsApp */}
                    <form id="booking-whatsapp-form" onSubmit={handleSubmit} className="space-y-3.5">
                      <span className="block text-[11px] font-medium tracking-[0.18em] uppercase text-white/60">
                        Votre projet
                      </span>

                      <div>
                        <label htmlFor="booking-name" className="block text-[11px] text-white/70 mb-1.5">
                          Nom complet / Marque <span className="text-white/45">*</span>
                        </label>
                        <input
                          id="booking-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Votre nom ou nom de marque"
                          className="w-full h-10 px-3.5 rounded-xl bg-white/[0.07] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-white/50 transition-colors"
                        />
                      </div>

                      <div>
                        <label htmlFor="booking-contact" className="block text-[11px] text-white/70 mb-1.5">
                          Téléphone / Email (optionnel)
                        </label>
                        <input
                          id="booking-contact"
                          type="text"
                          value={contact}
                          onChange={(e) => setContact(e.target.value)}
                          placeholder="+216 ... ou email@domaine.com"
                          className="w-full h-10 px-3.5 rounded-xl bg-white/[0.07] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-white/50 transition-colors"
                        />
                      </div>

                      <div>
                        <label htmlFor="booking-date" className="block text-[11px] text-white/70 mb-1.5">
                          Date souhaitée / Événement
                        </label>
                        <input
                          id="booking-date"
                          type="date"
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                          className="w-full h-10 px-3.5 rounded-xl bg-white/[0.07] border border-white/15 text-xs text-white focus:outline-none focus:border-white/50 transition-colors [color-scheme:dark]"
                        />
                      </div>

                      <div>
                        <label htmlFor="booking-brief" className="block text-[11px] text-white/70 mb-1.5">
                          Détails du projet
                        </label>
                        <textarea
                          id="booking-brief"
                          rows={3}
                          value={brief}
                          onChange={(e) => setBrief(e.target.value)}
                          placeholder="Type de rendu, ambiance souhaitée, délai, lieu..."
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.07] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-white/50 transition-colors resize-none"
                        />
                      </div>
                    </form>

                    {/* Signature logo complète du studio */}
                    <div className="pt-2 pb-1 text-center">
                      <img
                        src="/media/logo-lockup.png"
                        alt="Mimou Editor Photograph"
                        className="w-36 sm:w-40 mx-auto block select-none"
                        draggable={false}
                      />
                    </div>

                    {/* Contact direct rapide */}
                    <div className="pt-2 grid grid-cols-2 gap-2.5">
                      <a
                        href={CONTACT_INFO.phoneHref}
                        className="h-10 px-3 rounded-xl bg-white/[0.07] border border-white/15 hover:bg-white/15 text-xs font-medium text-white flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{CONTACT_INFO.phoneShort}</span>
                      </a>
                      <a
                        href={CONTACT_INFO.instagramHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-10 px-3 rounded-xl bg-white/[0.07] border border-white/15 hover:bg-white/15 text-xs font-medium text-white flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Instagram className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{CONTACT_INFO.instagramHandle}</span>
                      </a>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer CTA WhatsApp */}
            {!sentInfo && (
              <div className="px-6 py-4 border-t border-white/10 bg-neutral-950/95 shrink-0">
                <button
                  type="submit"
                  form="booking-whatsapp-form"
                  className="w-full h-12 rounded-full bg-white text-neutral-950 font-semibold text-xs tracking-wide hover:bg-white/90 transition-all shadow-[0_12px_32px_rgba(255,255,255,0.12)] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>
                    Envoyer sur WhatsApp
                    {quoteItems.length > 0 && totals.hasFixed
                      ? ` · ${formatDT(totals.fixedTotal)}`
                      : ''}
                  </span>
                </button>
                <p className="text-[10px] text-center text-white/50 mt-2.5">
                  Devis personnalisé · Réponse rapide sur {CONTACT_INFO.phoneDisplay}
                </p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
