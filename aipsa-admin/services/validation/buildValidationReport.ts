import {
  EvidenceComparisonResult,
} from "./compareExtractionEvidence";

export interface ValidationReport {

  totalFields: number;

  matchedFields: number;

  failedFields: number;

  coveragePercentage: number;

  passed: boolean;

}

export function buildValidationReport(

  comparison: EvidenceComparisonResult,

): ValidationReport {

  const totalFields =
    comparison.fields.length;

  const matchedFields =
    comparison.fields.filter(
      field => field.matched,
    ).length;

  const failedFields =
    totalFields -
    matchedFields;

  const coveragePercentage =
    totalFields === 0
      ? 0
      : Number(
          (
            matchedFields /
            totalFields *
            100
          ).toFixed(2),
        );

  return {

    totalFields,

    matchedFields,

    failedFields,

    coveragePercentage,

    passed:
      failedFields === 0,

  };

}