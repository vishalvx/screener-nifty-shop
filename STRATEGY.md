# Trading Strategy: NIFTYSMALLCAP50 SMA20 Pullback

ScreenerX enforces a strict, systematic pullback trading strategy on the Indian NIFTYSMALLCAP50 index. Below is a concise breakdown of the rules and mechanics.

---

## 1. Strategy Concept
The core concept is to capitalize on short-term oversold conditions (mean reversion) in liquid small-cap stocks. Stocks that have pulled back significantly below their 20-day Simple Moving Average (SMA20) are selected for entry, and exited once they bounce back.

---

## 2. Configuration & Limits
*   **Asset Universe**: Current constituents of the `NIFTYSMALLCAP50` index.
*   **Initial Capital**: ₹50,000 (configurable per user).
*   **Position Sizing**: Cash Balance ÷ 10. Max 10 parallel stock positions.
*   **Lot Allocation**: Maximum of 3 lots per stock (1 Fresh entry + 2 Averages).
*   **Daily Actions**: Maximum of 1 Buy action (Fresh OR Average) per day. No limit on Sells.

---

## 3. Entry Rules

### A. Fresh Entry (First Lot)
*   **Condition**: The stock is furthest below its SMA20 (i.e. has the most negative `diffFromSMA` value).
*   **Constraint**: You do not currently hold any active lots of this stock.
*   **Action**: Buy the first lot of the stock.

### B. Average Entry (Second/Third Lot)
*   **Condition**: If you already hold the stock, a new lot can only be bought if the current price drops by **3% or more** below the current average cost of the position.
*   **Constraint**: The total lots held for the stock must be less than 3.

---

## 4. Exit Rules
*   **Target Profit**: **+6%** per lot from its individual entry price.
*   **Action**: Close the specific lot matching the +6% target.
*   **Stop Loss**: None. The strategy relies on position scaling/averaging and mean reversion to exit.

---

## 5. Execution Details
*   **Data Resolution**: Daily close data.
*   **Price Feed**: NSE EOD / Yahoo Finance live EOD prices.
