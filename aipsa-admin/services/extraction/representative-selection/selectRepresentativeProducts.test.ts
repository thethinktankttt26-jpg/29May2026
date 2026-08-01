import {
  selectRepresentativeProducts,
} from "./selectRepresentativeProducts";

describe(
  "Representative Selection",
  () => {

    it(
      "selects representative products",
      () => {

        const result =
          selectRepresentativeProducts(

            "nike",

            "Footwear",

            [

              {
                url: "/1",
                category: "Footwear",
                title: "A",
                imageUrl: null,
                inStock: true,
              },

              {
                url: "/2",
                category: "Footwear",
                title: "B",
                imageUrl: null,
                inStock: true,
              },

            ],

          );

        expect(
          result.products.length
        ).toBeGreaterThan(0);

      }
    );

  }
);