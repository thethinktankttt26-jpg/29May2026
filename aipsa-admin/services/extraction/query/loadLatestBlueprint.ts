import {
  SupabaseBlueprintRepository,
} from "../repository/supabaseBlueprintRepository";

import {
  BlueprintRecord,
} from "../repository/blueprintRepositoryTypes";

export async function loadLatestBlueprint(
  retailerId: string,
  category: string
): Promise<BlueprintRecord | null> {

  const repository =
    new SupabaseBlueprintRepository();

  return repository.getLatest(
    retailerId,
    category
  );

}