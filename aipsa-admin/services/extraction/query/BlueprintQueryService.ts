import {
  SupabaseBlueprintRepository,
} from "../repository/supabaseBlueprintRepository";

export async function loadLatestBlueprint(
  retailerId: string,
  category: string
) {

  const repository =
    new SupabaseBlueprintRepository();

return repository.getLatest(
  retailerId,
  category
);

}

export async function loadActiveBlueprint(
  retailerId: string,
  category: string
) {

  const repository =
    new SupabaseBlueprintRepository();

  return repository.getActive(
    retailerId,
    category
  );

}