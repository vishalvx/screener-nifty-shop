import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Position } from "@/types";
import { TrendingUp, TrendingDown, Calendar } from "lucide-react";
import { format } from "date-fns";

interface PositionCardProps {
  position: Position;
  onSell?: (position: Position) => void;
  showActions?: boolean;
}

export function PositionCard({ position, onSell, showActions = true }: PositionCardProps) {
  const isProfit = position.unrealizedPnL >= 0;
  const canExit = position.unrealizedPnLPct >= 6.0;

  return (
    <Card className={`group hover:border-primary/50 border-2 bg-card/50 backdrop-blur ${canExit ? 'border-success/50 bg-success/5' : ''}`}>
      <CardHeader className="pb-3 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base sm:text-lg truncate">{position.symbol}</CardTitle>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1 line-clamp-1">{position.stockName}</p>
          </div>
          <Badge 
            variant={canExit ? 'default' : 'secondary'}
            className={canExit ? 'bg-success hover:bg-success/90' : ''}
          >
            Lot {position.lotNumber}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <div className="space-y-1 p-2 rounded-md bg-muted/30">
            <p className="text-xs text-muted-foreground">Entry Price</p>
            <p className="text-sm sm:text-base font-bold">₹{position.entryPrice.toFixed(2)}</p>
          </div>
          <div className="space-y-1 p-2 rounded-md bg-primary/10">
            <p className="text-xs text-muted-foreground">Current Price</p>
            <p className="text-sm sm:text-base font-bold text-primary">₹{position.currentPrice.toFixed(2)}</p>
          </div>
          {position.targetPrice && (
            <div className="space-y-1 p-2 rounded-md bg-success/10 col-span-2">
              <p className="text-xs text-muted-foreground">Target Price</p>
              <p className="text-sm sm:text-base font-bold text-success">₹{position.targetPrice.toFixed(2)}</p>
            </div>
          )}
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Quantity</p>
            <p className="text-sm font-semibold">{position.quantity}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Avg Cost</p>
            <p className="text-sm font-semibold">₹{position.averageCost.toFixed(2)}</p>
          </div>
        </div>
        
        <div className="pt-2 border-t border-border/50">
          <div className={`flex justify-between items-center p-3 rounded-lg border-2 ${
            isProfit 
              ? 'bg-success/10 border-success/30' 
              : 'bg-destructive/10 border-destructive/30'
          }`}>
            <span className="text-xs sm:text-sm font-medium text-muted-foreground">Profit & Loss</span>
            <div className={`flex items-center gap-1.5 ${isProfit ? 'text-success' : 'text-destructive'}`}>
              {isProfit ? <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5" /> : <TrendingDown className="h-4 w-4 sm:h-5 sm:w-5" />}
              <div className="text-right">
                <span className="font-bold text-sm sm:text-base block">
                  ₹{Math.abs(position.unrealizedPnL).toFixed(2)}
                </span>
                <span className="text-xs font-semibold">
                  ({isProfit ? '+' : '-'}{Math.abs(position.unrealizedPnLPct).toFixed(2)}%)
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-3 px-1">
            <Calendar className="h-3 w-3" />
            <span>Entry: {format(new Date(position.entryDate), 'dd MMM yyyy')}</span>
          </div>
        </div>
      </CardContent>
      {showActions && onSell && (
        <CardFooter className="pt-4">
          <Button 
            className="w-full font-semibold" 
            onClick={() => onSell(position)}
            variant={canExit ? 'default' : 'outline'}
            disabled={!position.isActive}
            size="lg"
          >
            {canExit ? '🎯 Sell (Target Hit!)' : 'Sell Position'}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}

