import { RetailerInsight } from "../contracts/RetailerInsight";

export interface RetailerInsightService {

  getInsight(
    retailerId: string,
  ): Promise<RetailerInsight | null>;

}