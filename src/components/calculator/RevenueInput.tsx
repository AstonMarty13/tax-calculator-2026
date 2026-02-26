import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info, AlertTriangle, TrendingUp } from "lucide-react";
import { formatCurrency, formatPercent, getTotalRate } from "@/lib/tax-calculator";
import { ACTIVITY_RATES } from "@/lib/constants";
import type { ActivityType, TaxYear } from "@/types";

interface RevenueInputProps {
  chiffreAffaires: string;
  activityType: ActivityType;
  year: TaxYear;
  versementLiberatoireEnabled: boolean;
  acreEnabled: boolean;
  onCAChange: (value: string) => void;
  onVersementLiberatoireChange: (value: boolean) => void;
  onAcreChange: (value: boolean) => void;
}

export function RevenueInput({
  chiffreAffaires,
  activityType,
  year,
  versementLiberatoireEnabled,
  acreEnabled,
  onCAChange,
  onVersementLiberatoireChange,
  onAcreChange,
}: RevenueInputProps) {
  const numCA = parseFloat(chiffreAffaires) || 0;
  const rates = ACTIVITY_RATES[year][activityType];
  const totalRate = getTotalRate(activityType, year, versementLiberatoireEnabled, acreEnabled);
  const isAbovePlafond = numCA > rates.plafondCA;

  const progressPct = rates.plafondCA > 0
    ? Math.min((numCA / rates.plafondCA) * 100, 100)
    : 0;

  return (
    <div className="space-y-5">
      {/* Chiffre d'affaires */}
      <div className="space-y-2">
        <Label htmlFor="ca-input" className="flex items-center gap-2">
          Chiffre d'affaires annuel (HT)
          <Tooltip>
            <TooltipTrigger asChild>
              <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
            </TooltipTrigger>
            <TooltipContent className="max-w-xs">
              <p>
                Saisissez votre CA annuel hors taxes. Les cotisations sont
                calculées sur ce montant. Plafond {year} : {formatCurrency(rates.plafondCA)}.
              </p>
            </TooltipContent>
          </Tooltip>
        </Label>
        <div className="relative">
          <Input
            id="ca-input"
            type="number"
            min="0"
            step="100"
            placeholder="Ex : 35 000"
            value={chiffreAffaires}
            onChange={(e) => onCAChange(e.target.value)}
            className="pr-10 text-lg font-semibold"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
            €
          </span>
        </div>

        {/* Barre de progression vers le plafond */}
        {numCA > 0 && (
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Avancement vers le plafond</span>
              <span>
                {formatCurrency(numCA)} / {formatCurrency(rates.plafondCA)}
              </span>
            </div>
            <div className="h-2 bg-secondary rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  progressPct >= 100
                    ? "bg-destructive"
                    : progressPct >= 80
                    ? "bg-amber-500"
                    : "bg-primary"
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {isAbovePlafond && (
          <Alert variant="destructive" className="py-2">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="text-sm">
              Votre CA dépasse le plafond de {formatCurrency(rates.plafondCA)}.
              Vous risquez de sortir du régime micro-entrepreneur si ce montant
              est dépassé 2 années consécutives.
            </AlertDescription>
          </Alert>
        )}
      </div>

      {/* Options fiscales */}
      <div className="space-y-3">
        <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          Options fiscales
        </p>

        {/* Taux global synthèse */}
        {numCA > 0 && (
          <div className="flex items-center gap-2 p-3 bg-primary/5 border border-primary/20 rounded-lg">
            <TrendingUp className="h-4 w-4 text-primary shrink-0" />
            <span className="text-sm">
              Taux global de charges sur votre CA :{" "}
              <strong>{formatPercent(totalRate)}</strong>
            </span>
            <Badge variant="secondary" className="ml-auto text-xs">
              {formatCurrency((numCA * totalRate) / 100)}
            </Badge>
          </div>
        )}

        {/* Versement libératoire */}
        <div className="flex items-start justify-between gap-4 p-3 rounded-lg border bg-card">
          <div className="space-y-0.5">
            <Label
              htmlFor="versement-liberatoire"
              className="font-medium cursor-pointer"
            >
              Versement libératoire de l'IR
            </Label>
            <p className="text-xs text-muted-foreground">
              Paiement forfaitaire de l'impôt sur le revenu ({formatPercent(rates.versementLiberatoire)} du CA).
              Réservé aux foyers dont le RFR N-2 ne dépasse pas 28 797 € / part.
            </p>
          </div>
          <Switch
            id="versement-liberatoire"
            checked={versementLiberatoireEnabled}
            onCheckedChange={onVersementLiberatoireChange}
          />
        </div>

        {/* ACRE */}
        <div className="flex items-start justify-between gap-4 p-3 rounded-lg border bg-card">
          <div className="space-y-0.5">
            <Label htmlFor="acre" className="font-medium cursor-pointer">
              ACRE – Aide aux créateurs
            </Label>
            <p className="text-xs text-muted-foreground">
              Réduction de 50 % des cotisations sociales pendant 12 mois (taux réduit :{" "}
              {formatPercent(rates.acreRate)}). À demander dans les 60 jours.
            </p>
          </div>
          <Switch
            id="acre"
            checked={acreEnabled}
            onCheckedChange={onAcreChange}
          />
        </div>
      </div>
    </div>
  );
}
