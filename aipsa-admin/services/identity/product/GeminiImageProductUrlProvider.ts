import {
  GoogleGenAI,
} from "@google/genai";


export interface GeminiImageProductMatch {

  product:
    string;

  productCode:
    string | null;

  productUrl:
    string;

}


export class GeminiImageProductUrlProvider {

  private readonly ai =
    new GoogleGenAI({

      apiKey:
        process.env.GEMINI_API_KEY,

    });


  async findProductUrl(

    product:
      string,

    retailer:
      string,

      retailerBaseUrl:
      string,

    brand:
      string | null,

    category:
      string | null,

  ): Promise<
    GeminiImageProductMatch | null
  > {

    const retailerHost =
  this.getRetailerHost(
    retailerBaseUrl,
  );

    if (!retailerHost) {

      return null;

    }


    const searchTerms =
      [
        brand,
        product,
        category,
      ]
        .filter(Boolean)
        .join(" ");


    let response;

    const maximumAttempts =
      3;

    for (
      let attempt = 1;
      attempt <= maximumAttempts;
      attempt++
    ) {

      try {

        response =
          await this.ai.models.generateContent({

            model:
              "gemini-3.6-flash",

            contents: `
 Google for the actual catalogue product matching the
photographed item.

Approved retailer:
${retailer}

Official retailer base URL:
${retailerBaseUrl}

Official retailer hostname:
${retailerHost}

IMPORTANT REGIONAL MARKET RULE:

Search only the regional storefront specified by the official
retailer base URL.

The returned product URL must belong to that same regional market.

Do not return US, EU or other regional storefront URLs when the
approved retailer base URL specifies the UK market.

Brand:
${brand ?? "unknown"}

Category:
${category ?? "unknown"}

Visual product description:
${product}

IMPORTANT:

The visual description is evidence of what the photographed item
looks like. It is NOT necessarily the retailer's catalogue title.

Identify the actual catalogue product sold by the approved retailer.

Use:
- brand
- product type
- colour
- material
- construction
- style
- distinctive characteristics
- retailer catalogue terminology

Example:

Visual description:
"taupe suede zip front jacket with stand collar"

Catalogue product:
"Stone Faux Suede Racer Jacket"

Product code:
"W63551"

Search the approved retailer's official catalogue.

Return the actual catalogue product title and product code when
available.

Return the actual catalogue product title and product code when
available.

Return ONE official product-detail-page URL for the SAME catalogue
product.

The URL must:
- use HTTPS
- belong to ${retailerHost}
- be a direct product detail page
- correspond to the catalogue product you identified
- be supported by the Google Search result

Do not return:
- retailer homepageSearch
- retailer base URL
- category pages
- search pages
- sale pages
- social media pages
- marketplace listings
- reseller pages

Do not invent or guess a product.

If the official retailer catalogue does not provide enough evidence
for a reliable match, return exactly:

NO_MATCH

Search terms:
${searchTerms}

Return exactly:

Catalogue Product Title:
<actual retailer catalogue title>

Product Code:
<retailer product code if available>

Official Product URL:
<direct official retailer product page URL>
`,

            config: {

              tools: [
                {
                  googleSearch: {},
                },
              ],

            },

          });

        break;

      } catch (error) {

        const status =
          error &&
          typeof error === "object" &&
          "status" in error
            ? (
                error as {
                  status?: unknown;
                }
              ).status
            : undefined;

        const isRetryable =
          status === 429 ||
          status === 503;

        if (!isRetryable) {

          throw error;

        }

        console.log(
          "GEMINI PRODUCT URL RETRYABLE ERROR:",
          {
            attempt,
            status,
          },
        );

        if (
          attempt === maximumAttempts
        ) {

          console.log(
            "GEMINI PRODUCT URL DISCOVERY UNAVAILABLE AFTER RETRIES",
          );

          return null;

        }

        await this.sleep(
          attempt * 1000,
        );

      }

    }


    if (!response) {

      return null;

    }


    const responseText =
      response.text?.trim() ??
      "";


    console.log(
      "GEMINI PRODUCT CATALOGUE RESPONSE:",
      responseText,
    );


    if (
      !responseText ||
      responseText === "NO_MATCH"
    ) {

      return null;

    }


    const catalogueProduct =
      this.extractCatalogueProduct(
        responseText,
      );

    if (!catalogueProduct) {

      console.log(
        "GEMINI PRODUCT CATALOGUE PRODUCT MISSING",
      );

      return null;

    }


    const productCode =
      this.extractProductCode(
        responseText,
      );


    const responseUrl =
      this.extractUrl(
        responseText,
      );


    console.log(
      "GEMINI CATALOGUE PRODUCT:",
      catalogueProduct,
    );

    console.log(
      "GEMINI CATALOGUE PRODUCT CODE:",
      productCode,
    );

    console.log(
      "GEMINI CATALOGUE PRODUCT URL:",
      responseUrl,
    );


    /*
     * CAMERA COST RULE:
     *
     * DO NOT call acquireProductPage().
     * DO NOT call Bright Data.
     * DO NOT perform another retailer request.
     *
     * Stage 3 is Gemini + Google Search followed by
     * official-hostname validation only.
     */

    if (
      !responseUrl
    ) {

      console.log(
        "GEMINI PRODUCT URL DISCOVERY:",
        "NO PRODUCT URL",
      );

      return null;

    }


    if (
      !this.isOfficialProductUrl(
        responseUrl,
        retailerHost,
      )
    ) {

      console.log(
        "GEMINI PRODUCT URL REJECTED:",
        responseUrl,
      );

      return null;

    }


    console.log(
      "GEMINI PRODUCT URL SELECTED:",
      responseUrl,
    );


    return {

      product:
        catalogueProduct,

      productCode,

      productUrl:
        responseUrl,

    };

  }


