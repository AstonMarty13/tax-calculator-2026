# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Architecture

**State management** — All application state lives in a single `CalculatorState` object in `App.tsx`, passed down as props. No context, no external store. The heavy computation is wrapped in `useMemo` and only re-runs when inputs change.

**Data flow:**
```
App.tsx (state)
  → ActivitySelector  (activityType, year)
  → RevenueInput      (chiffreAffaires, versementLiberatoireEnabled, acreEnabled)
  → calculateTaxes()  → TaxCalculationResult
       → TaxResults   (charges breakdown table)
       → TvaInfo       (franchise status + TVA net)
       → PurchaseDeductions (purchases[], tvaDeductible)
```

**Calculation layer** (`src/lib/`) is fully decoupled from React:
- `constants.ts` — All fiscal data: rates per `ActivityType × TaxYear`, TVA thresholds, category labels. **This is the only file to edit when tax rates change.**
- `tax-calculator.ts` — Pure functions: `calculateTaxes()`, `getTotalRate()`, and `fr-FR` formatters (`formatCurrency`, `formatPercent`, `formatNumber`). TVA is extracted from TTC amounts using `amount * rate / (100 + rate)`.

**Adding a new tax year:** Add a new `Record<ActivityType, ...>` constant in `constants.ts`, add the year key to `ACTIVITY_RATES`, and extend the `TaxYear` union type in `src/types/index.ts`.

## Tailwind & shadcn

- Tailwind v4 — configured via the `@tailwindcss/vite` Vite plugin only. **No `tailwind.config.js` file.**
- CSS entry point is `src/index.css` (`@import "tailwindcss"` + shadcn CSS variables).
- Adding shadcn components: `npx shadcn@latest add <component>`. Components land in `src/components/ui/` and should not be edited manually.
- `TooltipProvider` wraps the entire app in `App.tsx` — required by all `Tooltip` usages.

## TypeScript strictness

`tsconfig.app.json` enables `noUnusedLocals` and `noUnusedParameters`. Remove unused imports immediately — the build will fail otherwise.

## French fiscal data (sources, as of Feb 2026)

| Item | Source |
|---|---|
| Cotisations sociales | URSSAF — `autoentrepreneur.urssaf.fr` |
| Versement libératoire | DGFIP — `impots.gouv.fr` |
| Plafonds CA | Service-Public — `entreprendre.service-public.fr` |
| TVA franchise | Article 293 B du CGI — seuils 2025 toujours en vigueur (réforme 2026 suspendue) |
| ACRE | Service-Public — réduction 50% pendant 12 mois (→ 25% à partir de juillet 2026) |

**Key 2026 changes already implemented:**
- BNC libérales SSI: cotisations 24,6% → 25,6%
- Plafonds CA revalorisés (vente 203 100 €, services 83 600 €)
- ACRE reduction will drop from 50% to 25% from July 2026 (note in code comment, not yet split by date)

**TVA calculation note:** The app estimates TVA collectée at a flat 20% of CA when above the franchise threshold. Real-world billing uses the actual rate per invoice; the 20% estimate is a simplification labelled as such in the UI.
