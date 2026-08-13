import { NextResponse } from "next/server";

import {
  OnboardingService,
} from "../../../services/extraction/onboarding/OnboardingService";

import {
  buildRepresentativeSet,
} from "../../../services/extraction/representative-selection/buildRepresentativeSet";

import {
  loadActiveKnowledge,
} from "../../../services/knowledge/loadActiveKnowledge";

import {
  clearCache,
} from "../../../services/extraction/acquisition/ProductAcquisitionCache";

export async function POST(request: Request) {

  try {

    clearCache();

    const body =
      await request.json();

    const {
      url,
      retailerId,
      version,
    } = body;

    /*
     * Preserve the existing retailer URL
     * verification/request behavior.
     *
     * The response is not used for product
     * discovery anymore.
     */
    const response =
      await fetch(
        url,
        {
          redirect: "follow",

          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36",

            "Accept":
              "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",

            "Accept-Language":
              "en-GB,en;q=0.9",

            "Cache-Control":
              "no-cache",

            "Pragma":
              "no-cache",
          },
        }
      );

    if (!response.ok) {

      console.log(
        "Status:",
        response.status
      );

      console.log(
        "Status Text:",
        response.statusText
      );

      return NextResponse.json(
        {
          error:
            `Retailer returned ${response.status}`,
        },
        {
          status: 500,
        }
      );
      

    }

    const knowledge =
      await loadActiveKnowledge(
        retailerId
      );

    const onboarding =
      new OnboardingService();

    /*
     * Retailer Knowledge contains administrator-
     * supplied representative PRODUCT URLs.
     *
     * Multiple URLs may belong to the same
     * canonical category.
     *
     * Group them so each category is onboarded
     * once.
     */
    const knowledgeByCategory =
      new Map<
        string,
        string[]
      >();

    for (const item of knowledge) {

      const urls =
        knowledgeByCategory.get(
          item.canonicalCategory
        ) ?? [];

      urls.push(
        item.representativeUrl
      );

      knowledgeByCategory.set(
        item.canonicalCategory,
        urls
      );

    }

    const productDiscovery = [];

    for (
      const [
        category,
        representativeUrls,
      ]
      of knowledgeByCategory
    ) {

      console.log(
        "DISCOVERY CATEGORY:",
        category
      );

      console.log(
        "SUPPLIED REPRESENTATIVE PRODUCT URLS:",
        representativeUrls.length,
        representativeUrls
      );

      /*
       * IMPORTANT:
       *
       * These URLs are already administrator-
       * supplied representative PRODUCT URLs.
       *
       * Do NOT pass them through discoverProducts().
       *
       * buildRepresentativeSet() is the existing
       * representative-product acquisition and
       * selection path.
       *
       * It also retains its existing slice(0, 3)
       * limit.
       */
      const representatives =
        await buildRepresentativeSet(

          retailerId,

          category,

          representativeUrls,

        );

      if (
        representatives.products.length === 0
      ) {

        console.log(
          "NO REPRESENTATIVES SELECTED:",
          category
        );

        productDiscovery.push({

          categoryUrl:
            representativeUrls[0],

          discovery: {

            status:
              "FETCH_FAILED",

            httpStatus:
              0,

            products:
              [],

          },

        });

        continue;
      }

      /*
       * Existing onboarding architecture.
       *
       * One category → one representative set
       * → one onboarding operation.
       */
      await onboarding.onboard({

        retailerId,

        category,

        representatives,

      });

      /*
       * Preserve the existing /api/discovery
       * response shape for callers that inspect
       * the result.
       *
       * These are the supplied representative
       * product URLs, not newly discovered URLs.
       */
      productDiscovery.push({

        categoryUrl:
          representativeUrls[0],

        discovery: {

          status:
            "SUCCESS",

          httpStatus:
            200,

          products:
            representativeUrls,

        },

      });

    }

    return NextResponse.json({

      success: true,

      productDiscovery,

    });

  } catch (error) {

    console.error(
      "FULL ERROR:",
      error
    );

    return NextResponse.json(
      {
        error,
      },
      {
        status: 500,
      }
    )

    } finally {

    clearCache();

  }

}

