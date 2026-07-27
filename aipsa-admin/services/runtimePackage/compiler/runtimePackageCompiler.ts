import { RuntimePackage } from "../contracts/runtimePackage";

export interface RuntimePackageCompiler {
  compile(blueprint: unknown): RuntimePackage;
}