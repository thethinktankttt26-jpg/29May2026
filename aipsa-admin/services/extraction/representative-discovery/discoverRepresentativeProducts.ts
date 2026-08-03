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

  try {

    const product =
      await discoverRepresentativeProduct(

        url,

        request.category,

      );

    discovered.push(product);

  } catch (error) {

    console.log(

      "SKIPPING BLOCKED PRODUCT:",

      url

    );

  }

}

  return {

    retailerId:
      request.retailerId,

    category:
      request.category,

    discovered,

  };

}