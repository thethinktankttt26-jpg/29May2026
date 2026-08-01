import {
  ExtractionConfigV1,
} from "../contracts/extractionConfigV1";

import {
  BlueprintEvidence,
} from "./blueprintEvidence";


export type BlueprintStatus =
  | "DRAFT"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "ACTIVE"
  | "ARCHIVED";

export type BlueprintCreatedBy =
  | "AI"
  | "ADMIN";

export interface NewBlueprintRecord {

  retailerId: string;

  category: string;

  status: BlueprintStatus;

  confidence: number;

  evidence?: BlueprintEvidence;

  blueprint: ExtractionConfigV1;

extractionConfig?: ExtractionConfigV1;

  createdBy: BlueprintCreatedBy;

  notes: string | null;

  createdAt: Date;

  activatedAt: Date | null;

  archivedAt: Date | null;

}

export interface BlueprintRecord
  extends NewBlueprintRecord {

  id: string;

  version: number;

}