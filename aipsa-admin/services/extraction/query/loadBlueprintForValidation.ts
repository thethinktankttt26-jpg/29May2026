import {
  SupabaseBlueprintRepository,
} from "../repository/supabaseBlueprintRepository";

export async function loadBlueprintForValidation(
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