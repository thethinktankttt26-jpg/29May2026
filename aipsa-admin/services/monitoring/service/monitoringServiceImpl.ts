
import { MonitoringRequest } from "../contracts/monitoringRequest";
import { MonitoringResult } from "../contracts/monitoringResult";
import { MonitoringStatus } from "../contracts/monitoringStatus";
import { MonitoringRepository } from "../repository/monitoringRepository";
import { MonitoringService } from "./monitoringService";
import { SnapshotComparisonService } from "../comparison/snapshotComparisonService";

import { RuntimeExtractionOrchestrator } from "@/services/extraction/execution/RuntimeExtractionOrchestrator";
import { RetailerResolver } from "@/services/extraction/execution/RetailerResolver";
import { ProductSnapshotMapper } from "../mapping/productSnapshotMapper";

import { PriceHistoryService } from "@/services/deal-intelligence/history/priceHistoryService";
import { DealIntelligenceOrchestrator } from "@/services/deal-intelligence/orchestration/dealIntelligenceOrchestrator";
import { MicroChangeHashService } from "../microChange/microChangeHashService";
import { extractMicroChange } from "../microChange/microChangeExtractor";
import { checkFastLine } from "../fastline/fastLineChecker";
import { acquireProductPage } from "@/services/extraction/acquisition/acquireProductPage";
import { ProductSnapshotSafetyValidator } from "../validation/productSnapshotSafetyValidator";
import { WatchEligibilityEngine } from "../eligibility/WatchEligibilityEngine";
import { PushNotificationService } from "../../push/pushNotificationService";
import { RetailerReliabilityRepository } from "../reliability/RetailerReliabilityRepository";
import {
  RETAILER_FAILURE_THRESHOLD,
  RETAILER_RETRY_COUNT,
  waitForRetailerRetry,
} from "../reliability/RetailerMonitoringRetryPolicy";

