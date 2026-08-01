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
      "DEFAULT"
    );

  if (history.length === 0) {
    return null;
  }

  return history[0];

}