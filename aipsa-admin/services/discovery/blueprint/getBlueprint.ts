export async function getBlueprint(
  retailerId: string
) {

  const response =
    await fetch(
      `/api/blueprints/${retailerId}/review`,
      {
        cache: "no-store",
      }
    );

  const result =
    await response.json();

  if (!response.ok) {
    throw new Error(
      result.error ??
      "Failed to load blueprint."
    );
  }

  return result.blueprint;

}