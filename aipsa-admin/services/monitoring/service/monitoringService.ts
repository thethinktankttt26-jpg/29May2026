import { MonitoringResult } from "../contracts/monitoringResult";
import { MonitoringRequest } from "../contracts/monitoringRequest";

export interface MonitoringService {

  evaluate(
    request: MonitoringRequest,
  ): Promise<MonitoringResult>;

}