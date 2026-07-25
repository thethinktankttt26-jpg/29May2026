import { HistoricalAnalysis } from "../domain/historicalAnalysis";
import { DealScore } from "../domain/dealScore";

export interface DealScoreCalculator {

  calculate(
    analysis: HistoricalAnalysis,
  ): DealScore;

}