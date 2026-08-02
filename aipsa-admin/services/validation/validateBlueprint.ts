import {
  BlueprintRecord,
} from "../extraction/repository/blueprintRepositoryTypes";

export type BlueprintValidationResult = {

  valid: boolean;

  errors: string[];

  warnings: string[];

};

export function validateBlueprint(
  blueprint: BlueprintRecord
): BlueprintValidationResult {

  const errors: string[] = [];

  const warnings: string[] = [];

  const config =
    blueprint.extractionConfig;

  if (!config) {

    errors.push(
      "Extraction configuration is missing."
    );

    return {

      valid: false,

      errors,

      warnings,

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

  };

}