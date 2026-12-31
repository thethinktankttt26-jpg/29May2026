import { ProductIdentityService } from "../../productIdentity/service/ProductIdentityService";
import { WatchlistIntelligenceService } from "../service/WatchlistIntelligenceService";

import { ProductWatchlistRequest } from "./ProductWatchlistRequest";
import { ProductWatchlistResult } from "./ProductWatchlistResult";

export class ProductWatchlistOrchestrator {
  constructor(
    private readonly identityService: ProductIdentityService,
    private readonly watchlistService: WatchlistIntelligenceService
  ) {}

  async process(
    request: ProductWatchlistRequest
  ): Promise<ProductWatchlistResult> {
    const product = request.extractionResult.product;

    const identity = await this.identityService.resolve({
  retailerId: request.retailerId,
  productName: product.productName ?? "",
  brand: product.brand ?? "",
  category: request.extractionResult.category,
  productUrl: request.extractionResult.productUrl,
});

    const decision = await this.watchlistService.resolve(
      request.userId,
      identity.id,
      request.selectedSize,
      request.selectedColour,
      request.targetPrice
    );

    return {
      identity,
      decision,
    };
  }
}