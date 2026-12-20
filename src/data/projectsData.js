/**
 * ============================================================================
 * MIMOU EDITOR PHOTOGRAPH — CONFIGURATION DES PROJETS, TARIFS DT & MÉDIAS
 * ============================================================================
 * Les vidéos et photos sont synchronisées automatiquement par :
 *   `npm run sync-media` (exécuté aussi avant `dev` et `build`)
 *
 * Dossiers médias :
 *   - Vidéos : `public/media/montage/` (.mp4, .mov, .webm, .m4v)
 *   - Photos : `public/media/photographe/` (.jpg, .jpeg, .png, .webp)
 *
 * Le manifeste généré est importé depuis `./mediaManifest.json`.
 * ============================================================================
 */

import mediaManifest from './mediaManifest.json';

export const CONTACT_INFO = {
  brandName: 'Mimou Editor Photograph',
  brandSubtitle: 'Montage & Photographie',
  phoneDisplay: '+216 25 037 583',
  phoneShort: '25 037 583',
  phoneHref: 'tel:+21625037583',
  whatsappNumber: '21625037583',
  whatsappHref: 'https://wa.me/21625037583',
  instagramHandle: '@regaya_momen',
  instagramHref: 'https://www.instagram.com/regaya_momen/',
};

export const navTabs = [
  { id: 'showcase', label: 'Showcase' },
  { id: 'montage', label: 'Montage' },
  { id: 'photographe', label: 'Photographe' },
  { id: 'services', label: 'Services' },
];

export const montageMedia = mediaManifest.montage || [];
export const photographeMedia = mediaManifest.photographe || [];

export const mediaCounts = {
  montage: mediaManifest.counts?.montage ?? montageMedia.length,
  photographe: mediaManifest.counts?.photographe ?? photographeMedia.length,
};

export function formatDT(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) return 'Sur devis';
  return `${String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} DT`;
}

export function calculateQuoteTotals(items = []) {
  let fixedTotal = 0;
  let hasFixed = false;
  let hasCustom = false;

  for (const item of items) {
    if (typeof item.unitPrice === 'number' && Number.isFinite(item.unitPrice)) {
      hasFixed = true;
      fixedTotal += item.unitPrice * (item.quantity || 1);
    } else {
      hasCustom = true;
    }
  }

  let totalDisplay = 'Sur devis';
  if (hasFixed && hasCustom) {
    totalDisplay = `${formatDT(fixedTotal)} + prestations sur devis`;
  } else if (hasFixed) {
    totalDisplay = formatDT(fixedTotal);
  }

  return { fixedTotal, hasFixed, hasCustom, totalDisplay };
}

// Liens vers les premiers médias synchronisés (fallback gracieux si un dossier est vide)
const featuredVideo1 = montageMedia[0] || null;
const featuredVideo2 = montageMedia[1] || montageMedia[0] || null;
const featuredPhoto1 = photographeMedia[0] || null;
const featuredPhoto2 = photographeMedia[2] || photographeMedia[1] || photographeMedia[0] || null;

export const studioShowreel = {
  id: 'studio-showreel',
  code: 'REEL',
  title: 'Mimou Editor Photograph — Showreel',
  category: 'BANDE DÉMO MONTAGE',
  moodLabel: 'Teal & Obsidian',
  description:
    'Sélection signature de montages vidéo, reels dynamiques, étalonnage cinéma et direction visuelle réalisés par Mimou Editor Photograph.',
  coverImage: featuredVideo1 ? null : '/media/cinematic-montage.jpg',
  videoUrl: featuredVideo1?.src || null,
  embedUrl: null,
  aspect: featuredVideo1?.aspect || '16:9',
  mediaType: 'video',
  duration: featuredVideo1?.duration || (featuredVideo1 ? `${mediaCounts.montage} vidéos` : 'Démo'),
  clientTag: featuredVideo1?.title || 'Showreel Officiel',
  specs: 'Montage rythmé · Sound Design · Étalonnage Cinéma',
  palette: {
    center: '#1D4E56',
    mid: '#0B2027',
    edge: '#050D10',
    accent: '#7DD3FC',
    glow: 'rgba(29, 78, 86, 0.35)',
  },
  fallbackGradient: 'linear-gradient(135deg, #0B2027 0%, #1D4E56 55%, #141210 100%)',
};

