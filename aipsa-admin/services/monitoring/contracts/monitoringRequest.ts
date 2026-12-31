export interface MonitoringRequest {
  productId: string;
  productUrl: string;
  retailerId: string;
  category: string;
  watchlistId: string;
  userId: string;
  selectedSize: string | null;
  targetPrice: string | null;
  suppressAlerts?: boolean;
}