import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Info, CheckCircle, AlertTriangle, TrendingDown } from "lucide-react";
import { formatCurrency, formatPercent } from "@/lib/tax-calculator";
import { ACTIVITY_RATES, ACTIVITY_LABELS } from "@/lib/constants";
import type { TaxCalculationResult } from "@/types";

interface TaxResultsProps {
  result: TaxCalculationResult;
}

interface LineItemProps {
  label: string;
  amount: number;
  rate?: number;
  tooltip?: string;
  isTotal?: boolean;
  isNegative?: boolean;
}

function LineItem({ label, amount, rate, tooltip, isTotal, isNegative }: LineItemProps) {
  return (
    <TableRow className={isTotal ? "border-t-2 font-semibold bg-muted/30" : ""}>
      <TableCell className={`py-2 ${isTotal ? "font-semibold" : ""}`}>
        <div className="flex items-center gap-1.5">
          {label}
          {tooltip && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help shrink-0" />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p>{tooltip}</p>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      </TableCell>
      {rate !== undefined && (
        <TableCell className="py-2 text-right text-muted-foreground text-sm">
          {formatPercent(rate)}
        </TableCell>
      )}
      <TableCell
        className={`py-2 text-right font-mono ${
          isTotal
            ? "text-base font-bold"
            : isNegative
            ? "text-destructive"
            : ""
        }`}
      >
        {isNegative ? "−" : ""}{formatCurrency(amount)}
      </TableCell>
    </TableRow>
  );
}

export function TaxResults({ result }: TaxResultsProps) {
  const rates = ACTIVITY_RATES[result.year][result.activityType];
  const activityLabel = ACTIVITY_LABELS[result.activityType].label;

  const showIRNote = result.versementLiberatoire === null;
  const estimatedIR = result.netAvantIR * 0.11; // taux marginal indicatif

  return (
    <div className="space-y-4">
      {/* En-tête synthèse */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <SummaryCard
          title="CA brut"
          value={formatCurrency(result.chiffreAffaires)}
          subtitle="Hors taxes"
          color="default"
        />
        <SummaryCard
          title="Charges totales"
          value={formatCurrency(result.totalCharges)}
          subtitle={formatPercent(
            result.chiffreAffaires > 0
              ? (result.totalCharges / result.chiffreAffaires) * 100
              : 0
          ) + " du CA"}
          color="destructive"
        />
        <SummaryCard
          title="Net disponible"
          value={formatCurrency(result.netAvantIR)}
          subtitle={result.versementLiberatoire !== null ? "IR inclus" : "Avant IR"}
          color="success"
        />
        <SummaryCard
          title="Plafond {year}"
          value={formatCurrency(rates.plafondCA)}
          subtitle={result.isAbovePlafond ? "Dépassé !" : "Non dépassé"}
          color={result.isAbovePlafond ? "destructive" : "default"}
        />
      </div>

      {/* Détail des charges */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            Détail des charges
            <Badge variant="outline" className="text-xs font-normal">
              {activityLabel}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ligne</TableHead>
                <TableHead className="text-right">Taux</TableHead>
                <TableHead className="text-right">Montant</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <LineItem
                label="Chiffre d'affaires HT"
                amount={result.chiffreAffaires}
                tooltip="Base de calcul de toutes les cotisations"
              />

              <LineItem
                label={
                  result.acreEnabled
                    ? "Cotisations sociales (taux ACRE)"
                    : "Cotisations sociales"
                }
                amount={result.cotisationsSociales}
                rate={
                  result.acreEnabled
                    ? rates.acreRate
                    : rates.cotisationsSociales
                }
                tooltip="Retraite, maladie, maternité, allocations familiales. Versées à l'URSSAF mensuellement ou trimestriellement."
                isNegative
              />

              <LineItem
                label="CFP — Formation professionnelle"
                amount={result.cfp}
                rate={rates.cfp}
                tooltip="Contribution à la Formation Professionnelle. Ouvre droit au financement de formations via le CPF."
                isNegative
              />

              {result.tfcc > 0 && (
                <LineItem
                  label="TFCC — Taxe pour frais de chambre"
                  amount={result.tfcc}
                  rate={rates.tfcc}
                  tooltip="Taxe pour Frais de Chambre Consulaire. Due uniquement si CA > 5 000 €."
                  isNegative
                />
              )}

              {result.versementLiberatoire !== null && (
                <LineItem
                  label="Versement libératoire IR"
                  amount={result.versementLiberatoire}
                  rate={rates.versementLiberatoire}
                  tooltip="Impôt sur le revenu payé forfaitairement. Libère de l'IR à la déclaration annuelle."
                  isNegative
                />
              )}

              <LineItem
                label="Total des charges"
                amount={result.totalCharges}
                isTotal
                isNegative
              />

              <LineItem
                label={
                  result.versementLiberatoire !== null
                    ? "Revenu net (IR inclus)"
                    : "Revenu net avant IR"
                }
                amount={result.netAvantIR}
                isTotal
              />
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Note IR si versement libératoire non activé */}
      {showIRNote && result.chiffreAffaires > 0 && (
        <Alert className="border-amber-200 bg-amber-50">
          <TrendingDown className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-sm text-amber-800">
            <strong>Impôt sur le revenu à prévoir :</strong> Votre revenu net de{" "}
            {formatCurrency(result.netAvantIR)} sera ajouté à vos autres revenus
            et imposé au barème progressif. À titre indicatif, avec un taux
            marginal de 11 %, l'IR serait d'environ{" "}
            <strong>{formatCurrency(estimatedIR)}</strong>. Activez le versement
            libératoire pour simplifier.
          </AlertDescription>
        </Alert>
      )}

      {/* ACRE actif */}
      {result.acreEnabled && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-sm text-green-800">
            <strong>ACRE activé :</strong> Taux de cotisations réduit à{" "}
            {formatPercent(rates.acreRate)} au lieu de{" "}
            {formatPercent(rates.cotisationsSociales)} pendant 12 mois.
            Économie :{" "}
            <strong>
              {formatCurrency(
                (result.chiffreAffaires *
                  (rates.cotisationsSociales - rates.acreRate)) /
                  100
              )}
            </strong>
          </AlertDescription>
        </Alert>
      )}

      {/* Plafond dépassé */}
      {result.isAbovePlafond && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="text-sm">
            CA supérieur au plafond de {formatCurrency(rates.plafondCA)}.
            Si ce dépassement se produit 2 années consécutives, vous serez
            basculé au régime réel simplifié.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}

// ─── Carte de synthèse ─────────────────────────────────────────────────────

interface SummaryCardProps {
  title: string;
  value: string;
  subtitle: string;
  color: "default" | "destructive" | "success";
}

function SummaryCard({ title, value, subtitle, color }: SummaryCardProps) {
  const colorMap = {
    default: "text-foreground",
    destructive: "text-destructive",
    success: "text-emerald-600",
  };

  return (
    <Card className="p-3">
      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide truncate">
        {title}
      </p>
      <p className={`text-lg font-bold mt-1 leading-none ${colorMap[color]}`}>
        {value}
      </p>
      <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
    </Card>
  );
}
