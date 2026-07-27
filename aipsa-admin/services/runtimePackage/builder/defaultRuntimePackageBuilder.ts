import { RuntimePackage } from "../contracts/runtimePackage";
import { RuntimePackageCompiler } from "../compiler/runtimePackageCompiler";
import { RuntimePackageBuilder } from "./runtimePackageBuilder";

export class DefaultRuntimePackageBuilder
  implements RuntimePackageBuilder
{
  constructor(
    private readonly compiler: RuntimePackageCompiler
  ) {}

  build(blueprint: unknown): RuntimePackage {
    return this.compiler.compile(blueprint);
  }
}