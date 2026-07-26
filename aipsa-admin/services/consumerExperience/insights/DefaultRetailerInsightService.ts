import { RetailerInsight } from "../contracts/RetailerInsight";
import { RetailerInsightService } from "./RetailerInsightService";

export class DefaultRetailerInsightService
  implements RetailerInsightService {

  async getInsight(
    retailerId: string,
  ): Promise<RetailerInsight | null> {

    return {

      retailerId,

      retailerName: "",

      summary: "",

    };

  }

}