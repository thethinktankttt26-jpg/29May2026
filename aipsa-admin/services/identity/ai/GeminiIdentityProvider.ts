import {
  GoogleGenAI,
} from "@google/genai";


export interface GeminiIdentityResult {

  barcode: string;

  product: string | null;

  productUrl: string | null;

  brand: string | null;

  category: string | null;

  retailer: string | null;

}


export interface GeminiIdentityProvider {

  identifyBarcode(
  barcode: string,
  retailer: string,
): Promise<GeminiIdentityResult>;

  findProductUrl(
    product: string,
    retailer: string,
  ): Promise<string | null>;

}


export class GeminiIdentityDiscoveryUnavailableError
  extends Error {

  constructor() {

    super(
      "Gemini identity discovery is temporarily unavailable.",
    );

    this.name =
      "GeminiIdentityDiscoveryUnavailableError";

  }

}


export class GeminiBarcodeIdentityProvider
  implements GeminiIdentityProvider {

  private readonly ai =
    new GoogleGenAI({

      apiKey:
        process.env.GEMINI_API_KEY,

    });


  async identifyBarcode(
  barcode: string,
  retailer: string,
): Promise<GeminiIdentityResult> {

    const cleanBarcode =
      barcode.trim();


    if (!cleanBarcode) {

      throw new Error(
        "Barcode is required.",
      );

    }


    const maximumAttempts =
      3;


    for (
      let attempt = 1;
      attempt <= maximumAttempts;
      attempt += 1
    ) {

      try {

        const response =
          await this.ai.models.generateContent({

            model:
              "gemini-3.6-flash",

 contents: `
Search Google for this exact retail barcode:

${cleanBarcode}

The user has selected this retailer:

${retailer}

Use the selected retailer as the primary search constraint.
Search for the exact barcode in connection with this retailer.
Do not perform a broad retailer-independent search when the selected
retailer is provided.

The barcode is known to belong to a product sold by an established UK retailer.

Search the exact numeric barcode first.

Find the strongest publicly available evidence for:

- the product name
- the retailer or retailer name
- the brand
- the product category mapped to exactly one AIPSA top-level category
- the direct product page URL, if one exists

Return independently verified values.

Important:

For the category field, return exactly one of these four
AIPSA top-level categories:

- Clothing
- Accessories
- Home
- Footwear

Map any detailed product category to the appropriate AIPSA
top-level category.

Examples:

- dresses, shirts, trousers, jeans, jackets, children's wear
  → Clothing
- handbags, belts, jewellery, hats, scarves
  → Accessories
- furniture, bedding, kitchen, decor
  → Home
- shoes, trainers, boots, sandals
  → Footwear

Do not return detailed categories such as "Women's Dresses"
or "Men's Shirts" in the category field.

Do not require every field to be found.

If you can identify the retailer or product from the barcode, return that value even if the direct product URL cannot be found.

Only return null for a field when Google Search provides insufficient evidence for that specific field.

Do not guess or invent values.
`,

            config: {

              tools: [
                {
                  googleSearch: {},
                },
              ],

              responseMimeType:
                "application/json",

              responseSchema: {

                type: "object",

                properties: {

                  product: {
                    type: [
                      "string",
                      "null",
                    ],
                  },

                  productUrl: {
                    type: [
                      "string",
                      "null",
                    ],
                  },

                  brand: {
                    type: [
                      "string",
                      "null",
                    ],
                  },

                  category: {
                    type: [
                      "string",
                      "null",
                    ],
                  },

                  retailer: {
                    type: [
                      "string",
                      "null",
                    ],
                  },

                },

                required: [
                  "product",
                  "productUrl",
                  "brand",
                  "category",
                  "retailer",
                ],

              },

            },

          });


        console.log(
          "GEMINI GROUNDING METADATA:",
          JSON.stringify(
            response.candidates?.[0]
              ?.groundingMetadata ?? null,
            null,
            2,
          ),
        );


        const responseText =
          response.text?.trim();


        console.log(
          "GEMINI RAW RESPONSE TEXT:",
          responseText,
        );


        console.log(
          "GEMINI FULL RESPONSE:",
          JSON.stringify(
            response,
            null,
            2,
          ),
        );


        if (!responseText) {

          throw new Error(
            "Gemini returned an empty identity response.",
          );

        }


        let parsed:
          {
            product:
              string | null;

            productUrl:
              string | null;

            brand:
              string | null;

            category:
              string | null;

            retailer:
              string | null;
          };


        try {

          parsed =
            JSON.parse(
              responseText,
            );

        } catch {

          throw new Error(
            "Gemini returned an invalid identity response.",
          );

        }


        return {

          barcode:
            cleanBarcode,

          product:
            parsed.product ?? null,

          productUrl:
            parsed.productUrl ?? null,

          brand:
            parsed.brand ?? null,

          category:
            parsed.category ?? null,

          retailer:
            parsed.retailer ?? null,

        };

      } catch (error) {

        const isRetryable =
          isRetryableGeminiError(
            error,
          );


        if (!isRetryable) {

          throw error;

        }


        if (
          attempt === maximumAttempts
        ) {

          throw new GeminiIdentityDiscoveryUnavailableError();

        }


        const retryDelay =
          attempt * 1000;


        await sleep(
          retryDelay,
        );

      }

    }


    throw new GeminiIdentityDiscoveryUnavailableError();

  }


  async findProductUrl(
    product: string,
    retailer: string,
  ): Promise<string | null> {

    const response =
      await this.ai.models.generateContent({

        model:
          "gemini-3.6-flash",

        contents: `
Search Google for the direct official product page for:

Product:
${product}

Retailer:
${retailer}

Return only the direct product page URL.

The URL must belong to the retailer's official website.

If an official direct product page cannot be verified,
return null.

Do not guess or invent a URL.
`,

        config: {

          tools: [
            {
              googleSearch: {},
            },
          ],

          responseMimeType:
            "application/json",

          responseSchema: {

            type: "object",

            properties: {

              productUrl: {
                type: [
                  "string",
                  "null",
                ],
              },

            },

            required: [
              "productUrl",
            ],

          },

        },

      });


    const responseText =
      response.text?.trim();


    console.log(
      "GEMINI PRODUCT URL RESPONSE:",
      responseText,
    );


    if (!responseText) {

      return null;

    }


    try {

      const parsed =
        JSON.parse(
          responseText,
        ) as {
          productUrl:
            string | null;
        };


      return parsed.productUrl ?? null;

    } catch {

      return null;

    }

  }

}


function isRetryableGeminiError(
  error: unknown,
): boolean {

  if (
    !error ||
    typeof error !== "object"
  ) {

    return false;

  }


  const status =
    "status" in error
      ? (error as { status?: unknown }).status
      : undefined;


  return (
    status === 429 ||
    status === 503
  );

}


function sleep(
  milliseconds: number,
): Promise<void> {

  return new Promise(
    resolve => {

      setTimeout(
        resolve,
        milliseconds,
      );

    },
  );

}