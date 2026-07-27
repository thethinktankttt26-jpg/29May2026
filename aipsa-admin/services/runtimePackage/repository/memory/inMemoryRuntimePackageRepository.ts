import {
  NewRuntimePackageRecord,
  RuntimePackageRecord,
} from "../runtimePackageRepositoryTypes";

import {
  RuntimePackageRepository,
} from "../runtimePackageRepository";

export class InMemoryRuntimePackageRepository
  implements RuntimePackageRepository {

  private readonly packages =
    new Map<string, RuntimePackageRecord[]>();

  async save(
    runtimePackage: NewRuntimePackageRecord
  ): Promise<string> {

    const retailerId =
      runtimePackage.retailerId;

    const existing =
      this.packages.get(retailerId) ?? [];

    const record: RuntimePackageRecord = {
      id: crypto.randomUUID(),
      ...runtimePackage,
    };

    existing.push(record);

    this.packages.set(
      retailerId,
      existing
    );

    return record.id;

  }

  async findLatest(
    retailerId: string
  ): Promise<RuntimePackageRecord | undefined> {

    const packages =
      this.packages.get(retailerId);

    return packages?.at(-1);

  }

  async findByVersion(
    retailerId: string,
    runtimeVersion: string
  ): Promise<RuntimePackageRecord | undefined> {

    const packages =
      this.packages.get(retailerId) ?? [];

    return packages.find(
      (pkg) =>
        pkg.runtimeVersion === runtimeVersion
    );

  }

  async list(
    retailerId: string
  ): Promise<RuntimePackageRecord[]> {

    return this.packages.get(retailerId) ?? [];

  }

}