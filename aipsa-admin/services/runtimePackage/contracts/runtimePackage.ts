import { RuntimePackageMetadata } from "./runtimePackageMetadata";
import { RuntimePackageVersion } from "./runtimePackageVersion";
import { RuntimePackageSignature } from "./runtimePackageSignature";

import {
  ExtractionConfigV1,
} from "../../extraction/contracts/extractionConfigV1";

export interface RuntimePackagePayload {

  category: string;

  extractionConfig: ExtractionConfigV1;

}

export interface RuntimePackage {

  metadata: RuntimePackageMetadata;

  version: RuntimePackageVersion;

  signature: RuntimePackageSignature;

  payload: RuntimePackagePayload;

}