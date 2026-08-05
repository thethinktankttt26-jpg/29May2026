import {
  CategoryMappingService,
} from "./CategoryMappingService";

import {
  CategoryCandidate,
  CategoryMatch,
} from "./categoryMappingTypes";

const service =
  new CategoryMappingService();

export async function mapRetailerCategories(

  retailerId: string,

  configuredCategories: string[],

  discoveredCategories: CategoryCandidate[],

): Promise<CategoryMatch[]> {

  const result =
    await service.map({

      retailerId,

      configuredCategories,

      discoveredCategories,

    });

  return result.matches;

}