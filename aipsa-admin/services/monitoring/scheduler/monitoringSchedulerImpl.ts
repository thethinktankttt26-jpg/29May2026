import { MonitoringRepository } from "../repository/monitoringRepository";
import { MonitoringScheduler } from "./monitoringScheduler";
import { MonitoringOrchestrator } from "../orchestration/monitoringOrchestrator";

export class MonitoringSchedulerImpl
  implements MonitoringScheduler {

  constructor(
    private readonly repository: MonitoringRepository,
    private readonly orchestrator: MonitoringOrchestrator,
  ) {}

  async run(): Promise<void> {

    const requests =
      await this.repository.loadProductsForMonitoring();

    for (const request of requests) {

      try {

        await this.orchestrator.execute(request);

      } catch (error) {

        /**
         * Phase 10
         *
         * Continue monitoring remaining products.
         *
         * Logging and retry policies will be added in
         * a later phase.
         */

        console.error(
          `Monitoring failed for product ${request.productId}`,
          error,
        );

      }

    }

  }

}