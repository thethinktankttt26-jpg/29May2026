import {
  CategoryCandidate,
  CategoryMappingRequest,
  CategoryMappingResult,
  CategoryMatch,
} from "./categoryMappingTypes";

export class CategoryMappingEngine {

  map(
    request: CategoryMappingRequest
  ): CategoryMappingResult {

    const matches: CategoryMatch[] = [];

    for (
      const configuredCategory
      of request.configuredCategories
    ) {

      const configured =
        configuredCategory.toLowerCase();

      const retailer =
        request.discoveredCategories.find(
          candidate =>
            candidate.name
              .toLowerCase()
              .includes(configured)
        );

      if (!retailer) {

        continue;

      }

      matches.push({

        configuredCategory,

        retailerCategory:
          retailer.name,

        retailerUrl:
          retailer.url,

        confidence: 0.80,

      });

    }

    return {

      matches,

    };

  }

}