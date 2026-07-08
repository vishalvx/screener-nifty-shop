/* eslint-disable @typescript-eslint/no-explicit-any */
import https from "https";
import pLimit from "p-limit";

// Configuration
const CONCURRENCY = 10; // Safe for Yahoo Finance API
const PERIOD_DAYS = 45; // Enough to guarantee 20+ trading days

export interface StockQuote {
  symbol: string;
  price: number;
  changePercent?: number;
  open?: number;
  high?: number;
  low?: number;
  volume?: number;
}

/**
 * Converts stock symbol to NSE format
 * Example: "NAUKRI" -> "NAUKRI.NS"
 */
export function toNSESymbol(symbol: string): string {
  return symbol.includes(".") ? symbol : `${symbol}.NS`;
}

/**
 * Fetch bulk data from Yahoo Finance Chart API
 */
async function fetchBulkChart(symbols: string[]): Promise<any> {
  const nseSymbols = symbols.map((s) => toNSESymbol(s));
  const sym = nseSymbols.join(",");
  const period1 = Math.floor(
    (Date.now() - PERIOD_DAYS * 24 * 60 * 60 * 1000) / 1000
  );
  const period2 = Math.floor(Date.now() / 1000);
  const url =
    `https://query1.finance.yahoo.com/v8/finance/chart/${sym}` +
    `?period1=${period1}&period2=${period2}&interval=1d&events=history`;

  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { "User-Agent": "node" } }, (res) => {
        let raw = "";
        res.on("data", (chunk) => (raw += chunk));
        res.on("end", () => {
          try {
            const data = JSON.parse(raw);
            resolve(data);
          } catch (e) {
            reject(e);
          }
        });
      })
      .on("error", reject);
  });
}



/**
 * Process a single symbol's chart data
 */
function processChartResult(
  chart: any,
  originalSymbol: string
): {
  symbol: string;
  price: number;
  sma20: number;
  prevHigh?: number;
  prevLow?: number;
  prevClose?: number;
} | null {
  try {
    if (!chart || !chart.indicators?.quote?.[0]?.close) {
      console.warn(`No data available for ${originalSymbol}`);
      return null;
    }

    const quotes = chart.indicators.quote[0];
    const closes = quotes.close || [];
    const highs = quotes.high || [];
    const lows = quotes.low || [];
    const timestamps = chart.timestamp || [];

    // Filter out null closes to align data
    const validBars: { close: number; high: number; low: number; timestamp: number }[] = [];
    for (let i = 0; i < closes.length; i++) {
      if (closes[i] != null && highs[i] != null && lows[i] != null) {
        validBars.push({
          close: closes[i],
          high: highs[i],
          low: lows[i],
          timestamp: timestamps[i] || 0,
        });
      }
    }

    if (validBars.length < 20) {
      console.warn(`Insufficient data for ${originalSymbol} (need at least 20 bars, got ${validBars.length})`);
      return null;
    }

    const reversedBars = [...validBars].reverse();
    const currentPrice = reversedBars[0].close;

    // Calculate SMA20 (using the 20 most recent closes)
    const recentCloses = reversedBars.slice(0, 20).map(b => b.close);
    const sum = recentCloses.reduce((acc, val) => acc + val, 0);
    const sma20 = sum / 20;

    // Previous day is at index 1 in the reversed array
    const prevHigh = reversedBars[1].high;
    const prevLow = reversedBars[1].low;
    const prevClose = reversedBars[1].close;

    return {
      symbol: originalSymbol,
      price: currentPrice,
      sma20,
      prevHigh,
      prevLow,
      prevClose,
    };
  } catch (error) {
    console.error(`Error processing chart data for ${originalSymbol}:`, error);
    return null;
  }
}

/**
 * Fetch a single stock's data with SMA20
 * Uses the bulk API endpoint for consistency
 */
async function fetchSingleStockWithSMA20(
  symbol: string
): Promise<{
  symbol: string;
  price: number;
  sma20: number;
  prevHigh?: number;
  prevLow?: number;
  prevClose?: number;
} | null> {
  try {
    const data = await fetchBulkChart([symbol]);

    if (!data?.chart?.result?.[0]) {
      console.warn(`No chart result for ${symbol}`);
      return null;
    }

    return processChartResult(data.chart.result[0], symbol);
  } catch (error) {
    console.error(`Error fetching data for ${symbol}:`, error);
    return null;
  }
}

/**
 * Fetch current prices and SMA20 values for multiple stocks in batch
 * Uses concurrency control and bulk API calls for optimal performance
 */
export async function fetchMultipleStocksWithSMA20(
  symbols: string[]
): Promise<Map<string, { price: number; sma20: number; prevHigh?: number; prevLow?: number; prevClose?: number }>> {
  const results = new Map<string, { price: number; sma20: number; prevHigh?: number; prevLow?: number; prevClose?: number }>();

  if (symbols.length === 0) {
    return results;
  }

  console.log(
    `Fetching data for ${symbols.length} stocks with concurrency ${CONCURRENCY}...`
  );

  // Create a concurrency limiter
  const limit = pLimit(CONCURRENCY);

  // Create tasks with concurrency control
  const tasks = symbols.map((symbol) =>
    limit(() => fetchSingleStockWithSMA20(symbol))
  );

  // Execute all tasks
  const settledResults = await Promise.allSettled(tasks);

  // Process results
  settledResults.forEach((result, index) => {
    if (result.status === "fulfilled" && result.value) {
      const data = result.value;
      results.set(symbols[index], {
        price: data.price,
        sma20: data.sma20,
        prevHigh: data.prevHigh,
        prevLow: data.prevLow,
        prevClose: data.prevClose,
      });
    } else if (result.status === "rejected") {
      console.error(`Failed to fetch ${symbols[index]}:`, result.reason);
    }
  });

  console.log(
    `Successfully fetched ${results.size} out of ${symbols.length} stocks`
  );

  return results;
}

/**
 * Fetch a single stock price from Yahoo Finance
 */
export async function fetchStockPrice(
  symbol: string
): Promise<StockQuote | null> {
  try {
    const data = await fetchSingleStockWithSMA20(symbol);

    if (!data) {
      return null;
    }

    return {
      symbol: symbol,
      price: data.price,
    };
  } catch (error) {
    console.error(`Error fetching price for ${symbol}:`, error);
    return null;
  }
}

/**
 * Fetch multiple stock prices in batch
 * Returns a map of symbol -> quote
 */
export async function fetchMultipleStockPrices(
  symbols: string[]
): Promise<Map<string, StockQuote>> {
  const results = new Map<string, StockQuote>();

  const stockDataMap = await fetchMultipleStocksWithSMA20(symbols);

  stockDataMap.forEach((data, symbol) => {
    results.set(symbol, {
      symbol: symbol,
      price: data.price,
    });
  });

  return results;
}

/**
 * Fetch historical data for technical indicators (for future use)
 */
export async function fetchHistoricalData(symbol: string) {
  try {
    const data = await fetchBulkChart([symbol]);
    return data;
  } catch (error) {
    console.error(`Error fetching historical data for ${symbol}:`, error);
    return null;
  }
}
