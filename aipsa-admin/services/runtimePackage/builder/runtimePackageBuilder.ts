import {
  BlueprintRecord,
} from "../../extraction/repository/blueprintRepositoryTypes";

import {
  RuntimePackage,
} from "../contracts/runtimePackage";

export interface RuntimePackageBuilder {

  build(
    blueprint: BlueprintRecord
  ): RuntimePackage;

}