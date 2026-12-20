/**
 * ============================================================================
 * MIMOU EDITOR PHOTOGRAPH — CONFIGURATION PAIEMENT & ACOMPTE (DT)
 * ============================================================================
 * Modifiez ce fichier pour personnaliser le pourcentage d'acompte et vos
 * coordonnées réelles. Tant qu'un champ reste vide (''), le site n'affiche
 * aucun faux numéro et précise automatiquement :
 *   "Coordonnées envoyées sur WhatsApp dès validation de la demande"
 *
 * ----------------------------------------------------------------------------
 * INTÉGRATION FUTURE D'UN PAIEMENT EN LIGNE (Konnect / Paymee / Flouci API / ClicToPay)
 * ----------------------------------------------------------------------------
 * Pour activer un vrai paiement par carte / e-dinar plus tard sans réécrire
 * le composant `BookingDrawer.jsx` :
 *   1. Créez un endpoint backend (ex: `POST /api/payments/create-checkout`)
 *      qui appelle l'API de votre prestataire (Konnect, Paymee, Flouci API ou
 *      ClicToPay) avec `{ depositDT, totalDT, methodId, customerName, items }`
 *      et retourne `{ payUrl }`.
 *   2. Renseignez `onlineGateway.checkoutEndpoint` ci-dessous et passez
 *      `onlineGateway.enabled` à `true`.
 *   3. Dans le gestionnaire `handleSubmit` de `BookingDrawer.jsx`, si
 *      `onlineGateway.enabled` est actif, redirigez vers `payUrl` au lieu
 *      d'ouvrir uniquement WhatsApp.
 * ============================================================================
 */

export const PAYMENT_CONFIG = {
  // Changez cette valeur (ex: 30 -> 50) pour ajuster l'acompte partout sur le site
  depositPercent: 30,

  emptyCredentialsNotice:
    'Coordonnées envoyées sur WhatsApp dès validation de la demande',
  reassuranceNotice:
    "Le solde est réglé à la livraison, avant l'envoi des fichiers finaux.",
  screenshotReminder:
    "Vous pouvez envoyer la capture d'écran du paiement directement sur WhatsApp après le transfert.",

  // Activez/désactivez les moyens affichés et complétez vos vraies coordonnées ici :
  methods: {
    d17: {
      id: 'd17',
      enabled: true,
      label: 'Paiement par D17',
      shortLabel: 'D17',
      requiresDeposit: true,
      // Exemple : '25 037 583' (laissez vide pour ne rien afficher publiquement)
      d17Phone: '',
      // Exemple : 'Momen Regaya'
      accountHolder: '',
    },
    flouci: {
      id: 'flouci',
      enabled: true,
      label: 'Paiement par Flouci',
      shortLabel: 'Flouci',
      requiresDeposit: true,
      // Exemple : 'https://flouci.com/votre-lien' ou identifiant Flouci
      flouciLink: '',
      accountHolder: '',
    },
    virement: {
      id: 'virement',
      enabled: true,
      label: 'Virement bancaire (RIB)',
      shortLabel: 'Virement RIB',
      requiresDeposit: true,
      // Laissez vide tant que vous ne souhaitez pas publier votre RIB réel
      rib: '',
      bankName: '',
      accountHolder: '',
    },
    livraison: {
      id: 'livraison',
      enabled: true,
      label: 'Payer à la livraison / sur place',
      shortLabel: 'Livraison / Sur place',
      requiresDeposit: false,
      localNote:
        'Disponible pour les tournages et réservations locales éligibles.',
    },
  },

  // Passerelle en ligne optionnelle (prête pour Konnect / Paymee / Flouci API / ClicToPay)
  onlineGateway: {
    enabled: false,
    provider: 'konnect', // 'konnect' | 'paymee' | 'flouci-api' | 'clictopay'
    checkoutEndpoint: '', // ex: '/api/payments/create-checkout'
  },
};

export function getEnabledPaymentMethods() {
  const order = ['d17', 'flouci', 'virement', 'livraison'];
  return order
    .map((key) => PAYMENT_CONFIG.methods[key])
    .filter((method) => method && method.enabled);
}

export function formatDTAmount(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) return 'Sur devis';
  return `${String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} DT`;
}

export function calculateDepositBreakdown(
  totals,
  depositPercent = PAYMENT_CONFIG.depositPercent
) {
  if (totals?.hasFixed) {
    const depositAmount = Math.round((totals.fixedTotal * depositPercent) / 100);
    const remainingAmount = totals.fixedTotal - depositAmount;
    return {
      depositPercent,
      depositAmount,
      remainingAmount,
      depositDisplay: formatDTAmount(depositAmount),
      remainingDisplay: formatDTAmount(remainingAmount),
      customDepositNote: totals.hasCustom
        ? '+ acompte à définir pour les prestations sur devis'
        : null,
    };
  }

  return {
    depositPercent,
    depositAmount: null,
    remainingAmount: null,
    depositDisplay: 'À définir selon devis',
    remainingDisplay: 'À définir selon devis',
    customDepositNote: totals?.hasCustom
      ? 'Acompte calculé après chiffrage des prestations sur devis'
      : null,
  };
}
