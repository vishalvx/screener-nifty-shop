const apis = {
  API_ENDPOINT: "https://www.alphavantage.co",
};

const envConfigs = {
  API_KEY: process.env.NEXT_PUBLIC_API_KEY || "no-key-found",
};

// Screener types
export const SCREENER_TYPES = {
  NIFTYSMALLCAP50: "NIFTYSMALLCAP50",
  NIFTYMIDCAP50: "NIFTYMIDCAP50",
  NIFTYMIDCAP150: "NIFTYMIDCAP150",
  NIFTY50: "NIFTY50",
  NIFTY50_V_PIVOT: "NIFTY50_V_PIVOT",
  NIFTYMIDCAP50_V_PIVOT: "NIFTYMIDCAP50_V_PIVOT",
} as const;

export type ScreenerType = keyof typeof SCREENER_TYPES;

export interface TradingRules {
  maxLotsPerStock: number;
  maxBuysPerDay: number;
  averageTriggerPct: number;
  exitTargetPct: number;
  positionSizeDivisor: number;
  isVPivot: boolean;
  pivotSystem?: "camarilla" | "fibonacci";
  pivotLevel?: "S1";
  poolSize?: number;
}

export const SCREENER_RULES: Record<string, TradingRules> = {
  NIFTYSMALLCAP50: {
    maxLotsPerStock: 3,
    maxBuysPerDay: 1,
    averageTriggerPct: 3.0,
    exitTargetPct: 6.0,
    positionSizeDivisor: 10,
    isVPivot: false,
  },
  NIFTYMIDCAP50: {
    maxLotsPerStock: 3,
    maxBuysPerDay: 1,
    averageTriggerPct: 3.0,
    exitTargetPct: 6.0,
    positionSizeDivisor: 10,
    isVPivot: false,
  },
  NIFTYMIDCAP150: {
    maxLotsPerStock: 3,
    maxBuysPerDay: 1,
    averageTriggerPct: 3.0,
    exitTargetPct: 6.0,
    positionSizeDivisor: 10,
    isVPivot: false,
  },
  NIFTY50: {
    maxLotsPerStock: 3,
    maxBuysPerDay: 1,
    averageTriggerPct: 3.0,
    exitTargetPct: 6.0,
    positionSizeDivisor: 10,
    isVPivot: false,
  },
  NIFTY50_V_PIVOT: {
    maxLotsPerStock: 3,
    maxBuysPerDay: 1,
    averageTriggerPct: 3.0,
    exitTargetPct: 5.0,
    positionSizeDivisor: 5,
    isVPivot: true,
    pivotSystem: "camarilla",
    pivotLevel: "S1",
    poolSize: 5,
  },
  NIFTYMIDCAP50_V_PIVOT: {
    maxLotsPerStock: 3,
    maxBuysPerDay: 1,
    averageTriggerPct: 3.0,
    exitTargetPct: 5.0,
    positionSizeDivisor: 5,
    isVPivot: true,
    pivotSystem: "fibonacci",
    pivotLevel: "S1",
    poolSize: 15,
  },
};

// Deprecated rules - kept for minimal legacy fallback if needed, pointing to smallcap
export const NIFTYSMALLCAP50_RULES = SCREENER_RULES.NIFTYSMALLCAP50;

const constants = { apis, envConfigs };

export default constants;
