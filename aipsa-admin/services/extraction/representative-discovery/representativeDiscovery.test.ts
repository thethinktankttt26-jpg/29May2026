import {
  discoverRepresentativeProduct,
} from "./discoverRepresentativeProduct";

describe(
  "Representative Product Discovery",
  () => {

    it(
      "discovers one product",
      async () => {

        const product =
          await discoverRepresentativeProduct(

            "/product",

            "Footwear",

          );

        expect(
          product.url
        ).toBe("/product");

      }
    );

  }
);