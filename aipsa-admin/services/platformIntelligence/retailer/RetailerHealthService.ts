import {
  RetailerHealth,
} from "../contracts/RetailerHealth";

export interface RetailerHealthService {

  getRetailerHealth(
    retailerId: string,
  ): Promise<RetailerHealth>;

}