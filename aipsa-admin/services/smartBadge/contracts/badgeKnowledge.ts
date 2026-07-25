import { BadgeRule } from "./badgeRule";
import { BadgeSeason } from "./badgeSeason";

export interface BadgeKnowledge {
  retailerId: string;

  retailerName: string;

  category: string;

  season: BadgeSeason;

  rules: BadgeRule[];
}