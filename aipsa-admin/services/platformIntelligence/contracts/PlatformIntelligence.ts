import { RetailerHealth } from "./RetailerHealth";
import { BadgeHealth } from "./BadgeHealth";
import { PlatformAnalytics } from "./PlatformAnalytics";

export interface PlatformIntelligence {

  retailerHealth: RetailerHealth;

  badgeHealth: BadgeHealth;

  platformAnalytics: PlatformAnalytics;

}