import { BadgeConfidence } from "./badgeConfidence";
import { BadgeGuidance } from "./badgeGuidance";

export interface BadgeRule {
  id: string;

  name: string;

  guidance: BadgeGuidance;

  confidence: BadgeConfidence;
}