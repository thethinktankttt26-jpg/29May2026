export interface MonitoringFailure {
  productId: string;
  watchlistId: string;
  error: string;
}

export interface MonitoringRunResult {
  total: number;
  succeeded: number;
  failed: number;
  failures: MonitoringFailure[];
}

export interface MonitoringScheduler {
  run(
  limit?: number,
  suppressAlerts?: boolean,
): Promise<MonitoringRunResult>;
}
