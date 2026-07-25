import { HistoricalAnalysis } from "../domain/historicalAnalysis";
import { DealScore } from "../domain/dealScore";
import { DealScoreCalculator } from "./dealScoreCalculator";

export class DealScoreCalculatorImpl
  implements DealScoreCalculator {

  calculate(
    analysis: HistoricalAnalysis,
  ): DealScore {

    let score = 50;
    let explanation = "Price is stable.";
    let confidence = 0.60;

    if (analysis.currentPrice <= analysis.lowestPrice) {

      score = 100;
      explanation = "Current price is the lowest recorded price.";
      confidence = 1.0;

    } else if (analysis.currentPrice < analysis.averagePrice) {

      score = 80;
      explanation = "Current price is below the historical average.";
      confidence = 0.90;

    } else if (analysis.currentPrice > analysis.highestPrice) {

      score = 10;
      explanation = "Current price exceeds the historical maximum.";
      confidence = 1.0;

    } else if (analysis.currentPrice > analysis.averagePrice) {

      score = 30;
      explanation = "Current price is above the historical average.";
      confidence = 0.80;

    }

    return {

      score,

      confidence,

      explanation,

    };

  }

}