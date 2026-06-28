import { SCREENER_TYPES } from "@/utils/constants";
import { Filter } from "lucide-react";

interface ScreenerSelectProps {
  value: string;
  onChange: (value: string) => void;
}

export function ScreenerSelect({ value, onChange }: ScreenerSelectProps) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 p-4 sm:p-5 rounded-xl border border-border bg-card">
      <div className="flex items-center gap-2">
        <div className="p-2 rounded-lg bg-primary/10">
          <Filter className="h-4 w-4 text-primary" />
        </div>
        <label htmlFor="screener" className="text-sm font-semibold">
          Select Screener
        </label>
      </div>
      <select
        id="screener"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex h-10 w-full sm:flex-1 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium ring-offset-background focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
      >
        {Object.entries(SCREENER_TYPES).map(([key, value]) => (
          <option key={key} value={value}>
            {key}
          </option>
        ))}
      </select>
    </div>
  );
}
