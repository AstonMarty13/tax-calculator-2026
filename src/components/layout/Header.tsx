import { Calculator } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function Header() {
  return (
    <header className="border-b bg-white sticky top-0 z-10 shadow-sm">
      <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-primary text-primary-foreground p-2 rounded-lg">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold leading-none">
              Calculateur Auto-Entrepreneur
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Estimez vos charges et taxes en quelques secondes
            </p>
          </div>
        </div>
        <Badge variant="outline" className="hidden sm:flex text-xs">
          Données URSSAF 2025 / 2026
        </Badge>
      </div>
    </header>
  );
}
