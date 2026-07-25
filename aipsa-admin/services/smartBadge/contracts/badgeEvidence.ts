import { BadgeEvidenceStatus } from "./badgeEvidenceStatus";
import { BadgeEvidenceType } from "./badgeEvidenceType";

export interface BadgeEvidence {
  id: string;

  retailerId: string;

  category: string;

  badgeId: string;

  type: BadgeEvidenceType;

  description: string;

  observedAt: Date;

  status: BadgeEvidenceStatus;
}