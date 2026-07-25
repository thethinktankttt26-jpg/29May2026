export interface ProductSnapshot {
  price: number | null;
  currency: string | null;
  inStock: boolean;
  availableSizes: string[];
  unavailable: boolean;
  extractedAt: Date;
}