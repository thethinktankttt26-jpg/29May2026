export interface ValidationHistoryEntry {

  validatedAt: string;

  blueprintVersion: number;

  category: string;

  coveragePercentage: number;

  matchedFields: number;

  failedFields: number;

  passed: boolean;

}