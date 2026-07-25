import { BadgeKnowledgeSource } from "../contracts/badgeKnowledgeSource";
import { BadgePublicationHistory } from "../contracts/badgePublicationHistory";
import { BadgeEvidence } from "../contracts/badgeEvidence";
import { PublishedBadge } from "../contracts/publishedBadge";
import { SmartBadgeDraft } from "../contracts/smartBadgeDraft";


export interface SmartBadgeRepository {
  saveDraft(draft: SmartBadgeDraft): Promise<void>;

  loadDraft(id: string): Promise<SmartBadgeDraft | undefined>;

  publish(id: string): Promise<void>;

  getPublished(
    retailerId: string,
    category: string,
    season: string,
  ): Promise<PublishedBadge | undefined>;

  listPublished(): Promise<PublishedBadge[]>;

  listDrafts(): Promise<SmartBadgeDraft[]>;

  savePublicationHistory(
    history: BadgePublicationHistory,
  ): Promise<void>;

  listPublicationHistory(
    badgeId: string,
  ): Promise<BadgePublicationHistory[]>;

saveEvidence(
  evidence: BadgeEvidence,
): Promise<void>;

listEvidence(
  badgeId: string,
): Promise<BadgeEvidence[]>;

loadEvidence(
  evidenceId: string,
): Promise<BadgeEvidence | undefined>;

saveEvidenceReview(
  evidence: BadgeEvidence,
): Promise<void>;

}