import { MonitoringRequest } from "../contracts/monitoringRequest";

export interface MonitoringOrchestrator {

  execute(
    request: MonitoringRequest,
  ): Promise<void>;

}