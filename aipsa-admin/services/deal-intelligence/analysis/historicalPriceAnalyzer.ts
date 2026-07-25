import { HistoricalAnalysis } from "../domain/historicalAnalysis";
import { PriceHistoryEntry } from "../domain/priceHistoryEntry";

export interface HistoricalPriceAnalyzer {

  analyze(
    history: PriceHistoryEntry[],
  ): HistoricalAnalysis;

}