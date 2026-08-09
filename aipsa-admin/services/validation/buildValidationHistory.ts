import {
  ValidationReport,
} from "./buildValidationReport";

import {
  ValidationHistoryEntry,
} from "./validationHistoryTypes";

export function buildValidationHistory(

  blueprintVersion: number,

  category: string,

  report: ValidationReport,

): ValidationHistoryEntry {

  return {

    validatedAt:
      new Date().toISOString(),

    blueprintVersion,

    category,

    coveragePercentage:
      report.coveragePercentage,

    matchedFields:
      report.matchedFields,

    failedFields:
      report.failedFields,

    passed:
      report.passed,

  };

}