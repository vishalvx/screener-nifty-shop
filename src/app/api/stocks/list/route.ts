import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { fetchNSEIndexStocks } from "@/lib/nse";
import { fetchMultipleStocksWithSMA20 } from "@/lib/yahoo-finance";
import { Stock, StockWithSMA } from "@/types";
import { resolveGrowwUrls } from "@/lib/groww";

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

    // Get stocks for the selected screener using NSE API
    const stocks: Stock[] = await fetchNSEIndexStocks(screenerType);

    // Fetch live prices and SMA20 values for all stocks
    const symbols = stocks.map((stock) => stock.symbol);
    const stockDataMap = await fetchMultipleStocksWithSMA20(symbols);

    // Resolve Groww deep-link URLs in bulk
    const fallbackNames: Record<string, string> = {};
    stocks.forEach((s) => {
      fallbackNames[s.symbol] = s.name;
    });
    const growwUrlMap = await resolveGrowwUrls(symbols, fallbackNames);

    // Merge stock data with live prices
    const stockList: StockWithSMA[] = stocks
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
        };
      })
      .filter((stock): stock is StockWithSMA => stock !== null)
      // Sort by SMA difference percentage (ascending - most negative first, then positive)
      .sort((a, b) => a.diffFromSMAPct - b.diffFromSMAPct);

    console.log(
      `[Stock List API] Successfully fetched ${stockList.length} out of ${stocks.length} stocks`,
    );

    return NextResponse.json({
      stocks: stockList,
      screenerType,
      totalStocks: stockList.length,
      priceSource: "live",
      lastUpdated: new Date().toISOString(),
      message: `Successfully fetched live data for ${stockList.length} out of ${stocks.length} stocks`,
    });
  } catch (error) {
    console.error("[Stock List API Error]", error);
    return NextResponse.json(
      { error: "Failed to fetch stock list" },
      { status: 500 },
    );
  }
}