export const projectsData = [
  {
    id: 'montage-cinema',
    code: '01',
    title: 'Montage Cinéma',
    category: 'POST-PRODUCTION VIDÉO',
    moodLabel: 'Teal Cinéma & Obsidian',
    description:
      'Montages commerciaux, rythme narratif millimétré, transitions fluides et sound design immersif pour sublimer chaque projet.',
    ctaLabel: 'Lancer la vidéo',
    mediaType: 'video',
    aspect: featuredVideo1?.aspect || '16:9',
    duration: featuredVideo1?.duration || featuredVideo1?.ext || 'HD',
    clientTag: featuredVideo1
      ? `Montage Cinéma · ${featuredVideo1.title}`
      : 'Montage Vidéo · Sélection',
    specs: 'Montage rythmé · DaVinci Resolve · Sound Design',
    coverImage: featuredVideo1 ? null : '/media/cinematic-montage.jpg',
    previewVideoUrl: featuredVideo1?.src || null,
    videoUrl: featuredVideo1?.src || null,
    embedUrl: null,
    targetTab: 'montage',
    sourceIndex: featuredVideo1?.index ?? 0,
    palette: {
      center: '#1D4E56',
      mid: '#0B2027',
      edge: '#050D10',
      accent: '#7DD3FC',
      glow: 'rgba(29, 78, 86, 0.35)',
    },
    fallbackGradient: 'linear-gradient(135deg, #1D4E56 0%, #0B2027 55%, #050D10 100%)',
    defaultPackage: 'Pro',
    packages: [
      {
        id: 'Basic',
        label: 'Basic',
        name: 'Pack Basic',
        unitPrice: 1000,
        priceDisplay: '1 000 DT',
        badge: null,
        deliverables: '1 film',
        allowQuantity: false,
        unitSingular: 'pack',
        unitPlural: 'packs',
      },
      {
        id: 'Pro',
        label: 'Pro',
        name: 'Pack Pro',
        unitPrice: 1700,
        priceDisplay: '1 700 DT',
        badge: '850 DT / film · -300 DT',
        deliverables: 'Pack 2 films (1h)',
        allowQuantity: true,
        unitSingular: 'pack',
        unitPlural: 'packs',
      },
      {
        id: 'Cinéma',
        label: 'Cinéma',
        name: 'Pack Cinéma',
        unitPrice: null,
        priceDisplay: 'Sur devis',
        badge: null,
        deliverables: 'Projet sur mesure / longue durée',
        allowQuantity: false,
        unitSingular: 'projet',
        unitPlural: 'projets',
      },
    ],
  },
  {
    id: 'photographie-editoriale',
    code: '02',
    title: 'Photographie Éditoriale',
    category: 'PORTRAIT & DIRECTION ARTISTIQUE',
    moodLabel: 'Charcoal & Bronze',
    description:
      'Portraits studio, mode, branding et lumière maîtrisée avec une retouche colorimétrique fine et intemporelle.',
    ctaLabel: 'Voir le projet',
    mediaType: 'photo',
    aspect: featuredPhoto1?.aspect || '4:5',
    duration: featuredPhoto1 ? `${mediaCounts.photographe} photos` : 'Studio',
    clientTag: featuredPhoto1?.title || 'Série Éditoriale',
    specs: 'Lumière sculptée · Retouche haute précision · HD & Print',
    coverImage: featuredPhoto1?.src || '/media/editorial-photography.jpg',
    previewVideoUrl: null,
    videoUrl: null,
    embedUrl: null,
    targetTab: 'photographe',
    sourceIndex: featuredPhoto1?.index ?? 0,
    palette: {
      center: '#7C5C3E',
      mid: '#261D15',
      edge: '#141210',
      accent: '#E2C7A8',
      glow: 'rgba(124, 92, 62, 0.34)',
    },
    fallbackGradient: 'linear-gradient(155deg, #7C5C3E 0%, #261D15 58%, #141210 100%)',
    defaultPackage: 'Pro',
    packages: [
      {
        id: 'Basic',
        label: 'Basic',
        name: 'Pack Basic',
        unitPrice: 400,
        priceDisplay: '400 DT',
        badge: '40 DT / photo',
        deliverables: '10 photos retouchées',
        allowQuantity: false,
        unitSingular: 'pack',
        unitPlural: 'packs',
      },
      {
        id: 'Pro',
        label: 'Pro',
        name: 'Pack Pro',
        unitPrice: 600,
        priceDisplay: '600 DT',
        badge: '30 DT / photo · -200 DT',
        deliverables: '20 photos retouchées',
        allowQuantity: true,
        unitSingular: 'pack',
        unitPlural: 'packs',
      },
      {
        id: 'Cinéma',
        label: 'Cinéma',
        name: 'Pack Cinéma',
        unitPrice: null,
        priceDisplay: 'Sur devis',
        badge: null,
        deliverables: 'Shooting complet / campagne / +20 photos',
        allowQuantity: false,
        unitSingular: 'projet',
        unitPlural: 'projets',
      },
    ],
  },
  {
    id: 'reels-short-form',
    code: '03',
    title: 'Reels & Short-Form',
    category: 'FORMAT VERTICAL HAUTE RÉTENTION',
    moodLabel: 'Ambre Brûlé & Espresso',
    description:
      'Formats verticaux Instagram et TikTok taillés pour retenir l’attention : speed ramps, rythme musical et sous-titres soignés.',
    ctaLabel: 'Lancer la vidéo',
    mediaType: 'video',
    aspect: featuredVideo2?.aspect || '9:16',
    duration: featuredVideo2?.duration || featuredVideo2?.ext || '9:16',
    clientTag: featuredVideo2?.title || 'Reel Dynamique',
    specs: 'Format 9:16 / 4:5 · Speed Ramps · Hooks visuels',
    coverImage: featuredVideo2 ? null : '/media/reels-short-form.jpg',
    previewVideoUrl: featuredVideo2?.src || null,
    videoUrl: featuredVideo2?.src || null,
    embedUrl: null,
    targetTab: 'montage',
    sourceIndex: featuredVideo2?.index ?? 0,
    palette: {
      center: '#8C4A27',
      mid: '#331B10',
      edge: '#1A120E',
      accent: '#FDBA74',
      glow: 'rgba(140, 74, 39, 0.34)',
    },
    fallbackGradient: 'linear-gradient(145deg, #8C4A27 0%, #331B10 58%, #1A120E 100%)',
    defaultPackage: 'Pro',
    packages: [
      {
        id: 'Basic',
        label: 'Basic',
        name: 'Pack Basic',
        unitPrice: 80,
        priceDisplay: '80 DT / reel',
        badge: null,
        deliverables: '1 reel',
        allowQuantity: true,
        isPerReel: true,
        unitSingular: 'reel',
        unitPlural: 'reels',
      },
      {
        id: 'Pro',
        label: 'Pro',
        name: 'Pack Pro',
        unitPrice: 250,
        priceDisplay: '250 DT',
        badge: '50 DT / reel · -150 DT',
        deliverables: 'Pack 5 reels',
        allowQuantity: true,
        unitSingular: 'pack',
        unitPlural: 'packs',
      },
      {
        id: 'Cinéma',
        label: 'Cinéma',
        name: 'Pack Cinéma',
        unitPrice: null,
        priceDisplay: 'Sur devis',
        badge: null,
        deliverables: 'Abonnement mensuel / volume personnalisé',
        allowQuantity: false,
        unitSingular: 'abonnement',
        unitPlural: 'abonnements',
      },
    ],
  },
  {
    id: 'evenements-mariages',
    code: '04',
    title: 'Événements & Mariages',
    category: 'REPORTAGE PHOTO & FILM',
    moodLabel: 'Slate Silver & Graphite',
    description:
      'Reportages photo et films récapitulatifs empreints d’émotion pour immortaliser chaque instant, regard et célébration.',
    ctaLabel: 'Voir le projet',
    mediaType: 'photo',
    aspect: featuredPhoto2?.aspect || '4:5',
    duration: 'Reportage',
    clientTag: featuredPhoto2?.title || 'Événement & Célébration',
    specs: 'Photo + Vidéo · Audio live · Rendu naturel & lumineux',
    coverImage: featuredPhoto2?.src || '/media/events-weddings.jpg',
    previewVideoUrl: null,
    videoUrl: null,
    embedUrl: null,
    targetTab: 'photographe',
    sourceIndex: featuredPhoto2?.index ?? 0,
    footnote:
      'Options sur devis : déplacement, drone, 2ème caméra, livraison express. Reel supplémentaire : 80 DT / reel.',
    palette: {
      center: '#4A525D',
      mid: '#22262D',
      edge: '#181B20',
      accent: '#E2E8F0',
      glow: 'rgba(74, 82, 93, 0.34)',
    },
    fallbackGradient: 'linear-gradient(135deg, #4A525D 0%, #22262D 58%, #181B20 100%)',
    defaultPackage: 'Pro',
    packages: [
      {
        id: 'Basic',
        label: 'Basic',
        name: 'Pack Basic',
        unitPrice: 500,
        priceDisplay: '500 DT',
        badge: null,
        deliverables:
          "Événement court (Khotba / Henné / S'dak · ~2–3h) · Photo (galerie triée & retouchée) ou Vidéo highlight (2–3 min) + 1 reel",
        allowQuantity: false,
        unitSingular: 'pack',
        unitPlural: 'packs',
      },
      {
        id: 'Pro',
        label: 'Pro',
        name: 'Pack Pro',
        isPopular: true,
        unitPrice: 1100,
        priceDisplay: '1 100 DT',
        badge: 'Populaire · Recommandé',
        deliverables:
          'Soirée / Mariage (~5–6h) · Photo + Vidéo : galerie photos retouchées + Film highlight (5–8 min) + 2 reels',
        allowQuantity: false,
        unitSingular: 'pack',
        unitPlural: 'packs',
      },
      {
        id: 'Cinéma',
        label: 'Cinéma',
        name: 'Pack Cinéma',
        unitPrice: null,
        priceDisplay: 'Sur devis',
        badge: null,
        deliverables:
          'Journée complète (Préparatifs + Cortège + Soirée) · Film long montage cinéma + teaser + reels + galerie complète (multi-cam / drone en option)',
        allowQuantity: false,
        unitSingular: 'pack',
        unitPlural: 'packs',
      },
    ],
  },
];

