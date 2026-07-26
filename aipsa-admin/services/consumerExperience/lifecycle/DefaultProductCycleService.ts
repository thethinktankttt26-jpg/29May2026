import { ProductCycle } from "../contracts/ProductCycle";
import { ProductCycleService } from "./ProductCycleService";

export class DefaultProductCycleService
  implements ProductCycleService {

  async getCycle(
    retailerId: string,
    productId: string,
  ): Promise<ProductCycle> {

    void retailerId;
    void productId;

    return {

      firstSeen: null,

      lastSeen: null,

      active: false,

    };

  }

}