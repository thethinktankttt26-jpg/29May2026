import {
  RuntimePackageRepository,
} from "../runtimePackageRepository";

import {
  NewRuntimePackageRecord,
  RuntimePackageRecord,
} from "../runtimePackageRepositoryTypes";

import {
  supabase,
} from "../../../supabase/client";

export class SupabaseRuntimePackageRepository
  implements RuntimePackageRepository {

  async save(
    runtimePackage: NewRuntimePackageRecord
  ): Promise<string> {

    const { data, error } = await supabase
      .from("runtime_packages")
      .insert({
        retailer_id: runtimePackage.retailerId,
        runtime_version: runtimePackage.runtimeVersion,
        runtime_package: runtimePackage.runtimePackage,
        status: runtimePackage.status,
        published_at: runtimePackage.publishedAt,
        archived_at: runtimePackage.archivedAt,
      })
      .select("id")
      .single();

    if (error) {
      throw error;
    }

    return data.id;

  }

  async findLatest(
    retailerId: string
  ): Promise<RuntimePackageRecord | undefined> {

    throw new Error(
      "Not implemented."
    );

  }

  async findByVersion(
    retailerId: string,
    runtimeVersion: string
  ): Promise<RuntimePackageRecord | undefined> {

    throw new Error(
      "Not implemented."
    );

  }

  async list(
    retailerId: string
  ): Promise<RuntimePackageRecord[]> {

    throw new Error(
      "Not implemented."
    );

  }

}