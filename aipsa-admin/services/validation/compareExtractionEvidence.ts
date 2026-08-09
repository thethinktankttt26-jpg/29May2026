export interface FieldComparisonResult {

  field: string;

  expected: string | string[] | null;

  actual: string | string[] | null;

  matched: boolean;

}

export interface EvidenceComparisonResult {

  fields: FieldComparisonResult[];

}

function normalise(
  value: string,
): string {

  return value
    .trim()
    .toLowerCase();

}

function compareValue(

  expected: string | string[] | null,

  actual: string | string[] | null,

): boolean {

  if (
    expected == null &&
    actual == null
  ) {
    return true;
  }

  if (
    typeof expected === "string" &&
    typeof actual === "string"
  ) {

    return (
      normalise(expected) ===
      normalise(actual)
    );

  }

  if (
    Array.isArray(expected) &&
    Array.isArray(actual)
  ) {

    return (
      JSON.stringify(
        expected.map(normalise),
      ) ===
      JSON.stringify(
        actual.map(normalise),
      )
    );

  }

  return false;

}

export function compareExtractionEvidence(

  evidence: Record<
    string,
    string | string[] | null
  >,

  extracted: Record<
    string,
    string | string[] | null
  >,

): EvidenceComparisonResult {

  const fields =
    Object.keys(evidence).map(
      field => ({

        field,

        expected:
          evidence[field],

        actual:
          extracted[field],

        matched:
          compareValue(

            evidence[field],

            extracted[field],

          ),

      }),
    );

  return {

    fields,

  };

}