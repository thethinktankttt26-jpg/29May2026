import { DealAnalysisRequest } from "../contracts/dealAnalysisRequest";
import { DealAnalysisResult } from "../contracts/dealAnalysisResult";
import { PriceHistoryService } from "../history/priceHistoryService";
import { HistoricalPriceAnalyzer } from "../analysis/historicalPriceAnalyzer";
import { DealScoreCalculator } from "../scoring/dealScoreCalculator";
import { DealIntelligenceOrchestrator } from "./dealIntelligenceOrchestrator";

export class DealIntelligenceOrchestratorImpl
  implements DealIntelligenceOrchestrator {

  constructor(
    private readonly historyService: PriceHistoryService,
    private readonly analyzer: HistoricalPriceAnalyzer,
    private readonly scoreCalculator: DealScoreCalculator,
  ) {}

  async analyze(
    request: DealAnalysisRequest,
  ): Promise<DealAnalysisResult> {

    const history =
      await this.historyService.getHistory(
        request.productId,
      );

    const analysis =
      this.analyzer.analyze(history);

    const score =
      this.scoreCalculator.calculate(
        analysis,
      );

    return {

      intelligence: {

        analysis,

        score,

        generatedAt: new Date(),

      },

    };

  }

}