  private extractCatalogueProduct(
    responseText:
      string,
  ): string | null {

    const match =
      responseText.match(
        /Catalogue Product Title:\s*\n?\s*(.+)/i,
      );

    if (!match) {

      return null;

    }

    const value =
      match[1]
        .trim()
        .replace(
          /^["']|["']$/g,
          "",
        );

    return value || null;

  }


  private extractProductCode(
    responseText:
      string,
  ): string | null {

    const match =
      responseText.match(
        /Product Code:\s*\n?\s*([A-Za-z0-9-]+)/i,
      );

    if (!match) {

      return null;

    }

    const value =
      match[1].trim();

    if (
      value.toUpperCase() ===
      "NONE"
    ) {

      return null;

    }

    return value || null;

  }


  private extractUrl(
    text:
      string,
  ): string | null {

    const markdownStart =
      text.indexOf("](https://");

    if (
      markdownStart >= 0
    ) {

      const urlStart =
        markdownStart + 2;

      const urlEnd =
        text.indexOf(
          ")",
          urlStart,
        );

      if (
        urlEnd > urlStart
      ) {

        return text
          .slice(
            urlStart,
            urlEnd,
          )
          .trim();

      }

    }


    const httpStart =
      text.indexOf(
        "https://",
      );

    if (
      httpStart >= 0
    ) {

      const remainder =
        text.slice(
          httpStart,
        );

      const end =
        remainder.search(
          /[\s<>)]+/,
        );

      return (
        end >= 0
          ? remainder.slice(
              0,
              end,
            )
          : remainder
      )
        .replace(
          /[.,]+$/,
          "",
        )
        .trim();

    }


    return null;

  }

  private isOfficialProductUrl(
    value:
      string,

    retailerHost:
      string,
  ): boolean {

    try {

      const url =
        new URL(
          value,
        );


      if (
        url.protocol !==
        "https:"
      ) {

        return false;

      }


      const hostname =
        url.hostname
          .replace(
            /^www\./,
            "",
          )
          .toLowerCase();


      if (
        hostname !==
        retailerHost
      ) {

        return false;

      }


      const path =
        url.pathname
          .toLowerCase();


      if (
        path === "/" ||
        path.includes("/search") ||
        path.includes("/sale") ||
        path.includes("/category") ||
        path.includes("/categories")
      ) {

        return false;

      }


      return (
        path.includes("/style/") ||
        path.includes("/product/") ||
        path.includes("/products/") ||
        path.includes("/p/") ||
        path.includes("/item/") ||
        path.includes("/dp/")
      );

    } catch {

      return false;

    }

  }


   private getRetailerHost(
    baseUrl: string,
  ): string | null {

    try {

      const url = new URL(baseUrl.trim());

      if (url.protocol !== "https:") {
        return null;
      }

      return url.hostname
        .replace(/^www\./, "")
        .toLowerCase();

    } catch {

      return null;

    }

  }


  private sleep(
    milliseconds:
      number,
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

}
