import { SmartBadgeDraft } from "../contracts/smartBadgeDraft";
import { BadgeEvidence } from "../contracts/badgeEvidence";

export interface BadgeWorkshop {
  createDraft(draft: SmartBadgeDraft): Promise<void>;

  createNextVersion(id: string): Promise<SmartBadgeDraft>;

  review(id: string): Promise<SmartBadgeDraft>;

  approve(id: string): Promise<void>;

  publish(id: string): Promise<void>;


listEvidence(
  badgeId: string,
): Promise<BadgeEvidence[]>;

}