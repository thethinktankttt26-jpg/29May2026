import { RuntimeDeploymentStatus } from "./runtimeDeploymentStatus";

export interface RuntimeDeploymentManifest {
  retailerId: string;

  blueprintVersion: string;

  runtimeVersion: string;

  publishedBy: string;

  publishedAt: Date;

  status: RuntimeDeploymentStatus;

  checksum?: string;

  compatibilityVersion: string;
}