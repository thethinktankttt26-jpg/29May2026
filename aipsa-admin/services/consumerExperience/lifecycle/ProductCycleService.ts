import { ProductCycle } from "../contracts/ProductCycle";

export interface ProductCycleService {

  getCycle(
    retailerId: string,
    productId: string,
  ): Promise<ProductCycle>;

}