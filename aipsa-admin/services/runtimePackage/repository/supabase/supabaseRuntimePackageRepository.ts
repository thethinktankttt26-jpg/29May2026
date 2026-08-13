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

    const { data, error } =
      await supabase
        .from("runtime_packages")
        .insert({
          retailer_id:
            runtimePackage.retailerId,

          runtime_version:
            runtimePackage.runtimeVersion,

          runtime_package:
            runtimePackage.runtimePackage,

          status:
            runtimePackage.status,

          published_at:
            runtimePackage.publishedAt,

          archived_at:
            runtimePackage.archivedAt,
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

    const { data, error } =
      await supabase
        .from("runtime_packages")
        .select("*")
        .eq(
          "retailer_id",
          retailerId
        )
        .order(
          "published_at",
          {
            ascending: false,
          }
        )
        .limit(1)
        .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return undefined;
    }

    return {
      id: data.id,

      retailerId:
        data.retailer_id,

      runtimeVersion:
        data.runtime_version,

      runtimePackage:
        data.runtime_package,

      status:
        data.status,

      publishedAt:
        new Date(data.published_at),

      archivedAt:
        data.archived_at
          ? new Date(data.archived_at)
          : null,
    };
  }

  async findByVersion(
    retailerId: string,
    runtimeVersion: string
  ): Promise<RuntimePackageRecord | undefined> {

    const { data, error } =
      await supabase
        .from("runtime_packages")
        .select("*")
        .eq(
          "retailer_id",
          retailerId
        )
        .eq(
          "runtime_version",
          runtimeVersion
        )
        .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return undefined;
    }

    return {
      id: data.id,

      retailerId:
        data.retailer_id,

      runtimeVersion:
        data.runtime_version,

      runtimePackage:
        data.runtime_package,

      status:
        data.status,

      publishedAt:
        new Date(data.published_at),

      archivedAt:
        data.archived_at
          ? new Date(data.archived_at)
          : null,
    };
  }

  async list(
    retailerId: string
  ): Promise<RuntimePackageRecord[]> {

    const { data, error } =
      await supabase
        .from("runtime_packages")
        .select("*")
        .eq(
          "retailer_id",
          retailerId
        )
        .order(
          "published_at",
          {
            ascending: false,
          }
        );

    if (error) {
      throw error;
    }

    return (data ?? []).map(
      item => ({
        id: item.id,

        retailerId:
          item.retailer_id,

        runtimeVersion:
          item.runtime_version,

        runtimePackage:
          item.runtime_package,

        status:
          item.status,

        publishedAt:
          new Date(item.published_at),

        archivedAt:
          item.archived_at
            ? new Date(item.archived_at)
            : null,
      })
    );
  }

}