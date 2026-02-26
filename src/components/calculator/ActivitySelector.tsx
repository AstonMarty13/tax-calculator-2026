import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { ACTIVITY_LABELS } from "@/lib/constants";
import type { ActivityType, TaxYear } from "@/types";

interface ActivitySelectorProps {
  activityType: ActivityType;
  year: TaxYear;
  onActivityChange: (value: ActivityType) => void;
  onYearChange: (value: TaxYear) => void;
}

export function ActivitySelector({
  activityType,
  year,
  onActivityChange,
  onYearChange,
}: ActivitySelectorProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-2">
        <Label htmlFor="activity-type">Type d'activité</Label>
        <Select
          value={activityType}
          onValueChange={(v) => onActivityChange(v as ActivityType)}
        >
          <SelectTrigger id="activity-type" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.entries(ACTIVITY_LABELS) as [ActivityType, { label: string; description: string }][]).map(
              ([id, { label, description }]) => (
                <SelectItem key={id} value={id}>
                  <div className="flex flex-col">
                    <span className="font-medium">{label}</span>
                    <span className="text-xs text-muted-foreground truncate max-w-xs">
                      {description}
                    </span>
                  </div>
                </SelectItem>
              )
            )}
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">
          {ACTIVITY_LABELS[activityType].description}
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="tax-year">Année fiscale</Label>
        <Select value={year} onValueChange={(v) => onYearChange(v as TaxYear)}>
          <SelectTrigger id="tax-year">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="2025">2025</SelectItem>
            <SelectItem value="2026">
              2026{" "}
              <span className="text-xs text-muted-foreground ml-1">
                (taux mis à jour)
              </span>
            </SelectItem>
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">
          Taux URSSAF applicables pour l'année sélectionnée
        </p>
      </div>
    </div>
  );
}
