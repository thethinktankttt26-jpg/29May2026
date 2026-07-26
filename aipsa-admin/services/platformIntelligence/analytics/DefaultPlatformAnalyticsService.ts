import {
  PlatformAnalytics,
} from "../contracts/PlatformAnalytics";

import {
  PlatformAnalyticsService,
} from "./PlatformAnalyticsService";

export class DefaultPlatformAnalyticsService
  implements PlatformAnalyticsService {

  async getPlatformAnalytics():
    Promise<PlatformAnalytics> {

    return {

      activeRetailers: 0,

      monitoredProducts: 0,

      extractionVolume: 0,

      runtimePerformance: 0,

      monitoringCost: 0,

      notificationQuality: 0,

    };

  }

}