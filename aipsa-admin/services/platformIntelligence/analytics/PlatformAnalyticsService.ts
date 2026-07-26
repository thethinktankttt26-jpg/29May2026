import {
  PlatformAnalytics,
} from "../contracts/PlatformAnalytics";

export interface PlatformAnalyticsService {

  getPlatformAnalytics():
    Promise<PlatformAnalytics>;

}