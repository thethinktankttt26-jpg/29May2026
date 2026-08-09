import {
  discoverRepresentativeProducts,
} from "../representative-discovery/discoverRepresentativeProducts";

import {
  selectRepresentativeProducts,
} from "./selectRepresentativeProducts";

import {
  RepresentativeProductSet,
} from "./representativeProductTypes";

export async function buildRepresentativeSet(

  retailerId: string,

  category: string,

  productUrls: string[],

): Promise<RepresentativeProductSet> {

    console.log(
  "BUILD REPRESENTATIVE SET - PRODUCT URLS:",
  productUrls.length,
  productUrls
);

  const discovery =
  await discoverRepresentativeProducts({

    retailerId,

    category,

    productUrls:
      productUrls.slice(0, 3),

  });

  return selectRepresentativeProducts(

    retailerId,

    category,

    discovery.discovered,

  );

}