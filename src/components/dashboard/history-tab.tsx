import { format } from "date-fns";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Trade } from "@/types";

interface HistoryTabProps {
  trades: Trade[];
  isLoading: boolean;
  isError: boolean;
}

export function HistoryTab({ trades, isLoading, isError }: HistoryTabProps) {
  return (
    <Card className="border-2 border-border bg-card/30 backdrop-blur">
      <CardHeader>
        <CardTitle className="text-xl sm:text-2xl">Trade History</CardTitle>
        <CardDescription className="mt-1.5">All your past trades</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center space-y-3">
              <div className="h-8 w-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
              <p className="text-sm text-muted-foreground">Loading trade history...</p>
            </div>
          </div>
        ) : isError ? (
          <div className="text-center py-12">
            <p className="text-destructive font-medium">Error loading trades</p>
            <p className="text-sm text-muted-foreground mt-2">Please try refreshing</p>
          </div>
        ) : trades.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No trade history yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[100px]">Date</TableHead>
                  <TableHead className="min-w-[100px]">Symbol</TableHead>
                  <TableHead className="min-w-[80px]">Type</TableHead>
                  <TableHead className="min-w-[80px]">Price</TableHead>
                  <TableHead className="min-w-[60px]">Qty</TableHead>
                  <TableHead className="min-w-[100px]">Amount</TableHead>
                  <TableHead className="min-w-[120px]">P&L</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trades.map((trade) => (
                  <TableRow key={trade.id}>
                    <TableCell className="text-xs sm:text-sm">
                      {format(new Date(trade.tradeDate), "dd MMM yyyy")}
                    </TableCell>
                    <TableCell className="font-semibold text-xs sm:text-sm">{trade.symbol}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          trade.tradeType === "SELL" ? "destructive" : "default"
                        }
                        className="text-xs"
                      >
                        {trade.tradeType}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs sm:text-sm">₹{trade.price.toFixed(2)}</TableCell>
                    <TableCell className="text-xs sm:text-sm">{trade.quantity}</TableCell>
                    <TableCell className="font-medium text-xs sm:text-sm">₹{trade.amount.toFixed(2)}</TableCell>
                    <TableCell>
                      {trade.realizedPnL !== null &&
                      trade.realizedPnL !== undefined ? (
                        <span
                          className={`font-semibold text-xs sm:text-sm ${
                            trade.realizedPnL >= 0
                              ? "text-success"
                              : "text-destructive"
                          }`}
                        >
                          ₹{trade.realizedPnL.toFixed(2)} (
                          {trade.realizedPnLPct?.toFixed(2)}%)
                        </span>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

