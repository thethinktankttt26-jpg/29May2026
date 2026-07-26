import {
  ProductTimeline,
} from "./ProductTimeline";

import {
  BadgeExplanation,
} from "./BadgeExplanation";

import {
  RetailerInsight,
} from "./RetailerInsight";

import {
  ProductCycle,
} from "./ProductCycle";

import {
  ShoppingGuidance,
} from "./ShoppingGuidance";

export interface ConsumerExperience {

  retailerId: string;

  productId: string;

  timeline: ProductTimeline;

  badgeExplanation: BadgeExplanation | null;

  retailerInsight: RetailerInsight | null;

  productCycle: ProductCycle;

  shoppingGuidance: ShoppingGuidance | null;

}