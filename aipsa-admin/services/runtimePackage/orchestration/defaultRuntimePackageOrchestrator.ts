import { RuntimePackage } from "../contracts/runtimePackage";
import { BlueprintRepository } from "../../extraction/repository/blueprintRepository";
import { RuntimePackagePublishService } from "../publish/runtimePackagePublishService";
import { RuntimePackageOrchestrator } from "./runtimePackageOrchestrator";
import {
  loadRetailers,
} from "@/services/retailers/retailerService";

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

    const retailers =
  await loadRetailers();

const retailer =
  retailers.find(
    item =>
      item.id === retailerId
  );

if (!retailer) {
  throw new Error(
    `Retailer '${retailerId}' not found.`
  );
}

    return this.publishService.publish(
      blueprint
    );
  }

}