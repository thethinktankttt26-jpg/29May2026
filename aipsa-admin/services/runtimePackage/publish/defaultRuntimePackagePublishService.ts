import {
  BlueprintRecord,
} from "../../extraction/repository/blueprintRepositoryTypes";

import {
  RuntimePackage,
} from "../contracts/runtimePackage";

import {
  RuntimePackageDeploymentService,
} from "../service/runtimePackageDeploymentService";

import {
  RuntimePackageRepository,
} from "../repository/runtimePackageRepository";

import {
  RuntimePackagePublishService,
} from "./runtimePackagePublishService";

export class DefaultRuntimePackagePublishService
  implements RuntimePackagePublishService {

  constructor(
    private readonly deploymentService: RuntimePackageDeploymentService,
    private readonly repository: RuntimePackageRepository
  ) {}

  async publish(
    blueprint: BlueprintRecord
  ): Promise<RuntimePackage> {

    const runtimePackage =
      await this.deploymentService.deploy(
        blueprint
      );

    await this.repository.save({
      retailerId: blueprint.retailerId,
      runtimeVersion:
        runtimePackage.version.runtimeVersion,
      runtimePackage,
      status: "ACTIVE",
      publishedAt: new Date(),
      archivedAt: null,
    });

    return runtimePackage;

  }

}