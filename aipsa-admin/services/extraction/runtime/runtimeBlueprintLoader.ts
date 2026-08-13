import {
  ExtractionConfigV1,
} from "../contracts/extractionConfigV1";

import {
  RuntimePackageRepository,
} from "../../runtimePackage/repository/runtimePackageRepository";

export interface RuntimeBlueprintLoader {

  load(
    retailer: string,
    category: string
  ): Promise<ExtractionConfigV1>;

}

export class RuntimePackageBlueprintLoader
  implements RuntimeBlueprintLoader
{
  constructor(
    private readonly repository:
      RuntimePackageRepository
  ) {}

  async load(
    retailer: string,
    category: string
  ): Promise<ExtractionConfigV1> {

    const runtimePackage =
      await this.repository.findLatest(
        retailer
      );

    if (!runtimePackage) {
      throw new Error(
        `No published runtime package found for retailer '${retailer}'.`
      );
    }

    const payload =
      runtimePackage.runtimePackage.payload;

    if (
      payload.category !== category
    ) {
      throw new Error(
        `No runtime package found for retailer '${retailer}' and category '${category}'.`
      );
    }

    return payload.extractionConfig;
  }
}