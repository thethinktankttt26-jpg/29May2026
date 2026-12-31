
import { MonitoringRepository } from "../repository/monitoringRepository";
import { MonitoringScheduler } from "./monitoringScheduler";
import { MonitoringOrchestrator } from "../orchestration/monitoringOrchestrator";

export class MonitoringSchedulerImpl
  implements MonitoringScheduler {

  constructor(
    private readonly repository: MonitoringRepository,
    private readonly orchestrator: MonitoringOrchestrator,
  ) {}

  async run(limit?: number, suppressAlerts = false) {

    const runStartedAt = Date.now();

    const requests =
      await this.repository.loadProductsForMonitoring(limit);

    const result = {
      total: requests.length,
      succeeded: 0,
      failed: 0,
      failures: [] as {
        productId: string;
        watchlistId: string;
        error: string;
      }[],
    };

    console.log(
      `[MONITORING TIMING] Run started: ${requests.length} products`
    );

    for (const request of requests) {

      const productStartedAt = Date.now();

      console.log(
        `[MONITORING TIMING] Product started: ${request.productId}`
      );

      try {
        if (
          !request.category ||
          !request.category.trim()
        ) {
          throw new Error("Product category is missing");
        }

        await this.orchestrator.execute({
          ...request,
          suppressAlerts,
        });

        result.succeeded++;

      } catch (error) {

        result.failed++;

        const message =
          error instanceof Error
            ? error.message
            : String(error);

        result.failures.push({
          productId: request.productId,
          watchlistId: request.watchlistId,
          error: message,
        });

        console.error(
          `Monitoring failed for product ${request.productId}:`,
          message,
        );

      } finally {

        const durationSeconds =
          ((Date.now() - productStartedAt) / 1000).toFixed(2);

        console.log(
          `[MONITORING TIMING] Product finished: ${request.productId} | Duration: ${durationSeconds}s`
        );

      }
    }

    const totalDurationSeconds =
      ((Date.now() - runStartedAt) / 1000).toFixed(2);

    console.log(
      `[MONITORING TIMING] Run completed | Total: ${totalDurationSeconds}s | Succeeded: ${result.succeeded} | Failed: ${result.failed}`
    );

    return result;
  }
}
