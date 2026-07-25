import { DealAnalysisRequest } from "../contracts/dealAnalysisRequest";
import { DealAnalysisResult } from "../contracts/dealAnalysisResult";

export interface DealIntelligenceOrchestrator {

  analyze(
    request: DealAnalysisRequest,
  ): Promise<DealAnalysisResult>;

}