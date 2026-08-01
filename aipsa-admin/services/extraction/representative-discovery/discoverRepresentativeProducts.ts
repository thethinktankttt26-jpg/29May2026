import {
  RepresentativeDiscoveryRequest,
  RepresentativeDiscoveryResult,
} from "./representativeDiscoveryTypes";

import {
  discoverRepresentativeProduct,
} from "./discoverRepresentativeProduct";

export async function discoverRepresentativeProducts(
  request: RepresentativeDiscoveryRequest
): Promise<RepresentativeDiscoveryResult> {

  const discovered = [];

  for (const url of request.productUrls) {

    discovered.push(

      await discoverRepresentativeProduct(

        url,

        request.category,

      )

    );

  }

  return {

    retailerId:
      request.retailerId,

    category:
      request.category,

    discovered,

  };

}