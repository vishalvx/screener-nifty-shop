import { useQuery } from "@tanstack/react-query";
import { EntryCandidate, Position, Trade, StockWithSMA } from "@/types";

interface EntryCandidatesResponse {
  candidates: EntryCandidate[];
  positionSize: number;
  hasBoughtToday: boolean;
  priceSource?: "static" | "live";
  lastUpdated?: string;
  message?: string;
}

interface PositionsResponse {
  positions: Position[];
}

interface ExitCandidatesResponse {
  exitCandidates: Array<{
    position: Position;
    gainPct: number;
    potentialProfit: number;
    reason: string;
  }>;
  allPositions: Array<{
    position: Position;
    gainPct: number;
    potentialProfit: number;
    reason: string;
  }>;
  targetPct: number;
}

interface TradesResponse {
  trades: Trade[];
}

interface StockListResponse {
  stocks: StockWithSMA[];
  screenerType: string;
  totalStocks: number;
  priceSource?: "static" | "live";
  lastUpdated?: string;
  message?: string;
}

/**
 * Fetch entry candidates with optional live price refresh
 */
export function useEntryCandidates(screenerType: string, refresh = false) {
  return useQuery<EntryCandidatesResponse>({
    queryKey: ["entry-candidates", screenerType, refresh],
    queryFn: async () => {
      const url = `/api/stocks/entry?universe=${screenerType}${refresh ? "&refresh=true" : ""}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Failed to fetch entry candidates");
      }

      return response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });
}

/**
 * Fetch all active positions
 */
export function usePositions(screenerType: string) {
  return useQuery<PositionsResponse>({
    queryKey: ["positions", screenerType],
    queryFn: async () => {
      const url = `/api/positions?screener=${screenerType}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Failed to fetch positions");
      }

      return response.json();
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchOnWindowFocus: false,
  });
}

/**
 * Fetch exit candidates
 */
export function useExitCandidates(screenerType: string) {
  return useQuery<ExitCandidatesResponse>({
    queryKey: ["exit-candidates", screenerType],
    queryFn: async () => {
      const url = `/api/stocks/exit?screener=${screenerType}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Failed to fetch exit candidates");
      }

      return response.json();
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchOnWindowFocus: false,
  });
}

/**
 * Fetch trade history
 */
export function useTrades(screenerType: string) {
  return useQuery<TradesResponse>({
    queryKey: ["trades", screenerType],
    queryFn: async () => {
      const url = `/api/trades?screener=${screenerType}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Failed to fetch trades");
      }

      return response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });
}

/**
 * Fetch stock list with live prices and SMA20
 * Always fetches live data - no static mode
 */
export function useStockList(screenerType: string) {
  return useQuery<StockListResponse>({
    queryKey: ["stock-list", screenerType],
    queryFn: async () => {
      const url = `/api/stocks/list?screener=${screenerType}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Failed to fetch stock list");
      }

      return response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });
}
