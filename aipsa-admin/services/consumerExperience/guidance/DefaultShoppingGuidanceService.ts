import { ShoppingGuidance } from "../contracts/ShoppingGuidance";
import { ShoppingGuidanceService } from "./ShoppingGuidanceService";

export class DefaultShoppingGuidanceService
  implements ShoppingGuidanceService {

  async getGuidance(
    retailerId: string,
    productId: string,
  ): Promise<ShoppingGuidance | null> {

    void retailerId;
    void productId;

    return null;

  }

}