import { RuntimePackage } from "../contracts/runtimePackage";
import { BlueprintRecord } from "../../extraction/repository/blueprintRepositoryTypes";

export interface RuntimePackagePublishService {
  publish(
    blueprint: BlueprintRecord
  ): Promise<RuntimePackage>;
}