import { BadgeExplanation } from "../contracts/BadgeExplanation";

export interface BadgeExplanationService {

  explain(
    retailerId: string,
    productId: string,
  ): Promise<BadgeExplanation | null>;

}