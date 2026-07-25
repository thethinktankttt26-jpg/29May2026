import { BadgePublicationHistory } from "../contracts/badgePublicationHistory";
import { BadgeEvidence } from "../contracts/badgeEvidence";
import { SmartBadgeDraft } from "../contracts/smartBadgeDraft";
import { SmartBadgeStatus } from "../contracts/smartBadgeStatus";
import { SmartBadgeRepository } from "../repository/smartBadgeRepository";
import { BadgeWorkshop } from "./badgeWorkshop";

export class DefaultBadgeWorkshop implements BadgeWorkshop {
  constructor(
    private readonly repository: SmartBadgeRepository,
  ) {}

  async createDraft(draft: SmartBadgeDraft): Promise<void> {
    await this.repository.saveDraft(draft);
  }

  async createNextVersion(id: string): Promise<SmartBadgeDraft> {
    const current = await this.repository.loadDraft(id);

    if (!current) {
      throw new Error(`Draft badge '${id}' not found.`);
    }

    const next: SmartBadgeDraft = {
      ...current,
      badge: {
        ...current.badge,
        status: SmartBadgeStatus.Draft,
        version: {
          ...current.badge.version,
          version: current.badge.version.version + 1,
        },
      },
    };

    await this.repository.saveDraft(next);

    return next;
  }

  async review(id: string): Promise<SmartBadgeDraft> {
    const draft = await this.repository.loadDraft(id);

    if (!draft) {
      throw new Error(`Draft badge '${id}' not found.`);
    }

    return draft;
  }

  async approve(id: string): Promise<void> {
    const draft = await this.repository.loadDraft(id);

    if (!draft) {
      throw new Error(`Draft badge '${id}' not found.`);
    }

    draft.badge.status = SmartBadgeStatus.Approved;

    await this.repository.saveDraft(draft);
  }

  async publish(id: string): Promise<void> {
    const draft = await this.repository.loadDraft(id);

    if (!draft) {
      throw new Error(`Draft badge '${id}' not found.`);
    }

    if (draft.badge.status !== SmartBadgeStatus.Approved) {
      throw new Error(
        "Only approved badge drafts can be published.",
      );
    }

    draft.badge.status = SmartBadgeStatus.Published;

    await this.repository.saveDraft(draft);

    await this.repository.publish(id);

    const history: BadgePublicationHistory = {
      badgeId: draft.badge.id,
      version: draft.badge.version.version,
      publishedAt: new Date(),
      publishedBy: "SYSTEM",
    };

    await this.repository.savePublicationHistory(history);
  }

  async listEvidence(
  badgeId: string,
): Promise<BadgeEvidence[]> {

  return this.repository.listEvidence(
    badgeId,
  );

}
}