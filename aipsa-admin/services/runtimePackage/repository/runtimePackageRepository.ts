import {
  NewRuntimePackageRecord,
  RuntimePackageRecord,
} from "./runtimePackageRepositoryTypes";

export interface RuntimePackageRepository {

  save(
    runtimePackage: NewRuntimePackageRecord
  ): Promise<string>;

  findLatest(
    retailerId: string
  ): Promise<RuntimePackageRecord | undefined>;

  findByVersion(
    retailerId: string,
    runtimeVersion: string
  ): Promise<RuntimePackageRecord | undefined>;

  list(
    retailerId: string
  ): Promise<RuntimePackageRecord[]>;

}