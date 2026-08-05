import {
  DiscoveryRequest,
} from "./DiscoveryRequest";

import {
  DiscoveryResult,
} from "./DiscoveryResult";

import {
  fetchHtml,
} from "./crawler/fetchHtml";

import {
  parseHtml,
} from "./crawler/parseHtml";

import {
  classifyLinks,
} from "./crawler/classifyLinks";

import {
  buildBlueprint,
} from "./blueprint/buildBlueprint";

import {
  discoverProducts,
} from "./products/discoverProducts";

import {
  filterCategoryPages,
} from "./categories/filterCategoryPages";

import {
  closeBrowser,
} from "../extraction/acquisition/BrightDataBrowser";

import {
  clearCache,
} from "../extraction/acquisition/ProductAcquisitionCache";

export class DiscoveryEngine {

  async execute(
    request: DiscoveryRequest
  ): Promise<DiscoveryResult> {

    try {

    // existing DiscoveryEngine code

}
finally {

    clearCache();

    await closeBrowser();

}

    /*
      Existing Phase 5 flow

      Homepage

      ↓

      Download

      ↓

      Parse

      ↓

      Classify

      ↓

      Build Blueprint

      ↓

      Product Discovery
    */

    const html =
      await fetchHtml(
        request.homepageUrl
      );

    const parsed =
  parseHtml(
    html,
    request.homepageUrl
  );

    const classified =
      classifyLinks(
        parsed.links
      );

    const blueprint =
      await buildBlueprint(

        request.retailerId,

        request.homepageUrl,

        classified,

      );


  const productDiscovery =
  await Promise.all(

    blueprint.categoryPages.map(

      async (categoryUrl) => {

        const discovery =
          await discoverProducts(
            categoryUrl
          );

        return {

          categoryUrl,

          discovery: {

            ...discovery,

            products:
              discovery.products.slice(
                0,
                4
              ),

          },

        };

      }

    )

  );

      return {

      blueprint,

      productDiscovery,

    };

  }

}