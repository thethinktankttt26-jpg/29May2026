import { RuntimeExtractionResult } from "../../extraction/execution/RuntimeExtractionResult";

export interface ProductWatchlistRequest {
  userId: string;

  retailerId: string;

  extractionResult: RuntimeExtractionResult;

  selectedSize?: string;

  selectedColour?: string;

  targetPrice?: string;
}