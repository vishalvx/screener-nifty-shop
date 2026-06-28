/**
 * Test script to demonstrate the bulk API implementation
 * 
 * Run with: npx tsx test-bulk-api.ts
 */

import { fetchMultipleStocksWithSMA20 } from "./src/lib/yahoo-finance";

async function main() {
  console.log("=".repeat(60));
  console.log("Testing Bulk Yahoo Finance API Implementation");
  console.log("=".repeat(60));
  console.log("");

  // Test with a small set of NSE stocks
  const testSymbols = [
    "NAUKRI",
    "TCS",
    "INFY",
    "WIPRO",
    "HCLTECH",
    "TECHM",
    "LTI",
    "MPHASIS",
    "PERSISTENT",
    "COFORGE",
  ];

  console.log(`Testing with ${testSymbols.length} stocks...`);
  console.log("Stocks:", testSymbols.join(", "));
  console.log("");

  // Measure performance
  const startTime = Date.now();

  try {
    // Fetch data using the new bulk API
    const results = await fetchMultipleStocksWithSMA20(testSymbols);

    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);

    console.log("");
    console.log("=".repeat(60));
    console.log("Results");
    console.log("=".repeat(60));
    console.log("");
    console.log(`✅ Successfully fetched: ${results.size} out of ${testSymbols.length} stocks`);
    console.log(`⏱️  Time taken: ${duration} seconds`);
    console.log(`🚀 Average: ${(parseFloat(duration) / testSymbols.length).toFixed(2)} seconds per stock`);
    console.log("");

    // Display results in a table format
    console.log("Stock Details:");
    console.log("-".repeat(80));
    console.log(
      "Symbol".padEnd(15) +
      "Price".padStart(12) +
      "SMA20".padStart(12) +
      "% Diff".padStart(12) +
      "Signal".padStart(15)
    );
    console.log("-".repeat(80));

    // Sort by absolute difference from SMA20
    const sortedResults = Array.from(results.entries()).sort((a, b) => {
      const diffA = Math.abs(((a[1].price - a[1].sma20) / a[1].sma20) * 100);
      const diffB = Math.abs(((b[1].price - b[1].sma20) / b[1].sma20) * 100);
      return diffB - diffA;
    });

    sortedResults.forEach(([symbol, data]) => {
      const pctDiff = ((data.price - data.sma20) / data.sma20) * 100;
      const signal = pctDiff > 2 ? "🔥 Overbought" : pctDiff < -2 ? "❄️  Oversold" : "⚖️  Neutral";
      
      console.log(
        symbol.padEnd(15) +
        data.price.toFixed(2).padStart(12) +
        data.sma20.toFixed(2).padStart(12) +
        pctDiff.toFixed(2).padStart(11) + "%" +
        signal.padStart(15)
      );
    });

    console.log("-".repeat(80));
    console.log("");

    // Statistics
    const prices = Array.from(results.values()).map(d => d.price);
    const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
    const differences = Array.from(results.values()).map(d => 
      ((d.price - d.sma20) / d.sma20) * 100
    );
    const avgDiff = differences.reduce((a, b) => a + b, 0) / differences.length;
    const aboveCount = differences.filter(d => d > 0).length;
    const belowCount = differences.filter(d => d < 0).length;

    console.log("Statistics:");
    console.log(`  Average Price: ₹${avgPrice.toFixed(2)}`);
    console.log(`  Average Difference from SMA20: ${avgDiff.toFixed(2)}%`);
    console.log(`  Above SMA20: ${aboveCount} stocks`);
    console.log(`  Below SMA20: ${belowCount} stocks`);
    console.log("");

    // Failed stocks
    const failedSymbols = testSymbols.filter(s => !results.has(s));
    if (failedSymbols.length > 0) {
      console.log("⚠️  Failed to fetch:", failedSymbols.join(", "));
      console.log("");
    }

    console.log("=".repeat(60));
    console.log("✅ Test completed successfully!");
    console.log("=".repeat(60));

  } catch (error) {
    console.error("");
    console.error("=".repeat(60));
    console.error("❌ Test failed!");
    console.error("=".repeat(60));
    console.error("");
    console.error("Error:", error);
    process.exit(1);
  }
}

// Run the test
main().catch(err => {
  console.error("Fatal error:", err);
  process.exit(1);
});

