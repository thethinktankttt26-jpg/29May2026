import { MonitoringRequest } from "../contracts/monitoringRequest";
import { ProductSnapshot } from "../contracts/productSnapshot";

export interface MonitoringRepository {

  loadProductsForMonitoring(): Promise<MonitoringRequest[]>;

  loadLatestSnapshot(
    productId: string
  ): Promise<ProductSnapshot | null>;

  saveSnapshot(
    productId: string,
    snapshot: ProductSnapshot
  ): Promise<void>;
}