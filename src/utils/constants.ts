const apis = {
  API_ENDPOINT: "https://www.alphavantage.co",
};

const envConfigs = {
  API_KEY: process.env.NEXT_PUBLIC_API_KEY || "no-key-found",
};

// NIFTYSMALLCAP50 Trading Rules (from STRATEGIES.md)
// Note: initialCapital is now user-specific and fetched from the database
export const NIFTYSMALLCAP50_RULES = {
  maxLotsPerStock: 3,
  maxBuysPerDay: 1,
  averageTriggerPct: 3.0, // -3% from current average
  exitTargetPct: 6.0, // +6% per lot
  positionSizeDivisor: 10,
} as const;

// Screener types
export const SCREENER_TYPES = {
  NIFTYSMALLCAP50: "NIFTYSMALLCAP50",
  NIFTYMIDCAP50: "NIFTYMIDCAP50",
  NIFTYMIDCAP150: "NIFTYMIDCAP150",
  NIFTY50: "NIFTY50",
} as const;

export type ScreenerType = keyof typeof SCREENER_TYPES;

const constants = { apis, envConfigs };

export default constants;
