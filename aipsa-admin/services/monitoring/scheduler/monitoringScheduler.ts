export interface MonitoringScheduler {

  run(): Promise<void>;

}