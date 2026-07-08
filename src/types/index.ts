// Type definitions for ScreenerX

export interface Stock {
  symbol: string;
  name: string;
  currentPrice?: number;
  sma20?: number;
  rank?: number;
  change?: number;
  changePct?: number;
  changePercent?: number;
  growwMapUrl?: string;
  // volume?: number;
  // marketCap?: number;
}

export interface StockWithSMA extends Stock {
  currentPrice: number;
  sma20: number;
  diffFromSMA: number; // Percentage difference from SMA20
  diffFromSMAPct: number; // Same as diffFromSMA, for clarity
  prevHigh?: number;
  prevLow?: number;
  prevClose?: number;
  pivotS1?: number;
  pivotDistance?: number;
  pivotStatus?: string;
}

export interface Position {
  id: string;
  userId: string;
  symbol: string;
  stockName: string;
  lotNumber: number;
  entryPrice: number;
  quantity: number;
  targetPrice: number | null;
  entryDate: Date;
  averageCost: number;
  currentPrice: number;
  unrealizedPnL: number;
  unrealizedPnLPct: number;
  screenerType: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Trade {
  id: string;
  userId: string;
  symbol: string;
  stockName: string;
  tradeType: "FRESH_BUY" | "AVERAGE_BUY" | "SELL";
  lotNumber?: number;
  price: number;
  quantity: number;
  amount: number;
  tradeDate: Date;
  realizedPnL?: number;
  realizedPnLPct?: number;
  screenerType: string;
  notes?: string;
  createdAt: Date;
}

export interface ScreenerConfig {
  id: string;
  userId: string;
  name: string;
  isActive: boolean;
  initialCapital: number;
  positionSizeDivisor: number;
  maxLotsPerStock: number;
  freshBuyAllowed: boolean;
  averageBuyAllowed: boolean;
  averageTriggerPct: number;
  exitTargetPct: number;
  maxBuysPerDay: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface EntryCandidate extends Stock {
  entryType: "FRESH" | "AVERAGE";
  reason: string;
  positionSize: number;
  currentLots?: number;
  dropFromAvgPct?: number;
  priceSource?: "static" | "live";
  lastUpdated?: string;
  targetPrice?: number;
  totalShares?: number;
  /** Groww deep-link URL, e.g. https://groww.in/stocks/reliance-industries-ltd */
  growwMapUrl?: string;
  prevHigh?: number;
  prevLow?: number;
  prevClose?: number;
  pivotS1?: number;
  pivotDistance?: number;
}

export interface ExitCandidate {
  position: Position;
  gainPct: number;
  potentialProfit: number;
  reason: string;
}

export interface TradingRules {
  maxLotsPerStock: number;
  maxBuysPerDay: number;
  averageTriggerPct: number;
  exitTargetPct: number;
  positionSizeDivisor: number;
  initialCapital?: number; // Optional - now fetched from user/screener
}

export interface User {
  id: string;
  email: string;
  name?: string;
  initialCapital: number;
  currentBalance: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface DailyTradeSummary {
  date: string;
  totalBuys: number;
  totalSells: number;
  totalInvested: number;
  totalRealized: number;
  netPnL: number;
  trades: Trade[];
}
