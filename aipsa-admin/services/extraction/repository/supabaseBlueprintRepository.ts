import {
  BlueprintRepository,
} from "./blueprintRepository";

import {
  BlueprintRecord,
  NewBlueprintRecord,
} from "./blueprintRepositoryTypes";

import {
  supabase,
} from "./supabaseClient";

export class SupabaseBlueprintRepository
  implements BlueprintRepository {

  private async getNextVersion(
    retailerId: string,
    category: string
  ): Promise<number> {

    const { data, error } = await supabase
      .from("extraction_blueprints")
      .select("version")
      .eq("retailer_id", retailerId)
      .eq("category", category)
      .order("version", {
        ascending: false,
      })
      .limit(1)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data?.version
      ? data.version + 1
      : 1;

  }

  async save(
  blueprint: NewBlueprintRecord
): Promise<BlueprintRecord> {

    const version =
      await this.getNextVersion(
        blueprint.retailerId,
        blueprint.category
      );

  const { data, error } = await supabase
  .from("extraction_blueprints")
  .insert({
    retailer_id: blueprint.retailerId,
    category: blueprint.category,
    version,
    status: blueprint.status,
    confidence: blueprint.confidence,

    evidence: blueprint.evidence,

    extraction_config: blueprint.extractionConfig,

    created_by: blueprint.createdBy,
    notes: blueprint.notes,
    created_at: blueprint.createdAt,
    activated_at: blueprint.activatedAt,
    archived_at: blueprint.archivedAt,
  })
  .select()
  .single();

    if (error) {
      throw error;
    }

    return {
  id: data.id,
  retailerId: data.retailer_id,
  category: data.category,
  version: data.version,
  status: data.status,
  confidence: Number(data.confidence),

  blueprint: data.extraction_config,

  extractionConfig: data.extraction_config,

  evidence: data.evidence,

  createdBy: data.created_by,

  notes: data.notes,

  createdAt: new Date(data.created_at),

  activatedAt: data.activated_at
    ? new Date(data.activated_at)
    : null,

  archivedAt: data.archived_at
    ? new Date(data.archived_at)
    : null,
};

  }

async getById(
  blueprintId: string
): Promise<BlueprintRecord | null> {

  const { data, error } = await supabase
    .from("extraction_blueprints")
    .select("*")
    .eq("id", blueprintId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    return null;
  }

  return {
    id: data.id,
    retailerId: data.retailer_id,
    category: data.category,
    version: data.version,
    status: data.status,
    confidence: Number(data.confidence),

    blueprint:
      data.extraction_config,

    extractionConfig:
      data.extraction_config,

    evidence:
      data.evidence,

    createdBy: data.created_by,
    notes: data.notes,
    createdAt: new Date(data.created_at),
    activatedAt: data.activated_at
      ? new Date(data.activated_at)
      : null,
    archivedAt: data.archived_at
      ? new Date(data.archived_at)
      : null,
  };

}

async getLatest(
  retailerId: string,
  category: string
): Promise<BlueprintRecord | null> {

  const { data, error } =
  await supabase
    .from("extraction_blueprints")
    .select("*")
    .eq("retailer_id", retailerId)
    .eq("category", category)
    .order("version", {
      ascending: false,
    })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    return null;
  }

  return {
    id: data.id,
    retailerId: data.retailer_id,
    category: data.category,
    version: data.version,
    status: data.status,
    confidence: Number(data.confidence),

    blueprint:
      data.extraction_config,

    extractionConfig:
      data.extraction_config,

    evidence:
      data.evidence,

    createdBy:
      data.created_by,

    notes:
      data.notes,

    createdAt:
      new Date(data.created_at),

    activatedAt:
      data.activated_at
        ? new Date(data.activated_at)
        : null,

    archivedAt:
      data.archived_at
        ? new Date(data.archived_at)
        : null,
  };

}

  async getActive(
    retailerId: string,
    category: string
  ): Promise<BlueprintRecord | null> {

    const { data, error } = await supabase
      .from("extraction_blueprints")
      .select("*")
      .eq("retailer_id", retailerId)
      .eq("category", category)
      .eq("status", "ACTIVE")
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return null;
    }

    return {
  id: data.id,
  retailerId: data.retailer_id,
  category: data.category,
  version: data.version,
  status: data.status,
  confidence: Number(data.confidence),

  blueprint:
    data.extraction_config,

  extractionConfig:
    data.extraction_config,
      createdBy: data.created_by,
      notes: data.notes,
      createdAt: new Date(data.created_at),
      activatedAt: data.activated_at
        ? new Date(data.activated_at)
        : null,
      archivedAt: data.archived_at
        ? new Date(data.archived_at)
        : null,
    };

  }

  async hasActiveBlueprint(
    retailerId: string
  ): Promise<boolean> {

    const { data, error } = await supabase
      .from("extraction_blueprints")
      .select("id")
      .eq("retailer_id", retailerId)
      .eq("status", "ACTIVE")
      .limit(1)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data !== null;

  }

  async getVersion(
    retailerId: string,
    category: string,
    version: number
  ): Promise<BlueprintRecord | null> {

    const { data, error } = await supabase
      .from("extraction_blueprints")
      .select("*")
      .eq("retailer_id", retailerId)
      .eq("category", category)
      .eq("version", version)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return null;
    }

    return {
      id: data.id,
      retailerId: data.retailer_id,
      category: data.category,
      version: data.version,
      status: data.status,
      confidence: Number(data.confidence),

blueprint:
  data.extraction_config,

extractionConfig:
  data.extraction_config,

createdBy: data.created_by,
      notes: data.notes,
      createdAt: new Date(data.created_at),
      activatedAt: data.activated_at
        ? new Date(data.activated_at)
        : null,
      archivedAt: data.archived_at
        ? new Date(data.archived_at)
        : null,
    };

  }

  async getHistory(
  retailerId: string,
  category: string
): Promise<BlueprintRecord[]> {

  const { data, error } = await supabase
    .from("extraction_blueprints")
    .select("*")
    .eq("retailer_id", retailerId)
    .eq("category", category)
    .order("version", {
      ascending: false,
    });

  if (error) {
    throw error;
  }

  return (data ?? []).map(item => ({
    id: item.id,
    retailerId: item.retailer_id,
    category: item.category,
    version: item.version,
    status: item.status,
    confidence: Number(item.confidence),

    blueprint:
      item.extraction_config,

    extractionConfig:
      item.extraction_config,

    createdBy: item.created_by,
    notes: item.notes,
    createdAt: new Date(item.created_at),
    activatedAt: item.activated_at
      ? new Date(item.activated_at)
      : null,
    archivedAt: item.archived_at
      ? new Date(item.archived_at)
      : null,
  }));

}

  async activate(
  blueprintId: string
): Promise<void> {

  const { error } =
    await supabase
      .from("extraction_blueprints")
      .update({

        status: "ACTIVE",

        activated_at:
          new Date().toISOString(),

      })
      .eq(
        "id",
        blueprintId
      );

  if (error) {
    throw error;
  }

}

 async archive(
  blueprintId: string
): Promise<void> {

  const { error } =
    await supabase
      .from("extraction_blueprints")
      .update({

        status: "ARCHIVED",

        archived_at:
          new Date().toISOString(),

      })
      .eq(
        "id",
        blueprintId
      );

  if (error) {
    throw error;
  }

}

async reject(
  blueprintId: string
): Promise<void> {

  const { error } =
    await supabase
      .from("extraction_blueprints")
      .update({

        status: "REJECTED",

      })
      .eq(
        "id",
        blueprintId
      );

  if (error) {
    throw error;
  }

}

}