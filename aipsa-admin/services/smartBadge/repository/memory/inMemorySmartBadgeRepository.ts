import { BadgeCompiler } from "../../compiler/badgeCompiler";
import { BadgePublicationHistory } from "../../contracts/badgePublicationHistory";
import { BadgeEvidence } from "../../contracts/badgeEvidence";
import { PublishedBadge } from "../../contracts/publishedBadge";
import { SmartBadgeDraft } from "../../contracts/smartBadgeDraft";
import { SmartBadgeRepository } from "../smartBadgeRepository";

export class InMemorySmartBadgeRepository
  implements SmartBadgeRepository
{
  private drafts = new Map<string, SmartBadgeDraft>();

  private published = new Map<string, PublishedBadge>();

  private publicationHistory = new Map<
    string,
    BadgePublicationHistory[]
  >();

  private evidence = new Map<
  string,
  BadgeEvidence[]
>();

  private readonly compiler = new BadgeCompiler();

  async saveDraft(draft: SmartBadgeDraft): Promise<void> {
    this.drafts.set(draft.badge.id, draft);
  }

  async loadDraft(id: string): Promise<SmartBadgeDraft | undefined> {
    return this.drafts.get(id);
  }

  async publish(id: string): Promise<void> {
    const draft = this.drafts.get(id);

    if (!draft) {
      throw new Error(`Draft badge '${id}' not found.`);
    }

    const key = this.buildKey(
      draft.badge.retailerId,
      draft.badge.category,
      draft.badge.season,
    );

    const published = this.compiler.compile(draft.badge);

    this.published.set(key, published);
  }

  async getPublished(
    retailerId: string,
    category: string,
    season: string,
  ): Promise<PublishedBadge | undefined> {
    return this.published.get(
      this.buildKey(retailerId, category, season),
    );
  }

  async listPublished(): Promise<PublishedBadge[]> {
    return [...this.published.values()];
  }

  async listDrafts(): Promise<SmartBadgeDraft[]> {
    return [...this.drafts.values()];
  }

  async savePublicationHistory(
    history: BadgePublicationHistory,
  ): Promise<void> {
    const histories =
      this.publicationHistory.get(history.badgeId) ?? [];

    histories.push(history);

    this.publicationHistory.set(history.badgeId, histories);
  }

  async listPublicationHistory(
    badgeId: string,
  ): Promise<BadgePublicationHistory[]> {
    return this.publicationHistory.get(badgeId) ?? [];
  }

  async saveEvidence(
  evidence: BadgeEvidence,
): Promise<void> {

  const items =
    this.evidence.get(evidence.badgeId) ?? [];

  items.push(evidence);

  this.evidence.set(
    evidence.badgeId,
    items,
  );

}

async listEvidence(
  badgeId: string,
): Promise<BadgeEvidence[]> {
  return this.evidence.get(badgeId) ?? [];
}

async loadEvidence(
  evidenceId: string,
): Promise<BadgeEvidence | undefined> {

  for (const items of this.evidence.values()) {
    const evidence = items.find(
      item => item.id === evidenceId,
    );

    if (evidence) {
      return evidence;
    }
  }

  return undefined;
}

async saveEvidenceReview(
  evidence: BadgeEvidence,
): Promise<void> {

  const items = this.evidence.get(
    evidence.badgeId,
  );

  if (!items) {
    throw new Error(
      `Evidence for badge '${evidence.badgeId}' not found.`,
    );
  }

  const index = items.findIndex(
    item => item.id === evidence.id,
  );

  if (index === -1) {
    throw new Error(
      `Evidence '${evidence.id}' not found.`,
    );
  }

  items[index] = evidence;
}

  private buildKey(
    retailerId: string,
    category: string,
    season: string,
  ): string {
    return `${retailerId}:${category}:${season}`;
  }
}