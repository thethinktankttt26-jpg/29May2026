import { RuntimePackage } from "../contracts/runtimePackage";

export interface RuntimePackageBuilder {
  build(blueprint: unknown): RuntimePackage;
}