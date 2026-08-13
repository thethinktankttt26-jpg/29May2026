import { BlueprintRecord } from "../../extraction/repository/blueprintRepositoryTypes";

import { RuntimePackage } from "../contracts/runtimePackage";

import { RuntimePackageCompiler } from "./runtimePackageCompiler";

export class DefaultRuntimePackageCompiler
  implements RuntimePackageCompiler
{
  compile(
    blueprint: BlueprintRecord
  ): RuntimePackage {
    return {
      metadata: {
        retailerId:
          blueprint.retailerId,

        retailerName:
          "",

        blueprintId:
          blueprint.id,

        blueprintVersion:
          String(
            blueprint.version
          ),

        compiledAt:
          new Date(),
      },

      version: {
        runtimeVersion:
          "1.0.0",

        compatibilityVersion:
          "1.0.0",
      },

      signature: {
        signed: false,
      },

      payload: {
        category:
          blueprint.category,

        extractionConfig:
          blueprint.blueprint,
      },
    };
  }
}