"use client";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { StockWithSMA } from "@/types";
import { RefreshCw, TrendingUp, TrendingDown, ShieldAlert, CheckCircle, HelpCircle, Lock } from "lucide-react";
import { SCREENER_RULES } from "@/utils/constants";

interface StockListTabProps {
  stocks: StockWithSMA[];
  selectedScreener: string;
  isLoading: boolean;
  isError: boolean;
  isRefetching?: boolean;
  lastUpdated?: string;
  message?: string;
  onRefresh: () => void;
}

export function StockListTab({
  stocks,
  selectedScreener,
  isLoading,
  isError,
  isRefetching,
  lastUpdated,
  message,
  onRefresh,
}: StockListTabProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center space-y-3">
          <div className="h-8 w-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
          <p className="text-sm text-muted-foreground">Loading stock list...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center space-y-4">
          <p className="text-destructive font-medium">Failed to load stock list</p>
          <Button onClick={onRefresh} variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" />
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  const rules = SCREENER_RULES[selectedScreener.toUpperCase()] || SCREENER_RULES.NIFTYSMALLCAP50;
  const isVPivot = rules.isVPivot;

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case "valid":
        return (
          <Badge className="bg-success/20 text-success hover:bg-success/30 border border-success/30 font-bold gap-1 py-1">
            <CheckCircle className="h-3.5 w-3.5" />
            Valid Support
          </Badge>
        );
      case "below_s1":
        return (
          <Badge className="bg-destructive/20 text-destructive hover:bg-destructive/30 border border-destructive/30 font-bold gap-1 py-1">
            <ShieldAlert className="h-3.5 w-3.5" />
            Support Broken
          </Badge>
        );
      case "held":
        return (
          <Badge className="bg-primary/20 text-primary hover:bg-primary/30 border border-primary/30 font-bold gap-1 py-1">
            <Lock className="h-3.5 w-3.5" />
            Held
          </Badge>
        );
      case "not_in_pool":
        return (
          <Badge variant="outline" className="text-muted-foreground border-muted-foreground/30 gap-1 py-1">
            <HelpCircle className="h-3.5 w-3.5" />
            Out of Pool
          </Badge>
        );
      case "not_below_sma":
        return (
          <Badge className="bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 border border-amber-500/20 gap-1 py-1">
            <TrendingUp className="h-3.5 w-3.5" />
            Above SMA20
          </Badge>
        );
      default:
        return <span className="text-muted-foreground">-</span>;
    }
  };

  return (
    <div className="space-y-4">
      {/* Header with Refresh Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border-2 border-border bg-card/50 backdrop-blur p-4 sm:p-5">
        <div className="space-y-2">
          <h3 className="text-lg sm:text-xl font-bold">
            Stock List - {selectedScreener}
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-muted-foreground">
            <Badge variant="default">Live Data</Badge>
            {lastUpdated && (
              <span>
                Last updated:{" "}
                {new Date(lastUpdated).toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            )}
            {message && <span className="text-xs">• {message}</span>}
          </div>
        </div>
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
          <span className="hidden sm:inline">{isRefetching ? "Refreshing..." : "Refresh Data"}</span>
          <span className="sm:hidden">{isRefetching ? "Refreshing..." : "Refresh"}</span>
        </Button>
      </div>

      {/* Stock Table */}
      {stocks.length === 0 ? (
        <div className="rounded-xl border-2 border-border bg-card/50 backdrop-blur p-12 text-center">
          <div className="h-12 w-12 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">
            Loading stock data... This may take a moment.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border-2 border-border bg-card/50 backdrop-blur overflow-hidden">
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[80px]">Symbol</TableHead>
                  <TableHead className="min-w-[150px]">Name</TableHead>
                  <TableHead className="text-right min-w-[100px]">Current Price</TableHead>
                  <TableHead className="text-right min-w-[100px]">SMA 20</TableHead>
                  <TableHead className="text-right min-w-[80px]">Diff %</TableHead>
                  {isVPivot ? (
                    <>
                      <TableHead className="text-right min-w-[130px]">Yesterday H / L</TableHead>
                      <TableHead className="text-right min-w-[100px]">Support (S1)</TableHead>
                      <TableHead className="text-right min-w-[100px]">Dist to S1</TableHead>
                      <TableHead className="text-center min-w-[120px]">Status</TableHead>
                    </>
                  ) : (
                    <TableHead className="text-center min-w-[70px]">Trend</TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {stocks.map((stock) => {
                  const isAboveSMA = stock.diffFromSMAPct > 0;
                  const diffColor = isAboveSMA
                    ? "text-success"
                    : "text-destructive";

                  return (
                    <TableRow key={stock.symbol} className={stock.pivotStatus === "valid" ? "bg-success/5 border-l-4 border-l-success" : ""}>
                      <TableCell className="font-mono font-bold text-xs sm:text-sm">
                        {stock.symbol}
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate text-xs sm:text-sm">
                        {stock.name}
                      </TableCell>
                      <TableCell className="text-right font-semibold text-xs sm:text-sm">
                        {stock.currentPrice > 0
                          ? `₹${stock.currentPrice.toFixed(2)}`
                          : "-"}
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground text-xs sm:text-sm">
                        {stock.sma20 > 0 ? `₹${stock.sma20.toFixed(2)}` : "-"}
                      </TableCell>
                      <TableCell className={`text-right font-bold text-xs sm:text-sm ${diffColor}`}>
                        {stock.diffFromSMAPct !== 0
                          ? `${stock.diffFromSMAPct > 0 ? "+" : ""}${stock.diffFromSMAPct.toFixed(2)}%`
                          : "-"}
                      </TableCell>
                      {isVPivot ? (
                        <>
                          <TableCell className="text-right font-medium text-xs sm:text-sm text-muted-foreground">
                            {stock.prevHigh != null && stock.prevLow != null
                              ? `₹${stock.prevHigh.toFixed(2)} / ₹${stock.prevLow.toFixed(2)}`
                              : "-"}
                          </TableCell>
                          <TableCell className="text-right font-semibold text-xs sm:text-sm text-primary">
                            {stock.pivotS1 != null ? `₹${stock.pivotS1.toFixed(2)}` : "-"}
                          </TableCell>
                          <TableCell className={`text-right font-bold text-xs sm:text-sm ${stock.pivotDistance != null && stock.pivotDistance >= 0 ? "text-success" : "text-destructive"}`}>
                            {stock.pivotDistance != null
                              ? `${stock.pivotDistance >= 0 ? "+" : ""}${stock.pivotDistance.toFixed(2)}%`
                              : "-"}
                          </TableCell>
                          <TableCell className="text-center">
                            {getStatusBadge(stock.pivotStatus)}
                          </TableCell>
                        </>
                      ) : (
                        <TableCell className="text-center">
                          {stock.currentPrice > 0 ? (
                            isAboveSMA ? (
                              <TrendingUp className="mx-auto h-4 w-4 text-success" />
                            ) : (
                              <TrendingDown className="mx-auto h-4 w-4 text-destructive" />
                            )
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Footer Stats */}
      {stocks.length > 0 && (
        <div className="rounded-xl border-2 border-border bg-card/50 backdrop-blur p-4 sm:p-6">
          <div className="grid grid-cols-3 gap-3 sm:gap-6 text-center">
            <div className="space-y-1">
              <p className="text-xl sm:text-2xl font-bold">{stocks.length}</p>
              <p className="text-xs sm:text-sm text-muted-foreground">Total Stocks</p>
            </div>
            <div className="space-y-1">
              <p className="text-xl sm:text-2xl font-bold text-success">
                {stocks.filter((s) => s.diffFromSMAPct > 0).length}
              </p>
              <p className="text-xs sm:text-sm text-muted-foreground">Above SMA</p>
            </div>
            <div className="space-y-1">
              <p className="text-xl sm:text-2xl font-bold text-destructive">
                {stocks.filter((s) => s.diffFromSMAPct < 0).length}
              </p>
              <p className="text-xs sm:text-sm text-muted-foreground">Below SMA</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
