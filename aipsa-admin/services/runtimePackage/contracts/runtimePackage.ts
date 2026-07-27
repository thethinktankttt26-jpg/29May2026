import { RuntimePackageMetadata } from "./runtimePackageMetadata";
import { RuntimePackageVersion } from "./runtimePackageVersion";
import { RuntimePackageSignature } from "./runtimePackageSignature";

export interface RuntimePackage {
  metadata: RuntimePackageMetadata;
  version: RuntimePackageVersion;
  signature: RuntimePackageSignature;

  payload: unknown;
}