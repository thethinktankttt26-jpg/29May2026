import { PublishedBadge } from "../contracts/publishedBadge";
import { SmartBadge } from "../contracts/smartBadge";

export class BadgeCompiler {
  compile(badge: SmartBadge): PublishedBadge {
    return {
      id: badge.id,
      retailerId: badge.retailerId,
      category: badge.category,
      season: badge.season,
      version: badge.version.version,
      rules: [],
    };
  }
}