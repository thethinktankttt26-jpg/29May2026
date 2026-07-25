import { BadgeApproval } from "./badgeApproval";
import { BadgeKnowledge } from "./badgeKnowledge";
import { BadgePublication } from "./badgePublication";
import { SmartBadgeStatus } from "./smartBadgeStatus";
import { SmartBadgeVersion } from "./smartBadgeVersion";

export interface SmartBadge {

  id: string;

  retailerId: string;

  retailerName: string;

  category: string;

  season: string;

  knowledge: BadgeKnowledge;

  version: SmartBadgeVersion;

  approval?: BadgeApproval;

  publication?: BadgePublication;

  status: SmartBadgeStatus;
}