import { format } from "date-fns";
import { RefreshCw } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StockCard } from "@/components/stock-card";
import { EntryCandidate } from "@/types";

interface EntryTabProps {
  candidates: EntryCandidate[];
  isLoading: boolean;
  isError: boolean;
  isRefetching: boolean;
  priceSource?: string;
  lastUpdated?: string;
  message?: string;
  onBuy: (stock: EntryCandidate) => void;
  onRefresh: () => void;
}

export function EntryTab({
  candidates,
  isLoading,
  isError,
  isRefetching,
  priceSource,
  lastUpdated,
  message,
  onBuy,
  onRefresh,
}: EntryTabProps) {
  return (
    <Card className="border-2 border-border bg-card/30 backdrop-blur">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1">
            <CardTitle className="text-xl sm:text-2xl">Entry Candidates</CardTitle>
            <CardDescription className="mt-1.5">
              Stocks ready for entry based on NIFTYSMALLCAP50 strategy (1 buy per day max)
            </CardDescription>
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
            {priceSource && (
              <Badge
                variant={priceSource === "live" ? "default" : "secondary"}
                className="w-fit"
              >
                {priceSource === "live" ? "✓ Live Prices" : "Static Prices"}
              </Badge>
            )}
            <Button
              onClick={onRefresh}
              disabled={isRefetching}
              variant="outline"
              size="sm"
              className="w-full sm:w-auto"
            >
              <RefreshCw
                className={`h-4 w-4 sm:mr-2 ${isRefetching ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Refresh Live Prices</span>
              <span className="sm:hidden">Refresh</span>
            </Button>
          </div>
        </div>
        {lastUpdated && (
          <p className="text-xs text-muted-foreground mt-3 px-1">
            Last updated: {format(new Date(lastUpdated), "dd MMM yyyy, HH:mm:ss")}
          </p>
        )}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center space-y-3">
              <div className="h-8 w-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
              <p className="text-sm text-muted-foreground">Loading entry candidates...</p>
            </div>
          </div>
        ) : isError ? (
          <div className="text-center py-12">
            <p className="text-destructive font-medium">Error loading entry candidates</p>
            <p className="text-sm text-muted-foreground mt-2">Please try refreshing</p>
          </div>
        ) : candidates.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              {message || "No entry candidates available at this time."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {candidates.map((stock) => (
              <StockCard key={stock.symbol} stock={stock} onBuy={onBuy} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

