export type ActivityType =
  | "bic_vente"
  | "bic_services_artisanal"
  | "bic_services_commercial"
  | "bnc_liberal_ssi"
  | "bnc_liberal_cipav"
  | "location_meublee_classee";

export type TaxYear = "2025" | "2026";

export interface ActivityInfo {
  id: ActivityType;
  label: string;
  description: string;
  plafondCA: number;
  cotisationsSociales: number;
  cfp: number;
  tfcc: number;
  versementLiberatoire: number;
  acreRate: number;
}

export interface Purchase {
  id: string;
  description: string;
  amount: number;
  tvaRate: TvaRate;
  category: PurchaseCategory;
}

export type TvaRate = 0 | 5.5 | 10 | 20;

export type PurchaseCategory =
  | "materiel"
  | "fournitures"
  | "logiciel"
  | "formation"
  | "deplacement"
  | "communication"
  | "autre";

export interface TaxCalculationResult {
  chiffreAffaires: number;
  activityType: ActivityType;
  year: TaxYear;
  cotisationsSociales: number;
  cfp: number;
  tfcc: number;
  versementLiberatoire: number | null;
  totalCharges: number;
  netAvantIR: number;
  plafondCA: number;
  isAbovePlafond: boolean;
  tvaFranchise: TvaFranchiseInfo;
  acreEnabled: boolean;
  acreReduction: number;
}

export interface TvaFranchiseInfo {
  seuil: number;
  seuilMajore: number;
  isAboveSeuil: boolean;
  isAboveSeuilMajore: boolean;
  tvaCollectee: number;
  tvaDeductible: number;
  tvaNet: number;
}

export interface CalculatorState {
  chiffreAffaires: string;
  activityType: ActivityType;
  year: TaxYear;
  versementLiberatoireEnabled: boolean;
  acreEnabled: boolean;
  purchases: Purchase[];
}
