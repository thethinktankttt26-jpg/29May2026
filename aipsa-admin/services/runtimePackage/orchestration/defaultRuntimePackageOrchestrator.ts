import { RuntimePackage } from "../contracts/runtimePackage";
import { BlueprintRepository } from "../../extraction/repository/blueprintRepository";
import { RuntimePackagePublishService } from "../publish/runtimePackagePublishService";
import { RuntimePackageOrchestrator } from "./runtimePackageOrchestrator";

export class DefaultRuntimePackageOrchestrator
  implements RuntimePackageOrchestrator {

  constructor(
    private readonly blueprintRepository: BlueprintRepository,
    private readonly publishService: RuntimePackagePublishService
  ) {}

  async publishActiveBlueprint(
    retailerId: string,
    category: string
  ): Promise<RuntimePackage> {

    const blueprint =
      await this.blueprintRepository.getActive(
        retailerId,
        category
      );

    if (!blueprint) {
      throw new Error(
        `No ACTIVE blueprint found for retailer '${retailerId}' and category '${category}'.`
      );
    }

    return this.publishService.publish(
      blueprint
    );
  }

}