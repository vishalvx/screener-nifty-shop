import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EntryCandidate } from "@/types";
import { TrendingDown, ExternalLink } from "lucide-react";

interface StockCardProps {
  stock: EntryCandidate;
  onBuy: (stock: EntryCandidate) => void;
  disabled?: boolean;
}

export function StockCard({ stock, onBuy, disabled }: StockCardProps) {
  return (
    <Card className="group hover:border-primary/50 border-2 bg-card/50 backdrop-blur">
      <CardHeader className="pb-3 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base sm:text-lg truncate">
              {stock.symbol}
            </CardTitle>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1 line-clamp-1">
              {stock.name}
            </p>
          </div>
          <Badge
            variant={stock.entryType === "FRESH" ? "default" : "secondary"}
            className="shrink-0"
          >
            {stock.entryType}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex justify-between items-center py-2 border-b border-border/50">
          <span className="text-xs sm:text-sm text-muted-foreground">
            Current Price
          </span>
          <span className="text-base sm:text-lg font-bold text-primary">
            ₹{stock.currentPrice?.toFixed(2) ?? "-"}
          </span>
        </div>
        {stock.targetPrice && (
          <div className="flex justify-between items-center py-2 border-b border-border/50">
            <span className="text-xs sm:text-sm text-muted-foreground">
              Target Price
            </span>
            <span className="text-base sm:text-lg font-bold text-success">
              ₹{stock.targetPrice.toFixed(2)}
            </span>
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          {stock.rank && (
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground">Rank</span>
              <div>
                <Badge variant="outline" className="font-mono">
                  #{stock.rank}
                </Badge>
              </div>
            </div>
          )}
          {stock.currentLots !== undefined && (
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground">
                Current Lots
              </span>
              <p className="text-sm font-semibold">{stock.currentLots}/3</p>
            </div>
          )}
        </div>
        {stock.totalShares && (
          <div className="flex justify-between items-center p-2 rounded-md bg-primary/10 border border-primary/20">
            <span className="text-xs sm:text-sm text-muted-foreground">
              Total Shares
            </span>
            <span className="text-sm sm:text-base font-bold text-primary">
              {stock.totalShares} shares
            </span>
          </div>
        )}
        {stock.dropFromAvgPct && (
          <div className="flex justify-between items-center p-2 rounded-md bg-destructive/10 border border-destructive/20">
            <span className="text-xs sm:text-sm text-muted-foreground">
              Drop from Avg
            </span>
            <div className="flex items-center gap-1 text-destructive">
              <TrendingDown className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="text-sm font-bold">
                {stock.dropFromAvgPct.toFixed(2)}%
              </span>
            </div>
          </div>
        )}
        <div className="flex justify-between items-center p-2 rounded-md bg-success/10 border border-success/20">
          <span className="text-xs sm:text-sm text-muted-foreground">
            Position Size
          </span>
          <span className="text-sm sm:text-base font-bold text-success">
            ₹{stock.positionSize.toFixed(0)}
          </span>
        </div>
        <div className="pt-2 border-t border-border/50">
          <p className="text-xs text-muted-foreground leading-relaxed">
            {stock.reason}
          </p>
        </div>
      </CardContent>
      <CardFooter className="pt-4 flex gap-2">
        <Button
          className="flex-1 font-semibold"
          onClick={() => onBuy(stock)}
          disabled={disabled}
          size="lg"
        >
          Buy Stock
        </Button>
        {stock.growwMapUrl && (
          <Button
            asChild
            size="lg"
            variant="outline"
            className="shrink-0 border-[#00d09c] text-[#00d09c] hover:bg-[#00d09c]/10 font-semibold"
          >
            <a
              href={stock.growwMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              title={`Open ${stock.symbol} on Groww`}
            >
              <ExternalLink className="h-4 w-4 mr-1" />
              Groww
            </a>
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