export function buildWhatsAppQuoteUrl({
  items = [],
  name = '',
  contact = '',
  date = '',
  brief = '',
  fallbackService = '',
  payment = null,
}) {
  const lines = [
    'Bonjour Mimou Editor Photograph,',
    'Je souhaite demander un devis / réserver :',
    '',
  ];

  if (items.length > 0) {
    lines.push('Prestations sélectionnées :');
    items.forEach((item) => {
      const qty = item.quantity || 1;
      if (item.isPerReel && typeof item.unitPrice === 'number') {
        lines.push(
          `• ${item.title} — ${item.tierId} (${qty} ${qty > 1 ? 'reels' : 'reel'} × ${formatDT(item.unitPrice)}) : ${formatDT(qty * item.unitPrice)}`
        );
      } else if (typeof item.unitPrice === 'number') {
        const unitLabel = qty > 1 ? item.unitPlural || 'packs' : item.unitSingular || 'pack';
        const qtyText = qty > 1 ? `${qty} ${unitLabel} · ` : '';
        lines.push(
          `• ${item.title} — ${item.tierId} (${qtyText}${item.deliverables}) : ${formatDT(qty * item.unitPrice)}`
        );
      } else {
        lines.push(`• ${item.title} — ${item.tierId} (${item.deliverables}) : Sur devis`);
      }
    });
    const totals = calculateQuoteTotals(items);
    lines.push('');
    lines.push(`Total estimé : ${totals.totalDisplay}`);
  } else if (fallbackService) {
    lines.push(`• Service : ${fallbackService}`);
  } else {
    lines.push('• Demande de renseignement / devis sur mesure');
  }

  if (payment) {
    lines.push('');
    lines.push('Modalités de paiement :');
    lines.push(`• Moyen choisi : ${payment.methodLabel}`);
    if (payment.requiresDeposit !== false && items.length > 0) {
      lines.push(
        `• Acompte (${payment.depositPercent}%) pour bloquer la date : ${payment.depositDisplay}${
          payment.customDepositNote ? ` (${payment.customDepositNote})` : ''
        }`
      );
      lines.push(
        `• Reste à payer : ${payment.remainingDisplay}${
          payment.customDepositNote ? ' (+ solde sur devis)' : ''
        }`
      );
      lines.push(
        "• Je pourrai envoyer la capture d'écran du paiement directement ici sur WhatsApp après le transfert."
      );
    } else if (payment.requiresDeposit === false && items.length > 0) {
      lines.push(`• Acompte (${payment.depositPercent}%) : Option paiement à la livraison / sur place demandée`);
      lines.push(`• Montant total à régler : ${payment.totalDisplay || 'Selon devis'}`);
    }
  }

  lines.push('');
  if (name.trim()) lines.push(`• Nom / Marque : ${name.trim()}`);
  if (contact.trim()) lines.push(`• Contact : ${contact.trim()}`);
  if (date.trim()) lines.push(`• Date souhaitée : ${date.trim()}`);
  if (brief.trim()) lines.push(`• Détails : ${brief.trim()}`);

  return `${CONTACT_INFO.whatsappHref}?text=${encodeURIComponent(lines.join('\n'))}`;
}
