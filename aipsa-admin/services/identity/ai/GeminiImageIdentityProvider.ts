import {
  GoogleGenAI,
} from "@google/genai";


export type ImageIdentityCategory =
  | "Clothing"
  | "Footwear"
  | "Accessories"
  | "Home";


export interface GeminiImageInput {

  base64: string;

  mimeType: string;

  retailerName: string;

}


export interface GeminiImageIdentityResult {

  product: string | null;

  brand: string | null;

  retailer: string | null;

  category:
    | ImageIdentityCategory
    | null;

}


export interface GeminiImageIdentityProvider {

  identifyImage(
    image: GeminiImageInput,
  ): Promise<GeminiImageIdentityResult>;

}


export class GeminiImageIdentityDiscoveryUnavailableError
  extends Error {

  constructor() {

    super(
      "Gemini image identity discovery is temporarily unavailable.",
    );

    this.name =
      "GeminiImageIdentityDiscoveryUnavailableError";

  }

}


export class GeminiFlashImageIdentityProvider
  implements GeminiImageIdentityProvider {

  private readonly ai =
    new GoogleGenAI({

      apiKey:
        process.env.GEMINI_API_KEY,

    });


  async identifyImage(
    image: GeminiImageInput,
  ): Promise<GeminiImageIdentityResult> {

    const base64 =
      image.base64.trim();

    const mimeType =
      image.mimeType.trim();

    const retailerName =
      image.retailerName.trim();


    if (!base64) {

      throw new Error(
        "Image data is required.",
      );

    }


    if (!mimeType) {

      throw new Error(
        "Image MIME type is required.",
      );

    }

    if (!retailerName) {

      throw new Error(
        "Retailer name is required.",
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

            contents: [
              {
text: `
Identify this product using the image and the known approved retailer.

Known approved retailer:
${retailerName}

The retailer above comes from the AIPSA/Supabase approved retailer authority.
Do not identify, infer, replace, or override the retailer.
Do not use the image to determine the retailer.

Do not use Google Search.
Do not use external sources.
Do not infer hidden information.
Do not guess an exact catalogue product name or product ID.

Return information supported by visible evidence in the image.

For retailer:
- this field is informational only
- do not determine the retailer from the image
- return the known approved retailer exactly as provided above
- the retailer supplied above is the only retailer authority

For brand:
- return the brand only if it is visibly identifiable
- otherwise return null
- brand is informational only and must not be used as retailer authority

For product:
- if a clear product item is visible in the image, you MUST return a
  concise visual description of that product
- do NOT return null merely because the exact catalogue product name,
  product label, or product ID is not visible
- the description is specifically intended to support a later
  retailer product search
- describe the strongest visible identifying characteristics, including
  where visible:
  - product type and whether it appears to be adult, children's or baby clothing
  - colour and colour pattern
  - apparent material, fabric texture or finish
  - silhouette, fit and style
  - neckline, collar and fastening details
  - sleeve length, shape and distinctive sleeve details
  - pockets, seams, panels and construction details
  - prints, graphics, embroidery and distinctive patterns
  - trims, ribbing, buttons, zips and other visible features
  - visible logos or branding

- prioritise distinctive characteristics that help distinguish the
  product from similar items in the retailer's catalogue
- include multiple useful characteristics when clearly visible
- do not pad the description with generic observations
- do not infer age group, material or construction when not visually supported
- use the combination of characteristics that best distinguishes this
  product from similar products
- do NOT invent a catalogue name, product ID, collection name,
  material, colour, feature, or construction detail that is not
  visually supported
- do NOT require a visible product label or catalogue wording
- if the exact catalogue name is unknown, describe the actual visible
  product instead
- return null ONLY when there is no identifiable product item visible
  or the image genuinely does not contain enough visual evidence to
  describe the product

Examples:
- "grey zip front biker jacket with stand collar"
- "black quilted hooded jacket"
- "blue denim straight leg jeans"
- "white crew neck graphic t-shirt"
- do not invent a catalogue name, product ID, collection name,
  material, colour, or feature that is not visibly supported
- return null only when there is insufficient visible evidence to
  describe the product

For category:
- return exactly one of:
  - Clothing
  - Footwear
  - Accessories
  - Home
- otherwise return null

Do not return detailed categories such as dress, handbag, trainers,
or kitchenware in the category field.

If a field is uncertain, return null for that field.
`,
              },
              {
                inlineData: {
                  mimeType,
                  data:
                    base64,
                },
              },
            ],

            config: {

              responseMimeType:
                "application/json",

              responseSchema: {

                type:
                  "object",

                properties: {

                  product: {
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

                  retailer: {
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

                },

                required: [
                  "product",
                  "brand",
                  "retailer",
                  "category",
                ],

              },

            },

          });


        const responseText =
          response.text?.trim();

        console.log(
          "GEMINI IMAGE RAW RESPONSE:",
          responseText,
        );


        if (!responseText) {

          throw new Error(
            "Gemini returned an empty image identity response.",
          );

        }


        let parsed:
          {
            product:
              string | null;

            brand:
              string | null;

            retailer:
              string | null;

            category:
              string | null;
          };


        try {

          parsed =
            JSON.parse(
              responseText,
            );

        } catch {

          throw new Error(
            "Gemini returned an invalid image identity response.",
          );

        }


        return {

          product:
            parsed.product ?? null,

          brand:
            parsed.brand ?? null,

          retailer:
            parsed.retailer ?? null,

          category:
            normalizeImageIdentityCategory(
              parsed.category,
            ),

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

          throw new GeminiImageIdentityDiscoveryUnavailableError();

        }


        const retryDelay =
          attempt * 1000;


        await sleep(
          retryDelay,
        );

      }

    }


    throw new GeminiImageIdentityDiscoveryUnavailableError();

  }

}


function normalizeImageIdentityCategory(
  category: string | null,
): ImageIdentityCategory | null {

  if (
    category === "Clothing" ||
    category === "Footwear" ||
    category === "Accessories" ||
    category === "Home"
  ) {

    return category;

  }


  return null;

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
