import {
  SupabaseBlueprintRepository,
} from "../repository/supabaseBlueprintRepository";

export async function prepareBlueprintRegeneration(
  retailerId: string,
  category: string
): Promise<number> {

  const repository =
    new SupabaseBlueprintRepository();

  const latest =
  await repository.getLatest(
    retailerId,
    category
  );

  if (!latest) {
    return 1;
  }

  if (
    latest.status === "ACTIVE"
  ) {

    await repository.archive(
      latest.id
    );

  }

  return latest.version + 1;

}