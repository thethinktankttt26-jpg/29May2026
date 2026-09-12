export interface WatchAlert {
  id: string;
  userId: string;
  watchId: string;
  productIdentityId: string;

  alertType: "DEAL" | "OUT_OF_STOCK";

  oldPrice: number | null;
  newPrice: number;
  targetPrice: string | null;
  currency: string;

  selectedSize: string | null;
  productUrl: string;

  createdAt: Date;
  readAt: Date | null;
}
