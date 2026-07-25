import { MonitoringRequest } from "../contracts/monitoringRequest";
import { MonitoringOrchestrator } from "./monitoringOrchestrator";
import { MonitoringService } from "../service/monitoringService";

export class MonitoringOrchestratorImpl
  implements MonitoringOrchestrator {

  constructor(
    private readonly monitoringService: MonitoringService,
  ) {}

  async execute(
    request: MonitoringRequest,
  ): Promise<void> {

    /**
     * Phase 10
     *
     * Forward monitoring request to the
     * monitoring service.
     */

    await this.monitoringService.evaluate(request);

  }

}