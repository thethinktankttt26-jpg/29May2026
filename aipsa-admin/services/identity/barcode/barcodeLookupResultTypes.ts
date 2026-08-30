export type BarcodeLookupStatus =
  | "RESOLVED"
  | "RETAILER_NOT_SUPPORTED"
  | "PRODUCT_NOT_FOUND";

export interface BarcodeLookupResult {
  barcode: string;

  status: BarcodeLookupStatus;

  retailerId: string | null;

  retailerName: string | null;

  category: string | null;

  product: string | null;

  productUrl: string | null;

  createdAt: Date;

  updatedAt: Date;
}