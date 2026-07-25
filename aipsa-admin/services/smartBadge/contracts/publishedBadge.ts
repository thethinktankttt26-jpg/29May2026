import { PublishedBadgeRule } from "./publishedBadgeRule";

export interface PublishedBadge {
  id: string;

  retailerId: string;

  category: string;

  season: string;

  version: number;

  rules: PublishedBadgeRule[];
}