import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { fetchNSEIndexStocks } from "@/lib/nse";
import { fetchMultipleStocksWithSMA20 } from "@/lib/yahoo-finance";
import { Stock, StockWithSMA } from "@/types";
import { resolveGrowwUrls } from "@/lib/groww";
import { SCREENER_RULES } from "@/utils/constants";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const screenerType = searchParams.get("screener") || "NIFTYSMALLCAP50";

    console.log(
      `[Stock List API] Fetching ALL stocks with live data for screener: ${screenerType}`,
    );

    const rules = SCREENER_RULES[screenerType.toUpperCase()] || SCREENER_RULES.NIFTYSMALLCAP50;

    // Get stocks for the selected screener using NSE API
    const stocks: Stock[] = await fetchNSEIndexStocks(screenerType);

    // Fetch live prices and SMA20 values for all stocks (includes prev day values)
    const symbols = stocks.map((stock) => stock.symbol);
    const stockDataMap = await fetchMultipleStocksWithSMA20(symbols);

    // Fetch active positions to determine if a stock is already held (for V-Pivot status)
    const activePositions = await prisma.position.findMany({
      where: {
        userId: session.user.id,
        isActive: true,
      },
      select: {
        symbol: true,
      },
    });
    const heldSymbols = new Set(activePositions.map((p) => p.symbol));

    // Resolve Groww deep-link URLs in bulk
    const fallbackNames: Record<string, string> = {};
    stocks.forEach((s) => {
      fallbackNames[s.symbol] = s.name;
    });
    const growwUrlMap = await resolveGrowwUrls(symbols, fallbackNames);

    // Merge stock data with live prices
    const initialList = stocks
      .map((stock): StockWithSMA | null => {
        const liveData = stockDataMap.get(stock.symbol);

        if (!liveData) {
          return null;
        }

        const diffFromSMA =
          ((liveData.price - liveData.sma20) / liveData.sma20) * 100;

        return {
          ...stock,
          currentPrice: liveData.price,
          sma20: liveData.sma20,
          diffFromSMA,
          diffFromSMAPct: diffFromSMA,
          growwMapUrl: growwUrlMap.get(stock.symbol),
          prevHigh: liveData.prevHigh,
          prevLow: liveData.prevLow,
          prevClose: liveData.prevClose,
        };
      })
      .filter((stock): stock is StockWithSMA => stock !== null);

    // If it's a V-Pivot screener, calculate pool and statuses
    if (rules.isVPivot) {
      // 1. Identify fresh candidates (below SMA20 and not held)
      const freshCandidates = initialList
        .filter((s) => s.diffFromSMAPct < 0 && !heldSymbols.has(s.symbol))
        .sort((a, b) => a.diffFromSMAPct - b.diffFromSMAPct);

      // Get set of symbols that are in the pool
      const poolSize = rules.poolSize || 5;
      const poolSymbols = new Set(
        freshCandidates.slice(0, poolSize).map((s) => s.symbol)
      );

      initialList.forEach((stock) => {
        if (heldSymbols.has(stock.symbol)) {
          stock.pivotStatus = "held";
        } else if (stock.diffFromSMAPct >= 0) {
          stock.pivotStatus = "not_below_sma";
        } else if (!poolSymbols.has(stock.symbol)) {
          stock.pivotStatus = "not_in_pool";
        }

        // Calculate S1 Support and distance
        if (stock.prevHigh != null && stock.prevLow != null && stock.prevClose != null) {
          const H = stock.prevHigh;
          const L = stock.prevLow;
          const C = stock.prevClose;

          let S1 = 0;
          if (rules.pivotSystem === "camarilla") {
            S1 = C - (H - L) * (1.1 / 12);
          } else {
            // Fibonacci
            const P = (H + L + C) / 3;
            S1 = P - 0.382 * (H - L);
          }

          stock.pivotS1 = S1;
          stock.pivotDistance = ((stock.currentPrice - S1) / stock.currentPrice) * 100;

          if (poolSymbols.has(stock.symbol)) {
            stock.pivotStatus = stock.currentPrice >= S1 ? "valid" : "below_s1";
          }
        }
      });
    }

    // Sort:
    // If V-Pivot: put active/valid candidates first, then below_s1, then others.
    // For general: sort by diffFromSMAPct ascending (most negative first)
    const sortedList = initialList.sort((a, b) => {
      if (rules.isVPivot) {
        // Priority mapping for statuses
        const statusPriority: Record<string, number> = {
          valid: 1,
          below_s1: 2,
          not_in_pool: 3,
          held: 4,
          not_below_sma: 5,
        };
        const priorityA = statusPriority[a.pivotStatus || ""] || 99;
        const priorityB = statusPriority[b.pivotStatus || ""] || 99;
        if (priorityA !== priorityB) {
          return priorityA - priorityB;
        }
        // Within same priority, sort by SMA diff ascending (distance descending)
        return a.diffFromSMAPct - b.diffFromSMAPct;
      }
      return a.diffFromSMAPct - b.diffFromSMAPct;
    });

    console.log(
      `[Stock List API] Successfully fetched ${sortedList.length} out of ${stocks.length} stocks`,
    );

    return NextResponse.json({
      stocks: sortedList,
      screenerType,
      totalStocks: sortedList.length,
      priceSource: "live",
      lastUpdated: new Date().toISOString(),
      message: `Successfully fetched live data for ${sortedList.length} out of ${stocks.length} stocks`,
    });
  } catch (error) {
    console.error("[Stock List API Error]", error);
    return NextResponse.json(
      { error: "Failed to fetch stock list" },
      { status: 500 },
    );
  }
}
