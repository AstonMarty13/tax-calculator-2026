import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Plus, Trash2, Info, ShoppingCart } from "lucide-react";
import { formatCurrency } from "@/lib/tax-calculator";
import {
  PURCHASE_CATEGORY_LABELS,
  TVA_RATE_LABELS,
  DEFAULT_TVA_BY_CATEGORY,
} from "@/lib/constants";
import type { Purchase, PurchaseCategory, TvaRate } from "@/types";

interface PurchaseDeductionsProps {
  purchases: Purchase[];
  onPurchasesChange: (purchases: Purchase[]) => void;
  isSubjectToTva: boolean;
}

interface NewPurchaseForm {
  description: string;
  amount: string;
  tvaRate: TvaRate;
  category: PurchaseCategory;
}

const EMPTY_FORM: NewPurchaseForm = {
  description: "",
  amount: "",
  tvaRate: 20,
  category: "materiel",
};

export function PurchaseDeductions({
  purchases,
  onPurchasesChange,
  isSubjectToTva,
}: PurchaseDeductionsProps) {
  const [form, setForm] = useState<NewPurchaseForm>(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);

  const totalHT = purchases.reduce((sum, p) => sum + p.amount, 0);
  const totalTvaDeductible = purchases.reduce((sum, p) => {
    if (p.tvaRate === 0) return sum;
    return sum + (p.amount * p.tvaRate) / (100 + p.tvaRate);
  }, 0);

  function handleAdd() {
    const amount = parseFloat(form.amount);
    if (!form.description.trim() || isNaN(amount) || amount <= 0) return;

    const newPurchase: Purchase = {
      id: crypto.randomUUID(),
      description: form.description.trim(),
      amount,
      tvaRate: form.tvaRate,
      category: form.category,
    };

    onPurchasesChange([...purchases, newPurchase]);
    setForm(EMPTY_FORM);
    setShowForm(false);
  }

  function handleRemove(id: string) {
    onPurchasesChange(purchases.filter((p) => p.id !== id));
  }

  function handleCategoryChange(category: PurchaseCategory) {
    setForm((prev) => ({
      ...prev,
      category,
      tvaRate: DEFAULT_TVA_BY_CATEGORY[category],
    }));
  }

  const extractedTva = (amount: number, rate: TvaRate): number => {
    if (rate === 0) return 0;
    return (amount * rate) / (100 + rate);
  };

  const amountHT = (amount: number, rate: TvaRate): number => {
    if (rate === 0) return amount;
    return amount - extractedTva(amount, rate);
  };

  return (
    <div className="space-y-4">
      {/* Info régime franchise TVA */}
      {!isSubjectToTva && (
        <Alert className="border-blue-200 bg-blue-50">
          <Info className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-sm text-blue-800">
            <strong>Franchise en base de TVA :</strong> Vous n'êtes pas
            assujetti à la TVA. Vous ne pouvez pas déduire la TVA sur vos
            achats, mais vous n'en facturez pas non plus à vos clients.
            Votre prix = prix HT sans TVA.
          </AlertDescription>
        </Alert>
      )}

      {isSubjectToTva && (
        <Alert className="border-purple-200 bg-purple-50">
          <Info className="h-4 w-4 text-purple-600" />
          <AlertDescription className="text-sm text-purple-800">
            <strong>Assujetti à la TVA :</strong> Vous collectez la TVA auprès
            de vos clients et pouvez déduire la TVA sur vos achats
            professionnels. La TVA nette à reverser = TVA collectée − TVA
            déductible.
          </AlertDescription>
        </Alert>
      )}

      {/* Liste des achats */}
      {purchases.length > 0 && (
        <div className="rounded-lg border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Description</TableHead>
                <TableHead>Catégorie</TableHead>
                <TableHead className="text-right">Montant TTC</TableHead>
                <TableHead className="text-right">TVA</TableHead>
                <TableHead className="text-right">Montant HT</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {purchases.map((purchase) => (
                <TableRow key={purchase.id}>
                  <TableCell className="font-medium">
                    {purchase.description}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="text-xs font-normal">
                      {PURCHASE_CATEGORY_LABELS[purchase.category]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {formatCurrency(purchase.amount)}
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="text-muted-foreground text-sm">
                      {purchase.tvaRate}%
                    </span>
                    {isSubjectToTva && purchase.tvaRate > 0 && (
                      <div className="text-xs text-emerald-600 font-mono">
                        {formatCurrency(extractedTva(purchase.amount, purchase.tvaRate))}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm text-muted-foreground">
                    {formatCurrency(amountHT(purchase.amount, purchase.tvaRate))}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-destructive"
                      onClick={() => handleRemove(purchase.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Totaux */}
          <div className="border-t bg-muted/30 px-4 py-2.5 flex flex-wrap gap-4 justify-end text-sm">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Total achats TTC :</span>
              <span className="font-semibold font-mono">{formatCurrency(totalHT)}</span>
            </div>
            {isSubjectToTva && (
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">TVA récupérable :</span>
                <span className="font-semibold font-mono text-emerald-600">
                  {formatCurrency(totalTvaDeductible)}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {purchases.length === 0 && !showForm && (
        <div className="text-center py-8 text-muted-foreground">
          <ShoppingCart className="h-8 w-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm">Aucun achat enregistré</p>
          <p className="text-xs">
            Ajoutez vos achats professionnels pour calculer la TVA déductible
          </p>
        </div>
      )}

      {/* Formulaire ajout */}
      {showForm && (
        <div className="rounded-lg border p-4 space-y-4 bg-card">
          <p className="text-sm font-medium">Nouvel achat professionnel</p>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2 space-y-1.5">
              <Label htmlFor="purchase-desc">Description</Label>
              <Input
                id="purchase-desc"
                placeholder="Ex : MacBook Pro, Abonnement Figma..."
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="purchase-category">Catégorie</Label>
              <Select
                value={form.category}
                onValueChange={(v) => handleCategoryChange(v as PurchaseCategory)}
              >
                <SelectTrigger id="purchase-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(
                    Object.entries(PURCHASE_CATEGORY_LABELS) as [
                      PurchaseCategory,
                      string,
                    ][]
                  ).map(([id, label]) => (
                    <SelectItem key={id} value={id}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="purchase-tva">Taux de TVA</Label>
              <Select
                value={String(form.tvaRate)}
                onValueChange={(v) =>
                  setForm((prev) => ({
                    ...prev,
                    tvaRate: parseFloat(v) as TvaRate,
                  }))
                }
              >
                <SelectTrigger id="purchase-tva">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {([0, 5.5, 10, 20] as TvaRate[]).map((rate) => (
                    <SelectItem key={rate} value={String(rate)}>
                      {TVA_RATE_LABELS[rate]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <Label htmlFor="purchase-amount">
                Montant {form.tvaRate > 0 ? "TTC" : "HT"} (€)
              </Label>
              <div className="relative">
                <Input
                  id="purchase-amount"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0,00"
                  value={form.amount}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, amount: e.target.value }))
                  }
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  €
                </span>
              </div>
              {form.tvaRate > 0 && form.amount && parseFloat(form.amount) > 0 && (
                <p className="text-xs text-muted-foreground">
                  HT :{" "}
                  {formatCurrency(
                    amountHT(parseFloat(form.amount), form.tvaRate)
                  )}{" "}
                  | TVA :{" "}
                  {formatCurrency(
                    extractedTva(parseFloat(form.amount), form.tvaRate)
                  )}
                </p>
              )}
            </div>
          </div>

          <Separator />

          <div className="flex gap-2 justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setForm(EMPTY_FORM);
                setShowForm(false);
              }}
            >
              Annuler
            </Button>
            <Button
              size="sm"
              onClick={handleAdd}
              disabled={
                !form.description.trim() ||
                !form.amount ||
                parseFloat(form.amount) <= 0
              }
            >
              Ajouter
            </Button>
          </div>
        </div>
      )}

      {!showForm && (
        <Button
          variant="outline"
          className="w-full"
          onClick={() => setShowForm(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          Ajouter un achat
        </Button>
      )}
    </div>
  );
}
