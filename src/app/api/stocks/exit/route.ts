import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SCREENER_RULES } from "@/utils/constants";
import { ExitCandidate, Position } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    const { searchParams } = new URL(request.url);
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

    // Get all active positions
    const positions = await prisma.position.findMany({
      where: whereCondition,
      orderBy: {
        unrealizedPnLPct: "desc",
      },
    });

    const exitCandidates: ExitCandidate[] = [];

    // Check each position for exit criteria
    for (const position of positions) {
      const gainPct = position.unrealizedPnLPct;
      const rules = SCREENER_RULES[position.screenerType] || SCREENER_RULES.NIFTYSMALLCAP50;

      // If targetPrice is set in database, use it. Otherwise, use exitTargetPct rules
      const isTargetHit = position.targetPrice 
        ? position.currentPrice >= position.targetPrice 
        : gainPct >= rules.exitTargetPct;

      if (isTargetHit) {
        exitCandidates.push({
          position: {
            ...position,
            targetPrice: position.targetPrice ?? null,
          },
          gainPct,
          potentialProfit: position.unrealizedPnL,
          reason: position.targetPrice
            ? `Target price ₹${position.targetPrice.toFixed(2)} hit! Current: ₹${position.currentPrice.toFixed(2)}`
            : `Target hit! +${gainPct.toFixed(2)}% (Target: +${rules.exitTargetPct}%)`,
        });
      }
    }

    // Also return positions that haven't hit target (for display purposes)
    const allPositions: ExitCandidate[] = positions.map(
      (position: Position) => ({
        position,
        gainPct: position.unrealizedPnLPct,
        potentialProfit: position.unrealizedPnL,
        reason:
          position.unrealizedPnLPct >= 0
            ? `In profit: +${position.unrealizedPnLPct.toFixed(2)}%`
            : `In loss: ${position.unrealizedPnLPct.toFixed(2)}%`,
      }),
    );

    const currentScreenerType = screener || "NIFTYSMALLCAP50";
    const currentRules = SCREENER_RULES[currentScreenerType] || SCREENER_RULES.NIFTYSMALLCAP50;

    return NextResponse.json({
      exitCandidates,
      allPositions,
      targetPct: currentRules.exitTargetPct,
    });
  } catch (error) {
    console.error("Error fetching exit candidates:", error);
    return NextResponse.json(
      { error: "Failed to fetch exit candidates" },
      { status: 500 },
    );
  }
}
