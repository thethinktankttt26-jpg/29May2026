import { RuntimePackage } from "../contracts/runtimePackage";
import { RuntimePackageBuilder } from "../builder/runtimePackageBuilder";
import { RuntimePackageDeploymentService } from "./runtimePackageDeploymentService";

export class DefaultRuntimePackageDeploymentService
  implements RuntimePackageDeploymentService
{
  constructor(
    private readonly builder: RuntimePackageBuilder
  ) {}

  async deploy(
    blueprint: unknown
  ): Promise<RuntimePackage> {
    return this.builder.build(blueprint);
  }
}