import * as cheerio from "cheerio";

import {
  ExtractionConfigV1,
  ExtractionRule,
} from "../contracts/extractionConfigV1";

import {
  RuntimeExtraction,
  RuntimeExtractionField,
} from "./runtimeExtractionTypes";


function extractRule(
  $: cheerio.CheerioAPI,
  rule: ExtractionRule,
): string | string[] | null {

  if (
    rule.selectors.length === 0
  ) {
    return null;
  }

  const selector =
    rule.selectors[0];

  const elements =
    $(selector.selector);

  if (
    elements.length === 0
  ) {
    return rule.multiple
      ? []
      : null;
  }

  const values =
    elements
      .map((_, element) => {

        if (
          selector.attribute &&
          selector.attribute !== "text"
        ) {

          return (
            $(element).attr(
              selector.attribute,
            ) ?? ""
          );

        }

        return $(element)
          .text()
          .trim();

      })
      .get()
      .filter(
        value =>
          value.length > 0,
      );

  if (rule.multiple) {
    return values;
  }

  return values.length > 0
    ? values[0]
    : null;

}

export function extractWithBlueprint(

  html: string,

  config: ExtractionConfigV1,

): RuntimeExtraction {

  const $ =
    cheerio.load(html);

  const fields =
    Object.entries(
      config.fields,
    );

  const extracted: RuntimeExtractionField[] = [];

for (const [
  fieldName,
  rule,
] of fields) {

  extracted.push({

    field: fieldName,

    value: extractRule(
      $,
      rule,
    ),

  });

}

return {

  fields: extracted,

};

}