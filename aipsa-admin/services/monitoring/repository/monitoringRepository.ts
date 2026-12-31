import { MonitoringRequest } from "../contracts/monitoringRequest";
import { ProductSnapshot } from "../contracts/productSnapshot";
import { WatchAlert } from "../contracts/watchAlert";

export interface FastLineState {
  signalType: "ETAG" | "LAST_MODIFIED";
  signal: string;
  microChangeHash: string | null;
  checkedAt: Date;
}

export interface MonitoringRepository {

  loadProductsForMonitoring(limit?: number): Promise<MonitoringRequest[]>;

  loadLatestSnapshot(
    productId: string
  ): Promise<ProductSnapshot | null>;

  saveSnapshot(
    productId: string,
    snapshot: ProductSnapshot
  ): Promise<void>;

  loadFastLineState(
    productId: string
  ): Promise<FastLineState | null>;

  saveFastLineState(
    productId: string,
    state: FastLineState
  ): Promise<void>;

  transitionDealCondition(
    watchId: string,
    dealActive: boolean
  ): Promise<boolean>;

  transitionOutOfStockCondition(
    watchId: string,
    outOfStockActive: boolean
  ): Promise<boolean>;

  saveAlert(
    alert: Omit<WatchAlert, "id" | "createdAt" | "readAt">
  ): Promise<void>;
}