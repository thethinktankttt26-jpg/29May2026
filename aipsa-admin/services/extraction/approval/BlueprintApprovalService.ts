import {
  BlueprintApprovalOrchestrator,
} from "./BlueprintApprovalOrchestrator";

import {
  SupabaseBlueprintRepository,
} from "../repository/supabaseBlueprintRepository";

import {
  mapBlueprintReview,
} from "../query/blueprintReviewMapper";

import {
  BlueprintReview,
} from "../query/blueprintReviewTypes";

export async function approveBlueprint(
  blueprintId: string
): Promise<BlueprintReview> {

  const repository =
    new SupabaseBlueprintRepository();

  const orchestrator =
    new BlueprintApprovalOrchestrator(
      repository
    );

  const blueprint =
    await orchestrator.approve(
      blueprintId
    );

  return mapBlueprintReview(
    blueprint
  );

}