import { ShoppingGuidance } from "../contracts/ShoppingGuidance";

export interface ShoppingGuidanceService {

  getGuidance(
    retailerId: string,
    productId: string,
  ): Promise<ShoppingGuidance | null>;

}