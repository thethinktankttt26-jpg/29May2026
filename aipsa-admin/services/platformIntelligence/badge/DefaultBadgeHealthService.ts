import {
  BadgeHealth,
} from "../contracts/BadgeHealth";

import {
  BadgeHealthService,
} from "./BadgeHealthService";

export class DefaultBadgeHealthService
  implements BadgeHealthService {

  async getBadgeHealth(
    retailerId: string,
  ): Promise<BadgeHealth> {

    return {

      retailerId,

      badgeQuality: 0,

      confidence: 0,

      refinementSuggestions: 0,

      approvalHistory: 0,

      publicationHistory: 0,

    };

  }

}