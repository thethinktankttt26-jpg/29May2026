export type KnowledgeStatus =
  | "ACTIVE"
  | "INACTIVE"
  | "NEEDS_REVIEW";

export interface RetailerCategoryKnowledge {

  id: string;

  retailerId: string;

  canonicalCategory: string;

  representativeUrl: string;

  discoveredCategory: string | null;

  status: KnowledgeStatus;

  confidence: number | null;

  aiSummary: string | null;

  lastVerifiedAt: Date | null;

  createdAt: Date;

  updatedAt: Date;

}

export interface NewRetailerCategoryKnowledge {

  retailerId: string;

  canonicalCategory: string;

  representativeUrl: string;

}