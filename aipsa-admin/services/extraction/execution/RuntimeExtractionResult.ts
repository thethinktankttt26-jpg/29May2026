import { RuntimeProduct } from "@/services/extraction/runtime/runtimeTypes";

export interface RuntimeExtractionResult {

  retailerId: string;

  productUrl: string;

  category: string;
  
  extractedAt: Date;

  product: RuntimeProduct;

}