import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, XCircle, AlertTriangle, Receipt } from "lucide-react";
import { formatCurrency } from "@/lib/tax-calculator";
import type { TvaFranchiseInfo } from "@/types";

interface TvaInfoProps {
  tvaInfo: TvaFranchiseInfo;
  hasPurchases: boolean;
}

export function TvaInfo({ tvaInfo, hasPurchases }: TvaInfoProps) {
  const { seuil, seuilMajore, isAboveSeuil, isAboveSeuilMajore } = tvaInfo;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Receipt className="h-4 w-4" />
          TVA – Franchise en base
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Statut */}
        <div className="flex items-start gap-3">
          {isAboveSeuilMajore ? (
            <XCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
          ) : isAboveSeuil ? (
            <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
          )}
          <div>
            <p className="font-medium text-sm">
              {isAboveSeuilMajore
                ? "Assujetti à la TVA"
                : isAboveSeuil
                ? "Zone de tolérance (seuil majoré)"
                : "Exonéré — Franchise en base"}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {isAboveSeuilMajore
                ? "Votre CA dépasse le seuil majoré. Vous devez facturer la TVA depuis le 1er janvier de cette année."
                : isAboveSeuil
                ? `Votre CA dépasse ${formatCurrency(seuil)} mais reste sous ${formatCurrency(seuilMajore)}. Vous êtes en zone de tolérance.`
                : `Tant que votre CA reste sous ${formatCurrency(seuil)}, vous n'êtes pas assujetti à la TVA.`}
            </p>
          </div>
        </div>

        {/* Seuils */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="p-3 rounded-lg border text-center">
            <p className="text-xs text-muted-foreground mb-1">Seuil de franchise</p>
            <p className="font-semibold font-mono">{formatCurrency(seuil)}</p>
            <Badge
              variant={isAboveSeuil ? "destructive" : "secondary"}
              className="text-xs mt-1"
            >
              {isAboveSeuil ? "Dépassé" : "OK"}
            </Badge>
          </div>
          <div className="p-3 rounded-lg border text-center">
            <p className="text-xs text-muted-foreground mb-1">Seuil majoré</p>
            <p className="font-semibold font-mono">{formatCurrency(seuilMajore)}</p>
            <Badge
              variant={isAboveSeuilMajore ? "destructive" : "secondary"}
              className="text-xs mt-1"
            >
              {isAboveSeuilMajore ? "Dépassé" : "OK"}
            </Badge>
          </div>
        </div>

        {/* Calcul TVA si assujetti */}
        {isAboveSeuil && (
          <>
            <Separator />
            <div className="space-y-2 text-sm">
              <p className="font-medium text-muted-foreground uppercase text-xs tracking-wide">
                Calcul TVA (estimation 20%)
              </p>
              <div className="flex justify-between">
                <span className="text-muted-foreground">TVA collectée (clients)</span>
                <span className="font-mono text-destructive">
                  +{formatCurrency(tvaInfo.tvaCollectee)}
                </span>
              </div>
              {hasPurchases && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">TVA déductible (achats)</span>
                  <span className="font-mono text-emerald-600">
                    −{formatCurrency(tvaInfo.tvaDeductible)}
                  </span>
                </div>
              )}
              <Separator className="my-1" />
              <div className="flex justify-between font-semibold">
                <span>TVA nette à reverser</span>
                <span
                  className={`font-mono ${
                    tvaInfo.tvaNet < 0 ? "text-emerald-600" : "text-destructive"
                  }`}
                >
                  {formatCurrency(Math.max(tvaInfo.tvaNet, 0))}
                </span>
              </div>
              {tvaInfo.tvaNet < 0 && (
                <p className="text-xs text-emerald-700 bg-emerald-50 p-2 rounded">
                  Crédit de TVA de {formatCurrency(-tvaInfo.tvaNet)} remboursable
                  ou imputable sur la prochaine déclaration.
                </p>
              )}
            </div>
          </>
        )}

        {/* Mention légale obligatoire */}
        {!isAboveSeuil && (
          <Alert className="border-slate-200 bg-slate-50 py-2">
            <AlertDescription className="text-xs text-slate-700">
              Mention légale à faire figurer sur vos factures :{" "}
              <em>
                « TVA non applicable – article 293 B du CGI »
              </em>
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
