import {
  DiscoveredProduct,
} from "../representative-selection/representativeProductTypes";

import {
  acquireProductPage,
} from "../acquisition/acquireProductPage";

import {
  extractProductMetadata,
} from "../product-metadata/extractProductMetadata";

export async function discoverRepresentativeProduct(
  url: string,
  category: string
): Promise<DiscoveredProduct> {

  const page =
    await acquireProductPage(
      url
    );

  if (
    page.status !== "SUCCESS" ||
    !page.html
  ) {
    throw new Error(
      page.error ??
      "Failed to acquire product page."
    );
  }

   const metadata =
    extractProductMetadata({

      url,

      category,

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
    }
  );

  return metadata;

}