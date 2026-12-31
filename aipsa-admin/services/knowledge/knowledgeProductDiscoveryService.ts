import {
  acquireProductPage,
} from "../extraction/acquisition/acquireProductPage";

import {
  extractProductMetadata,
} from "../extraction/product-metadata/extractProductMetadata";

import {
  selectRepresentativeProducts,
} from "../extraction/representative-selection/selectRepresentativeProducts";

import {
  RepresentativeProductSet,
} from "../extraction/representative-selection/representativeProductTypes";

import {
  RetailerCategoryKnowledge,
} from "./retailerKnowledgeTypes";

export class KnowledgeProductDiscoveryService {

  async discover(

    retailerId: string,

    knowledge: RetailerCategoryKnowledge[],

  ): Promise<RepresentativeProductSet> {

    const discovered = [];

    for (const item of knowledge) {

      console.log(
        "VALIDATING KNOWLEDGE URL:",
        item.representativeUrl,
      );

      const page =
  await acquireProductPage(
    item.representativeUrl,
    {
      monitoringSelectiveEscalation: true,
    },
  );

      if (
        page.status !== "SUCCESS" ||
        !page.html
      ) {

       console.log(
  "FAILED:",
  item.representativeUrl,
  "ERROR:",
  page.error,
  "HTTP:",
  page.httpStatus,
);

        continue;

      }

      const metadata =
        extractProductMetadata({

          url:
            item.representativeUrl,

          category:
            item.canonicalCategory,

          html:
            page.html,

          reducedHtml:
            page.html,

        });

      console.log(
  "DISCOVERED METADATA:",
  {
    title: metadata.title,
    imageUrl: metadata.imageUrl,
    inStock: metadata.inStock,
  },
);

      discovered.push(
        metadata,
      );

    }

    return selectRepresentativeProducts(

      retailerId,

      knowledge[0].canonicalCategory,

      discovered,

    );

  }

}