import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit");
    const screener = searchParams.get("screener");

    const whereCondition: {
      userId: string;
      screenerType?: string;
    } = {
      userId,
    };
    if (screener) {
      whereCondition.screenerType = screener;
    }

    const trades = await prisma.trade.findMany({
      where: whereCondition,
      orderBy: {
        tradeDate: "desc",
      },
      take: limit ? parseInt(limit) : undefined,
    });

    // Calculate summary statistics
    const buyTrades = trades.filter(
      (t) => t.tradeType === "FRESH_BUY" || t.tradeType === "AVERAGE_BUY",
    );
    const sellTrades = trades.filter((t) => t.tradeType === "SELL");

    const totalInvested = buyTrades.reduce(
      (sum: number, t) => sum + t.amount,
      0,
    );
    const totalRealized = sellTrades.reduce(
      (sum: number, t) => sum + (t.realizedPnL || 0),
      0,
    );
    const totalSellAmount = sellTrades.reduce(
      (sum: number, t) => sum + t.amount,
      0,
    );

    return NextResponse.json({
      trades,
      summary: {
        totalTrades: trades.length,
        totalBuys: buyTrades.length,
        totalSells: sellTrades.length,
        totalInvested,
        totalRealized,
        totalSellAmount,
      },
    });
  } catch (error) {
    console.error("Error fetching trades:", error);
    return NextResponse.json(
      { error: "Failed to fetch trades" },
      { status: 500 },
    );
  }
}
