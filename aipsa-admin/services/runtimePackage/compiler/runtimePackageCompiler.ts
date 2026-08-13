import {
  BlueprintRecord,
} from "../../extraction/repository/blueprintRepositoryTypes";

import {
  RuntimePackage,
} from "../contracts/runtimePackage";

export interface RuntimePackageCompiler {

  compile(
    blueprint: BlueprintRecord
  ): RuntimePackage;

}