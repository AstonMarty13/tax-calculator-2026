import { useMemo, useState } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Header } from "@/components/layout/Header";
import { ActivitySelector } from "@/components/calculator/ActivitySelector";
import { RevenueInput } from "@/components/calculator/RevenueInput";
import { TaxResults } from "@/components/calculator/TaxResults";
import { PurchaseDeductions } from "@/components/calculator/PurchaseDeductions";
import { TvaInfo } from "@/components/calculator/TvaInfo";
import { calculateTaxes } from "@/lib/tax-calculator";
import type { CalculatorState } from "@/types";

const INITIAL_STATE: CalculatorState = {
  chiffreAffaires: "",
  activityType: "bnc_liberal_ssi",
  year: "2026",
  versementLiberatoireEnabled: false,
  acreEnabled: false,
  purchases: [],
};

export default function App() {
  const [state, setState] = useState<CalculatorState>(INITIAL_STATE);

  const numCA = parseFloat(state.chiffreAffaires) || 0;

  const result = useMemo(() => {
    if (numCA <= 0) return null;
    return calculateTaxes(
      numCA,
      state.activityType,
      state.year,
      state.versementLiberatoireEnabled,
      state.acreEnabled,
      state.purchases
    );
  }, [
    numCA,
    state.activityType,
    state.year,
    state.versementLiberatoireEnabled,
    state.acreEnabled,
    state.purchases,
  ]);

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-gray-50/50">
        <Header />

        <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
          {/* Paramètres principaux */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Paramètres</CardTitle>
              <CardDescription>
                Sélectionnez votre activité, saisissez votre chiffre d'affaires
                et configurez vos options fiscales.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <ActivitySelector
                activityType={state.activityType}
                year={state.year}
                onActivityChange={(activityType) =>
                  setState((prev) => ({ ...prev, activityType }))
                }
                onYearChange={(year) =>
                  setState((prev) => ({ ...prev, year }))
                }
              />

              <RevenueInput
                chiffreAffaires={state.chiffreAffaires}
                activityType={state.activityType}
                year={state.year}
                versementLiberatoireEnabled={state.versementLiberatoireEnabled}
                acreEnabled={state.acreEnabled}
                onCAChange={(chiffreAffaires) =>
                  setState((prev) => ({ ...prev, chiffreAffaires }))
                }
                onVersementLiberatoireChange={(versementLiberatoireEnabled) =>
                  setState((prev) => ({ ...prev, versementLiberatoireEnabled }))
                }
                onAcreChange={(acreEnabled) =>
                  setState((prev) => ({ ...prev, acreEnabled }))
                }
              />
            </CardContent>
          </Card>

          {/* Résultats + Onglets */}
          {result ? (
            <Tabs defaultValue="results" className="space-y-4">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="results">Résultats fiscaux</TabsTrigger>
                <TabsTrigger value="tva">TVA</TabsTrigger>
                <TabsTrigger value="purchases">
                  Achats
                  {state.purchases.length > 0 && (
                    <span className="ml-1.5 bg-primary text-primary-foreground rounded-full text-xs px-1.5 py-0.5 leading-none">
                      {state.purchases.length}
                    </span>
                  )}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="results" className="mt-4">
                <TaxResults result={result} />
              </TabsContent>

              <TabsContent value="tva" className="mt-4">
                <TvaInfo
                  tvaInfo={result.tvaFranchise}
                  hasPurchases={state.purchases.length > 0}
                />
              </TabsContent>

              <TabsContent value="purchases" className="mt-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">
                      Achats professionnels
                    </CardTitle>
                    <CardDescription>
                      Enregistrez vos dépenses professionnelles. Si vous êtes
                      assujetti à la TVA, la TVA déductible sera calculée
                      automatiquement.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <PurchaseDeductions
                      purchases={state.purchases}
                      onPurchasesChange={(purchases) =>
                        setState((prev) => ({ ...prev, purchases }))
                      }
                      isSubjectToTva={result.tvaFranchise.isAboveSeuil}
                    />
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          ) : (
            <EmptyState />
          )}

          {/* Footer légal */}
          <footer className="text-center text-xs text-muted-foreground pb-4 space-y-1">
            <p>
              Données basées sur les taux URSSAF et DGFIP en vigueur (mise à
              jour février 2026). Ce calculateur est fourni à titre indicatif.
            </p>
            <p>
              Pour votre situation personnelle, consultez un expert-comptable ou
              le portail autoentrepreneur.urssaf.fr
            </p>
          </footer>
        </main>
      </div>
    </TooltipProvider>
  );
}

// ─── État initial (aucun CA saisi) ────────────────────────────────────────

function EmptyState() {
  return (
    <Card className="border-dashed">
      <CardContent className="py-16 text-center space-y-2">
        <p className="text-4xl">🧮</p>
        <p className="font-semibold text-lg">Saisissez votre chiffre d'affaires</p>
        <p className="text-muted-foreground text-sm max-w-sm mx-auto">
          Entrez votre CA annuel estimé ci-dessus pour obtenir un calcul
          détaillé de vos cotisations sociales, impôts et informations TVA.
        </p>
      </CardContent>
    </Card>
  );
}
