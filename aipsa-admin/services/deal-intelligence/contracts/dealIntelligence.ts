import { HistoricalAnalysis } from "../domain/historicalAnalysis";
import { DealScore } from "../domain/dealScore";

export interface DealIntelligence {

  analysis: HistoricalAnalysis;

  score: DealScore;

  generatedAt: Date;

}