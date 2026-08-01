import {
  RepresentativeSelectionEngine,
} from "./representativeSelectionEngine";

import {
  DiscoveredProduct,
  RepresentativeProductSet,
} from "./representativeProductTypes";

export function selectRepresentativeProducts(

  retailerId: string,

  category: string,

  discovered:
    DiscoveredProduct[],

  maxProducts = 5,

): RepresentativeProductSet {

  const engine =
    new RepresentativeSelectionEngine();

  return engine.select(

    retailerId,

    category,

    discovered,

    maxProducts,

  );

}