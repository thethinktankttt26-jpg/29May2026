import {
  ProductTimeline,
} from "../contracts/ProductTimeline";

export interface TimelineService {

  getTimeline(

    retailerId: string,

    productId: string,

  ): Promise<ProductTimeline>;

}