import { ProductTimeline } from "../contracts/ProductTimeline";
import { TimelineService } from "./TimelineService";

export class DefaultTimelineService
  implements TimelineService {

  async getTimeline(
    retailerId: string,
    productId: string,
  ): Promise<ProductTimeline> {

    void retailerId;
    void productId;

    return {

      firstSeen: null,

      lastSeen: null,

      history: [],

    };

  }

}