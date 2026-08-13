import {
  BlueprintRecord,
} from "../../extraction/repository/blueprintRepositoryTypes";

import {
  RuntimePackage,
} from "../contracts/runtimePackage";

import {
  RuntimePackageCompiler,
} from "../compiler/runtimePackageCompiler";

import {
  RuntimePackageBuilder,
} from "./runtimePackageBuilder";

export class DefaultRuntimePackageBuilder
  implements RuntimePackageBuilder
{
  constructor(
    private readonly compiler:
      RuntimePackageCompiler
  ) {}

  build(
    blueprint: BlueprintRecord
  ): RuntimePackage {
    return this.compiler.compile(
      blueprint
    );
  }
}