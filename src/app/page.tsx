"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  DashboardHeader,
  EntryTab,
  ExitTab,
  PositionsTab,
  HistoryTab,
  StockListTab,
} from "@/components/dashboard";
import { ScreenerSelect } from "@/components/screener-select";
import { Position, EntryCandidate } from "@/types";
import { SCREENER_TYPES } from "@/utils/constants";
import { TrendingUp, TrendingDown, Wallet, Activity, List, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import {
  useEntryCandidates,
  usePositions,
  useExitCandidates,
  useTrades,
  useStockList,
} from "@/hooks/useStocks";

type DialogType = "success" | "error" | "confirm" | null;

interface DialogState {
  isOpen: boolean;
  type: DialogType;
  title: string;
  message: string;
  onConfirm?: () => void;
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [selectedScreener, setSelectedScreener] = useState<string>(
    SCREENER_TYPES.NIFTYSMALLCAP50
  );
  const [activeTab, setActiveTab] = useState("stockList");

  // Load from Local Storage on mount
  useEffect(() => {
    const saved = localStorage.getItem("screenerx-default-screener");
    if (saved && (Object.values(SCREENER_TYPES) as string[]).includes(saved)) {
      setSelectedScreener(saved);
    }
  }, []);

  const [refreshLivePrices, setRefreshLivePrices] = useState(false);
  const [dialogState, setDialogState] = useState<DialogState>({
    isOpen: false,
    type: null,
    title: "",
    message: "",
  });

  // React Query hooks
  const entryQuery = useEntryCandidates(selectedScreener, refreshLivePrices);
  const positionsQuery = usePositions(selectedScreener);
  const exitQuery = useExitCandidates(selectedScreener);
  const tradesQuery = useTrades(selectedScreener);
  const stockListQuery = useStockList(selectedScreener);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, router]);

  // Refetch data when tab changes
  useEffect(() => {
    if (status === "authenticated") {
      if (activeTab === "stockList") {
        stockListQuery.refetch();
      } else if (activeTab === "entry") {
        entryQuery.refetch();
      } else if (activeTab === "positions") {
        positionsQuery.refetch();
      } else if (activeTab === "exit") {
        exitQuery.refetch();
      } else if (activeTab === "history") {
        tradesQuery.refetch();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, status]);

  // Refetch stock list when screener changes
  useEffect(() => {
    if (status === "authenticated" && activeTab === "stockList") {
      stockListQuery.refetch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedScreener]);

  const handleRefreshPrices = async () => {
    setRefreshLivePrices(true);
    await entryQuery.refetch();
    setRefreshLivePrices(false);
  };

  const handleRefreshStockList = async () => {
    await stockListQuery.refetch();
  };

  const showDialog = (
    type: DialogType,
    title: string,
    message: string,
    onConfirm?: () => void
  ) => {
    setDialogState({
      isOpen: true,
      type,
      title,
      message,
      onConfirm,
    });
  };

  const closeDialog = () => {
    setDialogState({
      isOpen: false,
      type: null,
      title: "",
      message: "",
    });
  };

  const handleBuy = async (stock: EntryCandidate) => {
    try {
      if (!stock.currentPrice) {
        showDialog("error", "Error", "Current price not available");
        return;
      }
      const quantity = Math.floor(stock.positionSize / stock.currentPrice);

      const res = await fetch("/api/positions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symbol: stock.symbol,
          stockName: stock.name,
          entryPrice: stock.currentPrice,
          quantity,
          screenerType: selectedScreener,
          tradeType: stock.entryType === "FRESH" ? "FRESH_BUY" : "AVERAGE_BUY",
          targetPrice: stock.targetPrice,
        }),
      });

      if (res.ok) {
        showDialog("success", "Success", `Successfully bought ${stock.symbol}!`);
        // Refetch all relevant data
        entryQuery.refetch();
        positionsQuery.refetch();
      } else {
        const error = await res.json();
        showDialog("error", "Error", `Error: ${error.error}`);
      }
    } catch (error) {
      console.error("Error buying stock:", error);
      showDialog("error", "Error", "Failed to buy stock");
    }
  };

  const handleSell = async (position: Position) => {
    showDialog(
      "confirm",
      "Confirm Sale",
      `Are you sure you want to sell ${position.symbol} Lot ${position.lotNumber}?`,
      async () => {
        try {
          const res = await fetch(`/api/positions?id=${position.id}`, {
            method: "DELETE",
          });

          if (res.ok) {
            const data = await res.json();
            showDialog(
              "success",
              "Success",
              `Successfully sold ${
                position.symbol
              }! P&L: ₹${data.realizedPnL.toFixed(
                2
              )} (${data.realizedPnLPct.toFixed(2)}%)`
            );
            // Refetch all relevant data
            positionsQuery.refetch();
            exitQuery.refetch();
            tradesQuery.refetch();
          } else {
            const error = await res.json();
            showDialog("error", "Error", `Error: ${error.error}`);
          }
        } catch (error) {
          console.error("Error selling position:", error);
          showDialog("error", "Error", "Failed to sell position");
        }
      }
    );
  };

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  const entryCandidates = entryQuery.data?.candidates || [];
  const exitPositions =
    exitQuery.data?.allPositions?.map((p) => p.position) || [];
  const positions = positionsQuery.data?.positions || [];
  const trades = tradesQuery.data?.trades || [];
  const stockList = stockListQuery.data?.stocks || [];

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader userEmail={session.user.email} />

      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 max-w-7xl">
        <div className="mb-4 sm:mb-6">
          <ScreenerSelect
            value={selectedScreener}
            onChange={(val) => {
              setSelectedScreener(val);
              localStorage.setItem("screenerx-default-screener", val);
            }}
          />
        </div>

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-4 sm:space-y-6"
        >
          <TabsList className="grid w-full grid-cols-5 h-auto p-1 bg-card">
            <TabsTrigger value="stockList" className="flex-col sm:flex-row gap-1 sm:gap-2 py-2 sm:py-1.5 text-xs sm:text-sm">
              <List className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Stock List</span>
              <span className="sm:hidden">List</span>
            </TabsTrigger>
            <TabsTrigger value="entry" className="flex-col sm:flex-row gap-1 sm:gap-2 py-2 sm:py-1.5 text-xs sm:text-sm">
              <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4" />
              <span>Entry</span>
            </TabsTrigger>
            <TabsTrigger value="exit" className="flex-col sm:flex-row gap-1 sm:gap-2 py-2 sm:py-1.5 text-xs sm:text-sm">
              <TrendingDown className="h-3 w-3 sm:h-4 sm:w-4" />
              <span>Exit</span>
            </TabsTrigger>
            <TabsTrigger value="positions" className="flex-col sm:flex-row gap-1 sm:gap-2 py-2 sm:py-1.5 text-xs sm:text-sm">
              <Wallet className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Positions</span>
              <span className="sm:hidden">Pos</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="flex-col sm:flex-row gap-1 sm:gap-2 py-2 sm:py-1.5 text-xs sm:text-sm">
              <Activity className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">History</span>
              <span className="sm:hidden">Hist</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="stockList" className="space-y-4 mt-4">
            <StockListTab
              stocks={stockList}
              selectedScreener={selectedScreener}
              isLoading={stockListQuery.isLoading}
              isError={stockListQuery.isError}
              isRefetching={stockListQuery.isRefetching}
              lastUpdated={stockListQuery.data?.lastUpdated}
              message={stockListQuery.data?.message}
              onRefresh={handleRefreshStockList}
            />
          </TabsContent>

          <TabsContent value="entry" className="space-y-4 mt-4">
            <EntryTab
              candidates={entryCandidates}
              isLoading={entryQuery.isLoading}
              isError={entryQuery.isError}
              isRefetching={entryQuery.isRefetching}
              priceSource={entryQuery.data?.priceSource}
              lastUpdated={entryQuery.data?.lastUpdated}
              message={entryQuery.data?.message}
              onBuy={handleBuy}
              onRefresh={handleRefreshPrices}
            />
          </TabsContent>

          <TabsContent value="exit" className="space-y-4 mt-4">
            <ExitTab
              positions={exitPositions}
              isLoading={exitQuery.isLoading}
              isError={exitQuery.isError}
              onSell={handleSell}
            />
          </TabsContent>

          <TabsContent value="positions" className="space-y-4 mt-4">
            <PositionsTab
              positions={positions}
              isLoading={positionsQuery.isLoading}
              isError={positionsQuery.isError}
              onSell={handleSell}
            />
          </TabsContent>

          <TabsContent value="history" className="space-y-4 mt-4">
            <HistoryTab
              trades={trades}
              isLoading={tradesQuery.isLoading}
              isError={tradesQuery.isError}
            />
          </TabsContent>
        </Tabs>
      </main>

      {/* Dialog for notifications and confirmations */}
      <Dialog open={dialogState.isOpen} onOpenChange={closeDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {dialogState.type === "success" && (
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              )}
              {dialogState.type === "error" && (
                <XCircle className="h-5 w-5 text-red-500" />
              )}
              {dialogState.type === "confirm" && (
                <AlertCircle className="h-5 w-5 text-yellow-500" />
              )}
              {dialogState.title}
            </DialogTitle>
            <DialogDescription className="pt-2">
              {dialogState.message}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-end">
            {dialogState.type === "confirm" ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeDialog}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    if (dialogState.onConfirm) {
                      dialogState.onConfirm();
                    }
                    closeDialog();
                  }}
                  className="bg-destructive hover:bg-destructive/90"
                >
                  Confirm
                </Button>
              </>
            ) : (
              <Button type="button" onClick={closeDialog}>
                OK
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
