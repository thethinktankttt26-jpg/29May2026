import { RuntimePackage } from "../contracts/runtimePackage";
import { RuntimePackageCompiler } from "./runtimePackageCompiler";

export class DefaultRuntimePackageCompiler
  implements RuntimePackageCompiler
{
  compile(blueprint: unknown): RuntimePackage {
    return {
      metadata: {
        retailerId: "",
        retailerName: "",

        blueprintId: "",
        blueprintVersion: "",

        compiledAt: new Date(),
      },

      version: {
        runtimeVersion: "1.0.0",
        compatibilityVersion: "1.0.0",
      },

      signature: {
        signed: false,
      },

      payload: blueprint,
    };
  }
}