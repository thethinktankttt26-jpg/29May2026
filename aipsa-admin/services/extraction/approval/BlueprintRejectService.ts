import {
  BlueprintApprovalOrchestrator,
} from "./BlueprintApprovalOrchestrator";

import {
  SupabaseBlueprintRepository,
} from "../repository/supabaseBlueprintRepository";

import {
  BlueprintRecord,
} from "../repository/blueprintRepositoryTypes";

export async function rejectBlueprint(
  blueprintId: string
): Promise<BlueprintRecord> {

  const repository =
    new SupabaseBlueprintRepository();

  const blueprint =
    await repository.getById(
      blueprintId
    );

  if (!blueprint) {
    throw new Error(
      "Blueprint not found."
    );
  }

  const orchestrator =
    new BlueprintApprovalOrchestrator(
      repository
    );

  await orchestrator.archive(
    blueprintId
  );

  const updated =
    await repository.getById(
      blueprintId
    );

  if (!updated) {
    throw new Error(
      "Failed to reload blueprint."
    );
  }

  return updated;

}