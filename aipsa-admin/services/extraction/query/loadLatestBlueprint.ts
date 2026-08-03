import {
  SupabaseBlueprintRepository,
} from "../repository/supabaseBlueprintRepository";

import {
  BlueprintRecord,
} from "../repository/blueprintRepositoryTypes";

export async function loadLatestBlueprint(
  retailerId: string
): Promise<BlueprintRecord | null> {

  const repository =
    new SupabaseBlueprintRepository();

  const history =
    await repository.getHistory(
      retailerId,
      "/"
    );

  if (history.length > 0) {
    return history[0];
  }

  // Fallback for any category (temporary during onboarding)
  const latest =
    await repository.getLatest(
      retailerId
    );

  return latest;

}