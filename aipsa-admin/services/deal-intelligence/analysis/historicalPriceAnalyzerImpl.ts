import { HistoricalAnalysis } from "../domain/historicalAnalysis";
import { PriceHistoryEntry } from "../domain/priceHistoryEntry";
import { HistoricalPriceAnalyzer } from "./historicalPriceAnalyzer";

export class HistoricalPriceAnalyzerImpl
  implements HistoricalPriceAnalyzer {

  analyze(
    history: PriceHistoryEntry[],
  ): HistoricalAnalysis {

    if (history.length === 0) {
      throw new Error(
        "Price history cannot be empty.",
      );
    }

    const prices =
      history.map((entry) => entry.price);

    const currentPrice =
      prices[prices.length - 1];

    const previousPrice =
      prices.length > 1
        ? prices[prices.length - 2]
        : null;

    const lowestPrice =
      Math.min(...prices);

    const highestPrice =
      Math.max(...prices);

    const averagePrice =
      prices.reduce(
        (sum, price) => sum + price,
        0,
      ) / prices.length;

    const percentageChange =
      previousPrice === null
        ? 0
        : ((currentPrice - previousPrice)
            / previousPrice) * 100;

    let trend = "STABLE";

    if (percentageChange > 0) {
      trend = "RISING";
    } else if (percentageChange < 0) {
      trend = "FALLING";
    }

    return {

      currentPrice,

      previousPrice,

      lowestPrice,

      highestPrice,

      averagePrice,

      percentageChange,

      trend,

    };

  }

}