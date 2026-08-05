import {
  CategoryMappingEngine,
} from "./CategoryMappingEngine";

import {
  CategoryMappingRequest,
  CategoryMappingResult,
} from "./categoryMappingTypes";

export class CategoryMappingService {

  private readonly engine =
    new CategoryMappingEngine();

  async map(
    request: CategoryMappingRequest
  ): Promise<CategoryMappingResult> {

    return this.engine.map(
      request
    );

  }

}