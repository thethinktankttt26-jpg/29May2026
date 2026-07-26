import { ConsumerExperience } from "../contracts/ConsumerExperience";
import { TimelineService } from "../timeline/TimelineService";
import { DefaultTimelineService } from "../timeline/DefaultTimelineService";
import { BadgeExplanationService } from "../explanations/BadgeExplanationService";
import { DefaultBadgeExplanationService } from "../explanations/DefaultBadgeExplanationService";
import { RetailerInsightService } from "../insights/RetailerInsightService";
import { DefaultRetailerInsightService } from "../insights/DefaultRetailerInsightService";
import { ConsumerExperienceService } from "./ConsumerExperienceService";
import { ProductCycleService } from "../lifecycle/ProductCycleService";
import { DefaultProductCycleService } from "../lifecycle/DefaultProductCycleService";
import { ShoppingGuidanceService } from "../guidance/ShoppingGuidanceService";
import { DefaultShoppingGuidanceService } from "../guidance/DefaultShoppingGuidanceService";

export class DefaultConsumerExperienceService
  implements ConsumerExperienceService {

  constructor(

    private readonly timeline: TimelineService =
      new DefaultTimelineService(),

    private readonly badgeExplanation: BadgeExplanationService =
      new DefaultBadgeExplanationService(),

    private readonly retailerInsight: RetailerInsightService =
      new DefaultRetailerInsightService(),

    private readonly productCycle: ProductCycleService =
  new DefaultProductCycleService(),

  private readonly shoppingGuidance: ShoppingGuidanceService =
  new DefaultShoppingGuidanceService(),

  ) {}

  async getExperience(
    retailerId: string,
    productId: string,
  ): Promise<ConsumerExperience> {

    const timeline =
      await this.timeline.getTimeline(
        retailerId,
        productId,
      );

    const badgeExplanation =
      await this.badgeExplanation.explain(
        retailerId,
        productId,
      );

    const retailerInsight =
      await this.retailerInsight.getInsight(
        retailerId,
      );

    const productCycle =
  await this.productCycle.getCycle(
    retailerId,
    productId,
  );

  const shoppingGuidance =
  await this.shoppingGuidance.getGuidance(
    retailerId,
    productId,
  );

    return {

      retailerId,

      productId,

      timeline,

      badgeExplanation,

      retailerInsight,

      productCycle,

      shoppingGuidance,

    };

  }

}