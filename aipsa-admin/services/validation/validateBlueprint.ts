import {
  BlueprintRecord,
} from "../extraction/repository/blueprintRepositoryTypes";

export type BlueprintValidationResult = {

  valid: boolean;

  errors: string[];

  warnings: string[];

  totalFields: number;

  populatedFields: number;

  requiredFields: number;

  populatedRequiredFields: number;

  coveragePercentage: number;

};

export function validateBlueprint(
  blueprint: BlueprintRecord
): BlueprintValidationResult {

  const errors: string[] = [];

  const warnings: string[] = [];

  const fields =
  Object.values(
    blueprint.extractionConfig?.fields ?? {}
  );

const totalFields =
  fields.length;

const populatedFields =
  fields.filter(
    field =>
      field.selectors.length > 0 ||
      Boolean(field.jsonLdFilter)
  ).length;

const requiredFields =
  fields.filter(
    field =>
      field.required
  ).length;

const populatedRequiredFields =
  fields.filter(
    field =>
      field.required &&
      (
        field.selectors.length > 0 ||
        Boolean(field.jsonLdFilter)
      )
  ).length;

const coveragePercentage =
  totalFields === 0
    ? 0
    : Number(
        (
          populatedFields /
          totalFields *
          100
        ).toFixed(2)
      );

  const config =
    blueprint.extractionConfig;

  if (!config) {

    errors.push(
      "Extraction configuration is missing."
    );

    return {

  valid:
    errors.length === 0,

  errors,

  warnings,

  totalFields,

  populatedFields,

  requiredFields,

  populatedRequiredFields,

  coveragePercentage,

};

  }

  // At least one extraction field is required

  const fieldCount =
    Object.keys(
      config.fields ?? {}
    ).length;

  if (fieldCount === 0) {

    errors.push(
      "At least one extraction field is required."
    );

  }

  // Confidence

  if (
    blueprint.confidence < 0 ||
    blueprint.confidence > 1
  ) {

    errors.push(
      "Confidence must be between 0 and 1."
    );

  }

  // Only UNDER_REVIEW blueprints
  // may be validated

  if (
    blueprint.status !==
    "UNDER_REVIEW"
  ) {

    errors.push(
      "Only UNDER_REVIEW blueprints can be validated."
    );

  }

  return {

  valid:
    errors.length === 0,

  errors,

  warnings,

  totalFields,

  populatedFields,

  requiredFields,

  populatedRequiredFields,

  coveragePercentage,

};

}