export class MonitoringServiceImpl
  implements MonitoringService {

  private readonly extractionOrchestrator =
    new RuntimeExtractionOrchestrator();

  private readonly retailerResolver =
    new RetailerResolver();

  private readonly snapshotMapper =
    new ProductSnapshotMapper();

  private readonly microChangeHashService =
    new MicroChangeHashService();

  private readonly snapshotSafetyValidator =
    new ProductSnapshotSafetyValidator();

  private readonly watchEligibilityEngine =
    new WatchEligibilityEngine();

  private readonly pushNotificationService =
    new PushNotificationService();

  constructor(
    private readonly repository: MonitoringRepository,
    private readonly comparisonService: SnapshotComparisonService,
    private readonly priceHistoryService: PriceHistoryService,
    private readonly dealIntelligenceOrchestrator: DealIntelligenceOrchestrator,
    private readonly retailerReliabilityRepository: RetailerReliabilityRepository,
  ) {}

  async evaluate(
    request: MonitoringRequest,
  ): Promise<MonitoringResult> {

    const previousSnapshot =
      await this.repository.loadLatestSnapshot(
        request.productId,
      );

    const previousFastLineState =
      await this.repository.loadFastLineState(
        request.productId,
      );

    const fastLine =
      await checkFastLine(
        request.productUrl,
        previousFastLineState?.signalType ?? null,
        previousFastLineState?.signal ?? null,
      );

    let microChangeHash: string | null = null;

   const microAcquisition =
  await acquireProductPage(
    request.productUrl,
    {
  monitoringResourceBlocking: true,
  forceFresh: true,
  allowBrowserFallback: false,
  monitoringSelectiveEscalation: true,
}
  );

    if (
      microAcquisition.status === "SUCCESS" &&
      microAcquisition.html
    ) {
      const microChange =
        extractMicroChange(
          microAcquisition.html,
          request.selectedSize,
        );

      if (
        microChange.matched &&
        microChange.requestedSizeStock !== null
      ) {
        microChangeHash =
          this.microChangeHashService.generate({
            price: microChange.price,
            requestedSize: microChange.requestedSize,
            requestedSizeStock:
              microChange.requestedSizeStock,
          });

        const hasPreviousMicroChangeHash =
          previousFastLineState?.microChangeHash !== null &&
          previousFastLineState?.microChangeHash !== undefined;

        if (
          previousSnapshot &&
          hasPreviousMicroChangeHash &&
          previousFastLineState.microChangeHash ===
            microChangeHash
        ) {
          if (
            fastLine.signalType &&
            fastLine.signal
          ) {
            await this.repository.saveFastLineState(
              request.productId,
              {
                signalType: fastLine.signalType,
                signal: fastLine.signal,
                microChangeHash,
                checkedAt: new Date(),
              },
            );
          } else if (previousFastLineState) {
            await this.repository.saveFastLineState(
              request.productId,
              {
                signalType:
                  previousFastLineState.signalType,
                signal:
                  previousFastLineState.signal,
                microChangeHash,
                checkedAt: new Date(),
              },
            );
          }

          return {
            status: MonitoringStatus.Completed,
            previousSnapshot,
            currentSnapshot: previousSnapshot,
            detectedChanges: {
              priceChanged: false,
              stockChanged: false,
              sizesChanged: false,
              unavailableChanged: false,
            },
            dealIntelligence: null,
          };
        }
      }
    }

    // Resolve the actual retailer UUID from the product URL.
    // Do not use request.retailerId here because it may contain
    // a retailer name such as "Next".

    const retailerId =
      await this.retailerResolver.resolve({
        productUrl: request.productUrl,
        retailerId: request.retailerId,
        category: request.category,
      });

        if (
      microAcquisition.status !== "SUCCESS" ||
      !microAcquisition.html
    ) {
      const failureReason =
        microAcquisition.error ??
        "Product page acquisition failed.";

      await this.retailerReliabilityRepository.recordFailure(
        retailerId,
        failureReason,
      );

      throw new Error(failureReason);
    }

    const reliabilityState =
      await this.retailerReliabilityRepository.loadState(
        retailerId,
      );

    const executeExtraction =
  async () =>
    this.extractionOrchestrator.execute(
      {
        productUrl: request.productUrl,
        retailerId,
        category: request.category,
      },
      retailerId,
      microAcquisition,
    );

    let extraction;

    if (
      reliabilityState?.activeGroup === 2
    ) {
      let lastError: unknown = null;

      for (
        let attempt = 0;
        attempt < RETAILER_RETRY_COUNT;
        attempt++
      ) {
        try {
          extraction = await executeExtraction();
          break;
        } catch (error) {
          lastError = error;

          if (
            attempt <
            RETAILER_RETRY_COUNT - 1
          ) {
            await waitForRetailerRetry();
          }
        }
      }

      if (!extraction) {
  const failureReason =
    lastError instanceof Error
      ? lastError.message
      : "Retailer monitoring extraction failed.";

  await this.retailerReliabilityRepository.recordFailure(
    retailerId,
    failureReason,
  );

  throw new Error(failureReason);
}

    } else {
      try {
        extraction = await executeExtraction();

      } catch (error) {
        const failureReason =
          error instanceof Error
            ? error.message
            : "Retailer monitoring extraction failed.";

        const failureCount =
          await this.retailerReliabilityRepository.recordFailure(
            retailerId,
            failureReason,
          );

        if (
          failureCount <
          RETAILER_FAILURE_THRESHOLD
        ) {
          throw error;
        }

        let lastError: unknown = error;

        for (
          let attempt = 0;
          attempt < RETAILER_RETRY_COUNT;
          attempt++
        ) {
          try {
            extraction =
              await executeExtraction();

            break;
          } catch (retryError) {
            lastError = retryError;

            if (
              attempt <
              RETAILER_RETRY_COUNT - 1
            ) {
              await waitForRetailerRetry();
            }
          }
        }

        if (!extraction) {
          throw lastError instanceof Error
            ? lastError
            : error;
        }
      }
    }

    const currentSnapshot =
      this.snapshotMapper.map(
        extraction.product,
        extraction.extractedAt,
      );

    const safetyValidation =
      this.snapshotSafetyValidator.validate(
        extraction.product,
        currentSnapshot,
      );

    if (!safetyValidation.valid) {
      throw new Error(
        `Monitoring snapshot rejected: ${safetyValidation.errors.join(" ")}`,
      );
    }

    await this.retailerReliabilityRepository.recordSuccess(
      retailerId,
    );

    if (
      fastLine.signalType &&
      fastLine.signal
    ) {
      await this.repository.saveFastLineState(
        request.productId,
        {
          signalType: fastLine.signalType,
          signal: fastLine.signal,
          microChangeHash,
          checkedAt: new Date(),
        },
      );
    } else if (
      previousFastLineState &&
      microChangeHash
    ) {
      await this.repository.saveFastLineState(
        request.productId,
        {
          signalType:
            previousFastLineState.signalType,
          signal:
            previousFastLineState.signal,
          microChangeHash,
          checkedAt: new Date(),
        },
      );
    }

    const detectedChanges =
      this.comparisonService.compare(
        previousSnapshot,
        currentSnapshot,
      );

    const watchEligibility =
      this.watchEligibilityEngine.evaluate(
        currentSnapshot,
        request.targetPrice,
        request.selectedSize,
      );

    const dealAlertEligible =
      watchEligibility.alertType === "DEAL";

    const outOfStockAlertEligible =
      watchEligibility.alertType === "OUT_OF_STOCK";

    // Only transition alert conditions when the
    // database-required price and currency exist.
    const canPersistAlert =
      currentSnapshot.price !== null &&
      currentSnapshot.currency !== null;

 
let shouldCreateDealAlert = false;
let shouldCreateOutOfStockAlert = false;

// Only update alert conditions when stock status is known.
// Unknown stock must not create alerts or clear existing alert states.
const stockKnown =
  currentSnapshot.inStock ||
  currentSnapshot.unavailable;

if (
  !request.suppressAlerts &&
  canPersistAlert &&
  stockKnown
) {
  shouldCreateDealAlert =
    await this.repository.transitionDealCondition(
      request.watchlistId,
      dealAlertEligible,
    );

  shouldCreateOutOfStockAlert =
    await this.repository.transitionOutOfStockCondition(
      request.watchlistId,
      outOfStockAlertEligible,
    );
}

// Always save the snapshot, including baseline mode.
await this.repository.saveSnapshot(
  request.productId,
  currentSnapshot,
);

if (
  !request.suppressAlerts &&
  currentSnapshot.price !== null &&
  currentSnapshot.currency !== null &&
  (
    shouldCreateDealAlert ||
    shouldCreateOutOfStockAlert
  )
) {
  const alert = {
    userId: request.userId,
    watchId: request.watchlistId,
    productIdentityId: request.productId,
    alertType:
      shouldCreateOutOfStockAlert
        ? "OUT_OF_STOCK" as const
        : "DEAL" as const,
    oldPrice: previousSnapshot?.price ?? null,
    newPrice: currentSnapshot.price,
    targetPrice: request.targetPrice,
    currency: currentSnapshot.currency,
    selectedSize: request.selectedSize,
    productUrl: request.productUrl,
  };

  await this.repository.saveAlert(alert);

  await this.pushNotificationService.sendWatchAlert(alert);
}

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
