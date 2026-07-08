import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SCREENER_RULES } from "@/utils/constants";

export async function GET(_request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    const { searchParams } = new URL(_request.url);
    const screener = searchParams.get("screener");

    const whereCondition: {
      userId: string;
      screenerType?: string;
      isActive: boolean;
    } = {
      userId,
      isActive: true,
    };

    if (screener) {
      whereCondition.screenerType = screener;
    }

    const positions = await prisma.position.findMany({
      where: whereCondition,
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ positions });
  } catch (error) {
    console.error("Error fetching positions:", error);
    return NextResponse.json(
      { error: "Failed to fetch positions" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();

    const {
      symbol,
      stockName,
      entryPrice,
      quantity,
      screenerType,
      tradeType,
      targetPrice,
    } = body;

    if (
      !symbol ||
      !stockName ||
      !entryPrice ||
      !quantity ||
      !screenerType ||
      !tradeType
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    // Get existing positions for this stock
    const existingPositions = await prisma.position.findMany({
      where: {
        userId,
        symbol,
        isActive: true,
      },
    });

    const lotNumber = existingPositions.length + 1;
    const amount = entryPrice * quantity;

    // Create position
    const position = await prisma.position.create({
      data: {
        userId,
        symbol,
        stockName,
        lotNumber,
        entryPrice,
        quantity,
        targetPrice: targetPrice || undefined,
        averageCost: entryPrice,
        currentPrice: entryPrice,
        unrealizedPnL: 0,
        unrealizedPnLPct: 0,
        screenerType,
      },
    });

    // For V-Pivot strategies, sync the target price across all active lots of this stock
    const rules = SCREENER_RULES[screenerType] || SCREENER_RULES.NIFTYSMALLCAP50;
    if (rules.isVPivot && targetPrice) {
      await prisma.position.updateMany({
        where: {
          userId,
          symbol,
          screenerType,
          isActive: true,
        },
        data: {
          targetPrice: targetPrice,
        },
      });
    }

    // Record trade
    await prisma.trade.create({
      data: {
        userId,
        symbol,
        stockName,
        tradeType,
        price: entryPrice,
        quantity,
        amount,
        screenerType,
      },
    });

    // Update user balance
    await prisma.user.update({
      where: { id: userId },
      data: {
        currentBalance: {
          decrement: amount,
        },
      },
    });

    return NextResponse.json({ position });
  } catch (error) {
    console.error("Error creating position:", error);
    return NextResponse.json(
      { error: "Failed to create position" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { searchParams } = new URL(request.url);
    const positionId = searchParams.get("id");

    if (!positionId) {
      return NextResponse.json(
        { error: "Position ID is required" },
        { status: 400 },
      );
    }

    // Get the position
    const position = await prisma.position.findUnique({
      where: { id: positionId },
    });

    if (!position || position.userId !== userId) {
      return NextResponse.json(
        { error: "Position not found" },
        { status: 404 },
      );
    }

    // Calculate realized P&L
    const sellAmount = position.currentPrice * position.quantity;
    const costAmount = position.entryPrice * position.quantity;
    const realizedPnL = sellAmount - costAmount;
    const realizedPnLPct = (realizedPnL / costAmount) * 100;

    // Mark position as inactive
    await prisma.position.update({
      where: { id: positionId },
      data: { isActive: false },
    });

    // Record trade
    await prisma.trade.create({
      data: {
        userId,
        symbol: position.symbol,
        stockName: position.stockName,
        tradeType: "SELL",
        lotNumber: position.lotNumber,
        price: position.currentPrice,
        quantity: position.quantity,
        amount: sellAmount,
        realizedPnL,
        realizedPnLPct,
        screenerType: position.screenerType,
      },
    });

    // Update user balance
    await prisma.user.update({
      where: { id: userId },
      data: {
        currentBalance: {
          increment: sellAmount,
        },
      },
    });

    return NextResponse.json({ success: true, realizedPnL, realizedPnLPct });
  } catch (error) {
    console.error("Error selling position:", error);
    return NextResponse.json(
      { error: "Failed to sell position" },
      { status: 500 },
    );
  }
}
