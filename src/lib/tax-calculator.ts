import type {
  ActivityType,
  TaxYear,
  TaxCalculationResult,
  TvaFranchiseInfo,
  Purchase,
} from "@/types";
import { ACTIVITY_RATES, TVA_SEUILS_BY_ACTIVITY } from "@/lib/constants";

// ─── Calcul principal des taxes auto-entrepreneur ─────────────────────────

export function calculateTaxes(
  chiffreAffaires: number,
  activityType: ActivityType,
  year: TaxYear,
  versementLiberatoireEnabled: boolean,
  acreEnabled: boolean,
  purchases: Purchase[]
): TaxCalculationResult {
  const rates = ACTIVITY_RATES[year][activityType];

  // Cotisations sociales (ACRE = 50% de réduction en 2025, 25% à partir de juillet 2026)
  const cotisationsBase = acreEnabled ? rates.acreRate : rates.cotisationsSociales;
  const cotisationsSociales = (chiffreAffaires * cotisationsBase) / 100;

  // CFP — Contribution à la Formation Professionnelle
  const cfp = (chiffreAffaires * rates.cfp) / 100;

  // TFCC — Taxe pour Frais de Chambre Consulaire (seulement si CA > 5 000 €)
  const tfcc = chiffreAffaires > 5_000 ? (chiffreAffaires * rates.tfcc) / 100 : 0;

  // Versement libératoire de l'IR (optionnel)
  const versementLiberatoire = versementLiberatoireEnabled
    ? (chiffreAffaires * rates.versementLiberatoire) / 100
    : null;

  const totalCharges =
    cotisationsSociales +
    cfp +
    tfcc +
    (versementLiberatoire ?? 0);

  const netAvantIR = chiffreAffaires - totalCharges;

  const isAbovePlafond = chiffreAffaires > rates.plafondCA;

  const tvaFranchise = calculateTvaFranchise(
    chiffreAffaires,
    activityType,
    purchases
  );

  return {
    chiffreAffaires,
    activityType,
    year,
    cotisationsSociales,
    cfp,
    tfcc,
    versementLiberatoire,
    totalCharges,
    netAvantIR,
    plafondCA: rates.plafondCA,
    isAbovePlafond,
    tvaFranchise,
    acreEnabled,
    acreReduction: acreEnabled ? cotisationsBase : 0,
  };
}

// ─── Calcul TVA ────────────────────────────────────────────────────────────

function calculateTvaFranchise(
  chiffreAffaires: number,
  activityType: ActivityType,
  purchases: Purchase[]
): TvaFranchiseInfo {
  const seuils = TVA_SEUILS_BY_ACTIVITY[activityType];

  const isAboveSeuil = chiffreAffaires > seuils.franchise;
  const isAboveSeuilMajore = chiffreAffaires > seuils.majore;

  // TVA collectée (20% par défaut sur le CA si assujetti — taux simplifié)
  // En régime de franchise, la TVA collectée est nulle
  const tvaCollectee = isAboveSeuil ? chiffreAffaires * 0.2 : 0;

  // TVA déductible sur les achats (uniquement pertinente si assujetti à la TVA)
  const tvaDeductible = purchases.reduce((sum, purchase) => {
    if (purchase.tvaRate === 0) return sum;
    const tvaAmount = (purchase.amount * purchase.tvaRate) / (100 + purchase.tvaRate);
    return sum + tvaAmount;
  }, 0);

  const tvaNet = isAboveSeuil ? tvaCollectee - tvaDeductible : -tvaDeductible;

  return {
    seuil: seuils.franchise,
    seuilMajore: seuils.majore,
    isAboveSeuil,
    isAboveSeuilMajore,
    tvaCollectee,
    tvaDeductible,
    tvaNet,
  };
}

// ─── Helpers de formatage ──────────────────────────────────────────────────

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatPercent(rate: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "percent",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rate / 100);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("fr-FR").format(Math.round(value));
}

// ─── Calcul du taux global ─────────────────────────────────────────────────

export function getTotalRate(
  activityType: ActivityType,
  year: TaxYear,
  versementLiberatoireEnabled: boolean,
  acreEnabled: boolean
): number {
  const rates = ACTIVITY_RATES[year][activityType];
  const cotisationsBase = acreEnabled ? rates.acreRate : rates.cotisationsSociales;
  const base = cotisationsBase + rates.cfp + rates.tfcc;
  return versementLiberatoireEnabled ? base + rates.versementLiberatoire : base;
}
