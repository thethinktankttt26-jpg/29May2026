import {
  RuntimePackage,
} from "../contracts/runtimePackage";

export type RuntimePackageStatus =
  | "ACTIVE"
  | "ARCHIVED";

export interface NewRuntimePackageRecord {

  retailerId: string;

  runtimeVersion: string;

  runtimePackage: RuntimePackage;

  status: RuntimePackageStatus;

  publishedAt: Date;

  archivedAt: Date | null;

}

export interface RuntimePackageRecord
  extends NewRuntimePackageRecord {

  id: string;

}