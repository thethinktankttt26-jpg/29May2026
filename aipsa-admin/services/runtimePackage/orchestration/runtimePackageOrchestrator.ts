import { RuntimePackage } from "../contracts/runtimePackage";

export interface RuntimePackageOrchestrator {

  publishActiveBlueprint(
    retailerId: string,
    category: string
  ): Promise<RuntimePackage>;

}