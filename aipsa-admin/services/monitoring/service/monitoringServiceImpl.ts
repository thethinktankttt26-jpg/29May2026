import { MonitoringRequest } from "../contracts/monitoringRequest";
import { MonitoringResult } from "../contracts/monitoringResult";
import { MonitoringStatus } from "../contracts/monitoringStatus";
import { MonitoringRepository } from "../repository/monitoringRepository";
import { MonitoringService } from "./monitoringService";
import { SnapshotComparisonService } from "../comparison/snapshotComparisonService";

import { RuntimeExtractionOrchestrator } from "@/services/extraction/execution/RuntimeExtractionOrchestrator";
import { ProductSnapshotMapper } from "../mapping/productSnapshotMapper";

import { PriceHistoryService } from "@/services/deal-intelligence/history/priceHistoryService";
import { DealIntelligenceOrchestrator } from "@/services/deal-intelligence/orchestration/dealIntelligenceOrchestrator";

export class MonitoringServiceImpl
  implements MonitoringService {

  private readonly extractionOrchestrator =
    new RuntimeExtractionOrchestrator();

  private readonly snapshotMapper =
    new ProductSnapshotMapper();

  constructor(
    private readonly repository: MonitoringRepository,
    private readonly comparisonService: SnapshotComparisonService,
    private readonly priceHistoryService: PriceHistoryService,
    private readonly dealIntelligenceOrchestrator: DealIntelligenceOrchestrator,
  ) {}

  async evaluate(
    request: MonitoringRequest,
  ): Promise<MonitoringResult> {

    const previousSnapshot =
      await this.repository.loadLatestSnapshot(
        request.productId,
      );

    const extraction =
  await this.extractionOrchestrator.execute({
    productUrl: request.productUrl,
    retailerId: request.retailerId,
    category: request.category,
  });

    const currentSnapshot =
      this.snapshotMapper.map(
        extraction.product,
        extraction.extractedAt,
      );

    const detectedChanges =
      this.comparisonService.compare(
        previousSnapshot,
        currentSnapshot,
      );

    await this.repository.saveSnapshot(
      request.productId,
      currentSnapshot,
    );

    if (
  currentSnapshot.price !== null &&
  currentSnapshot.currency !== null
) {

  await this.priceHistoryService.record({
    productId: request.productId,
    price: currentSnapshot.price,
    currency: currentSnapshot.currency,
    capturedAt: currentSnapshot.extractedAt,
  });

}

const dealIntelligence =
  await this.dealIntelligenceOrchestrator.analyze({
    productId: request.productId,
    currentPrice: currentSnapshot.price ?? 0,
    currency: currentSnapshot.currency ?? "",
  });

    return {
      status: MonitoringStatus.Completed,
      previousSnapshot,
      currentSnapshot,
      detectedChanges,
      dealIntelligence,
    };

  }

}