import type { ActivityInfo, ActivityType, TaxYear, TvaRate, PurchaseCategory } from "@/types";

// ─── Taux de cotisations sociales et fiscales ──────────────────────────────
// Sources: URSSAF, Service-Public.fr (données 2025 et 2026)

const ACTIVITY_RATES_2025: Record<ActivityType, Omit<ActivityInfo, "id" | "label" | "description">> = {
  bic_vente: {
    plafondCA: 188_700,
    cotisationsSociales: 12.3,
    cfp: 0.1,
    tfcc: 0.015,
    versementLiberatoire: 1.0,
    acreRate: 6.15,
  },
  bic_services_artisanal: {
    plafondCA: 77_700,
    cotisationsSociales: 21.2,
    cfp: 0.3,
    tfcc: 0.48,
    versementLiberatoire: 1.7,
    acreRate: 10.6,
  },
  bic_services_commercial: {
    plafondCA: 77_700,
    cotisationsSociales: 21.2,
    cfp: 0.3,
    tfcc: 0.044,
    versementLiberatoire: 1.7,
    acreRate: 10.6,
  },
  bnc_liberal_ssi: {
    plafondCA: 77_700,
    cotisationsSociales: 24.6,
    cfp: 0.2,
    tfcc: 0,
    versementLiberatoire: 2.2,
    acreRate: 12.3,
  },
  bnc_liberal_cipav: {
    plafondCA: 77_700,
    cotisationsSociales: 23.2,
    cfp: 0.2,
    tfcc: 0,
    versementLiberatoire: 2.2,
    acreRate: 11.6,
  },
  location_meublee_classee: {
    plafondCA: 188_700,
    cotisationsSociales: 6.0,
    cfp: 0.1,
    tfcc: 0,
    versementLiberatoire: 1.0,
    acreRate: 3.0,
  },
};

const ACTIVITY_RATES_2026: Record<ActivityType, Omit<ActivityInfo, "id" | "label" | "description">> = {
  bic_vente: {
    plafondCA: 203_100,
    cotisationsSociales: 12.3,
    cfp: 0.2,
    tfcc: 0.015,
    versementLiberatoire: 1.0,
    acreRate: 6.15,
  },
  bic_services_artisanal: {
    plafondCA: 83_600,
    cotisationsSociales: 21.2,
    cfp: 0.3,
    tfcc: 0.48,
    versementLiberatoire: 1.7,
    acreRate: 10.6,
  },
  bic_services_commercial: {
    plafondCA: 83_600,
    cotisationsSociales: 21.2,
    cfp: 0.3,
    tfcc: 0.044,
    versementLiberatoire: 1.7,
    acreRate: 10.6,
  },
  bnc_liberal_ssi: {
    // +1 point au 1er janvier 2026
    plafondCA: 83_600,
    cotisationsSociales: 25.6,
    cfp: 0.2,
    tfcc: 0,
    versementLiberatoire: 2.2,
    acreRate: 12.8,
  },
  bnc_liberal_cipav: {
    plafondCA: 83_600,
    cotisationsSociales: 23.2,
    cfp: 0.2,
    tfcc: 0,
    versementLiberatoire: 2.2,
    acreRate: 11.6,
  },
  location_meublee_classee: {
    plafondCA: 203_100,
    cotisationsSociales: 6.0,
    cfp: 0,
    tfcc: 0,
    versementLiberatoire: 1.0,
    acreRate: 3.0,
  },
};

export const ACTIVITY_RATES: Record<TaxYear, Record<ActivityType, Omit<ActivityInfo, "id" | "label" | "description">>> = {
  "2025": ACTIVITY_RATES_2025,
  "2026": ACTIVITY_RATES_2026,
};

// ─── Libellés des activités ────────────────────────────────────────────────

export const ACTIVITY_LABELS: Record<ActivityType, { label: string; description: string }> = {
  bic_vente: {
    label: "BIC – Vente de marchandises",
    description: "Achat/revente, fournitures, hébergement (hôtel, chambre d'hôtes)",
  },
  bic_services_artisanal: {
    label: "BIC – Services artisanaux",
    description: "Artisans immatriculés à la Chambre des Métiers (plombier, menuisier...)",
  },
  bic_services_commercial: {
    label: "BIC – Services commerciaux",
    description: "Prestations de services commerciales (non artisanales)",
  },
  bnc_liberal_ssi: {
    label: "BNC – Professions libérales (SSI)",
    description: "Consultants, formateurs, coachs, web designers, développeurs...",
  },
  bnc_liberal_cipav: {
    label: "BNC – Professions libérales (CIPAV)",
    description: "Architectes, géomètres, guides de montagne, ostéopathes...",
  },
  location_meublee_classee: {
    label: "Location meublée de tourisme classée",
    description: "Gîtes classés, chambres d'hôtes labellisées",
  },
};

// ─── Seuils TVA franchise en base 2025 ────────────────────────────────────
// (réforme 2026 suspendue — seuils 2025 toujours en vigueur en févr. 2026)

export interface TvaSeuils {
  franchise: number;
  majore: number;
}

export const TVA_SEUILS_BY_ACTIVITY: Record<ActivityType, TvaSeuils> = {
  bic_vente: { franchise: 85_000, majore: 93_500 },
  bic_services_artisanal: { franchise: 37_500, majore: 41_250 },
  bic_services_commercial: { franchise: 37_500, majore: 41_250 },
  bnc_liberal_ssi: { franchise: 37_500, majore: 41_250 },
  bnc_liberal_cipav: { franchise: 37_500, majore: 41_250 },
  location_meublee_classee: { franchise: 85_000, majore: 93_500 },
};

export const TVA_RATES: TvaRate[] = [0, 5.5, 10, 20];

export const TVA_RATE_LABELS: Record<TvaRate, string> = {
  0: "0% – Exonéré",
  5.5: "5,5% – Taux réduit",
  10: "10% – Taux intermédiaire",
  20: "20% – Taux normal",
};

// ─── Catégories d'achats ───────────────────────────────────────────────────

export const PURCHASE_CATEGORY_LABELS: Record<PurchaseCategory, string> = {
  materiel: "Matériel & équipement",
  fournitures: "Fournitures de bureau",
  logiciel: "Logiciel & abonnement",
  formation: "Formation professionnelle",
  deplacement: "Déplacement & transport",
  communication: "Communication & publicité",
  autre: "Autre",
};

// ─── Taux TVA le plus courant par catégorie (pour pré-remplissage) ─────────

export const DEFAULT_TVA_BY_CATEGORY: Record<PurchaseCategory, TvaRate> = {
  materiel: 20,
  fournitures: 20,
  logiciel: 20,
  formation: 20,
  deplacement: 10,
  communication: 20,
  autre: 20,
};
