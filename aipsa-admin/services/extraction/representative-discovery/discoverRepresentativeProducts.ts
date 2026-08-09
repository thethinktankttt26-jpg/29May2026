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

    console.log(
      "DISCOVERING PRODUCT:",
      url
    );

    const product =
      await discoverRepresentativeProduct(
        url,
        request.category,
      );

    console.log(
      "DISCOVERED PRODUCT:",
      product.title,
      product.url
    );

    discovered.push(product);

  } catch (error) {

    console.log(
      "FAILED PRODUCT:",
      url
    );

    console.log(error);

  }

}

console.log(
  "TOTAL DISCOVERED PRODUCTS:",
  discovered.length
);

return {

  retailerId:
    request.retailerId,

  category:
    request.category,

  discovered,

};

}