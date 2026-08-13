import {
  AiProvider,
} from "./aiProvider";

import {
  AiLearningRequest,
  AiLearningResult,
} from "./aiLearningTypes";

import {
  ExtractionConfigV1,
  ExtractionRule,
} from "../contracts/extractionConfigV1";

import {
  discoverSignals,
} from "../discovery/signalDiscovery";

function findSignal(
  signals: ReturnType<typeof discoverSignals>["jsonLdSignals"],
  path: string,
  documentType: string
) {
  return signals.find(
    signal =>
      signal.path === path &&
      signal.jsonLdDocumentType === documentType
  );
}

function buildJsonLdRule(
  signal:
    ReturnType<typeof discoverSignals>["jsonLdSignals"][number]
    | undefined,
  multiple: boolean,
  required: boolean
): ExtractionRule {

  if (!signal) {

    return {

      source: "JSON_LD",

      selectors: [],

      multiple,

      transforms: [],

      required,

    };
  }

  return {
  source: "JSON_LD",

  jsonLdFilter: {
    path: "@type",

    equals:
      signal.jsonLdDocumentType ??
      "UNKNOWN",
  },

  selectors: [
    {
      selector: signal.path,
    },
  ],

  multiple,

  transforms: [],

  required,
};
}

export class MockAiProvider
implements AiProvider {

  async learn(
    request: AiLearningRequest
  ): Promise<AiLearningResult> {

    const signals =
      discoverSignals(
        request.reducedHtml
      );

    const jsonLdSignals =
      signals.jsonLdSignals;

    console.log(
      "MOCK AI JSON-LD SIGNALS:",
      JSON.stringify(
        jsonLdSignals,
        null,
        2
      )
    );

    const extractionConfig:
      ExtractionConfigV1 = {

      contractVersion: "1.0",

      configScope: {

        type: "CATEGORY",

        category:
          request.category,

      },

      fields: {

        productName:
          buildJsonLdRule(
            findSignal(
              jsonLdSignals,
              "name",
              "Product"
            ),
            false,
            true
          ),

        brand:
          buildJsonLdRule(
            findSignal(
              jsonLdSignals,
              "brand.name",
               "Product"
            ),
            false,
            true
          ),

        productIdentifier:
          buildJsonLdRule(
            findSignal(
              jsonLdSignals,
              "productGroupID",
               "Product"
            ),
            false,
            true
          ),

        currentPrice:
          buildJsonLdRule(
            findSignal(
              jsonLdSignals,
              "offers.price",
               "Product"
            ),
            false,
            true
          ),

        originalPrice:
          buildJsonLdRule(
            findSignal(
              jsonLdSignals,
              "offers.price",
               "Product"
            ),
            false,
            false
          ),

        currency:
          buildJsonLdRule(
            findSignal(
              jsonLdSignals,
              "offers.priceCurrency",
               "Product"
            ),
            false,
            true
          ),

        primaryImage:
          buildJsonLdRule(
            findSignal(
              jsonLdSignals,
              "image",
               "Product"
            ),
            false,
            true
          ),

        additionalImages:
          buildJsonLdRule(
            findSignal(
              jsonLdSignals,
              "image",
               "Product"
            ),
            true,
            false
          ),

        sizes:
          buildJsonLdRule(
            findSignal(
              jsonLdSignals,
              "size",
               "Product"
            ),
            true,
            true
          ),

        colours:
          buildJsonLdRule(
            findSignal(
              jsonLdSignals,
              "color",
              "Product"
            ),
            true,
            true
          ),

        stockAvailability:
          buildJsonLdRule(
            findSignal(
              jsonLdSignals,
              "offers.availability",
               "Product"
            ),
            false,
            true
          ),

      },

    };

    return {

      extractionConfig,

      confidence: 1,

      model: "MOCK",

    };
  }
}