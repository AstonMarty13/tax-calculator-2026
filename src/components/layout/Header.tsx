import { Calculator } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function Header() {
  return (
    <header className="sticky top-0 z-10 bg-[#080E1C] border-b border-[#1A2540]">
      <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="bg-primary text-primary-foreground p-2 rounded-md shrink-0">
            <Calculator className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <p className="text-[9px] font-display font-bold tracking-[0.35em] uppercase text-primary leading-none mb-1 opacity-70">
              Calculateur
            </p>
            <h1 className="text-[17px] font-display font-bold text-white leading-none tracking-[-0.01em]">
              Auto-Entrepreneur
            </h1>
          </div>
        </div>
        <Badge
          variant="outline"
          className="hidden sm:flex text-xs font-mono border-white/10 text-white/35 bg-white/5 tracking-wide"
        >
          URSSAF 2025 · 2026
        </Badge>
      </div>
      <div className="h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
    </header>
  );
}
