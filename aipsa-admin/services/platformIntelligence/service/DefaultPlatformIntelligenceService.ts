import {
  PlatformIntelligence,
} from "../contracts/PlatformIntelligence";

import {
  PlatformIntelligenceService,
} from "./PlatformIntelligenceService";

import {
  RetailerHealthService,
} from "../retailer/RetailerHealthService";

import {
  DefaultRetailerHealthService,
} from "../retailer/DefaultRetailerHealthService";

import {
  BadgeHealthService,
} from "../badge/BadgeHealthService";

import {
  DefaultBadgeHealthService,
} from "../badge/DefaultBadgeHealthService";

import {
  PlatformAnalyticsService,
} from "../analytics/PlatformAnalyticsService";

import {
  DefaultPlatformAnalyticsService,
} from "../analytics/DefaultPlatformAnalyticsService";

export class DefaultPlatformIntelligenceService
  implements PlatformIntelligenceService {

  constructor(

    private readonly retailerHealth:
      RetailerHealthService =
        new DefaultRetailerHealthService(),

    private readonly badgeHealth:
      BadgeHealthService =
        new DefaultBadgeHealthService(),

    private readonly platformAnalytics:
      PlatformAnalyticsService =
        new DefaultPlatformAnalyticsService(),

  ) {}

  async getPlatformIntelligence():
    Promise<PlatformIntelligence> {

    return {

      retailerHealth:
        await this.retailerHealth.getRetailerHealth(""),

      badgeHealth:
        await this.badgeHealth.getBadgeHealth(""),

      platformAnalytics:
        await this.platformAnalytics.getPlatformAnalytics(),

    };

  }

}