import { MonitoringScheduler } from "../scheduler/monitoringScheduler";
import { MonitoringSchedulerImpl } from "../scheduler/monitoringSchedulerImpl";
import { MonitoringOrchestratorImpl } from "../orchestration/monitoringOrchestratorImpl";
import { MonitoringServiceImpl } from "../service/monitoringServiceImpl";
import { SupabaseMonitoringRepository } from "../repository/supabaseMonitoringRepository";
import { SnapshotComparisonServiceImpl } from "../comparison/snapshotComparisonServiceImpl";
import { PriceHistoryServiceImpl } from "@/services/deal-intelligence/history/priceHistoryServiceImpl";
import { SupabasePriceHistoryRepository } from "@/services/deal-intelligence/repository/supabasePriceHistoryRepository";
import { DealIntelligenceOrchestratorImpl } from "@/services/deal-intelligence/orchestration/dealIntelligenceOrchestratorImpl";
import { HistoricalPriceAnalyzerImpl } from "@/services/deal-intelligence/analysis/historicalPriceAnalyzerImpl";
import { DealScoreCalculatorImpl } from "@/services/deal-intelligence/scoring/dealScoreCalculatorImpl";
import { SupabaseRetailerReliabilityRepository } from "../reliability/SupabaseRetailerReliabilityRepository";

export function createMonitoringScheduler(): MonitoringScheduler {

  const monitoringRepository =
    new SupabaseMonitoringRepository();

  const retailerReliabilityRepository =
  new SupabaseRetailerReliabilityRepository();

  const snapshotComparisonService =
    new SnapshotComparisonServiceImpl();

  const priceHistoryRepository =
    new SupabasePriceHistoryRepository();

  const priceHistoryService =
    new PriceHistoryServiceImpl(
      priceHistoryRepository,
    );

  const historicalPriceAnalyzer =
    new HistoricalPriceAnalyzerImpl();

  const dealScoreCalculator =
    new DealScoreCalculatorImpl();

  const dealIntelligenceOrchestrator =
    new DealIntelligenceOrchestratorImpl(
      priceHistoryService,
      historicalPriceAnalyzer,
      dealScoreCalculator,
    );

  const monitoringService =
    new MonitoringServiceImpl(
      monitoringRepository,
      snapshotComparisonService,
      priceHistoryService,
      dealIntelligenceOrchestrator,
      retailerReliabilityRepository,
    );

  const monitoringOrchestrator =
    new MonitoringOrchestratorImpl(
      monitoringService,
    );

  return new MonitoringSchedulerImpl(
    monitoringRepository,
    monitoringOrchestrator,
  );
}
