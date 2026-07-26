import { BadgeExplanation } from "../contracts/BadgeExplanation";
import { BadgeExplanationService } from "./BadgeExplanationService";

export class DefaultBadgeExplanationService
  implements BadgeExplanationService {

  async explain(
    retailerId: string,
    productId: string,
  ): Promise<BadgeExplanation | null> {

    void retailerId;
    void productId;

    return null;

  }

}