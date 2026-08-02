import {
  BlueprintRecord,
} from "../repository/blueprintRepositoryTypes";

export function mapBlueprintHistory(
  blueprints: BlueprintRecord[]
) {

  return blueprints.map(
    blueprint => ({

      id: blueprint.id,

      version: blueprint.version,

      status: blueprint.status,

      confidence:
        blueprint.confidence,

      createdAt:
        blueprint.createdAt,

      activatedAt:
        blueprint.activatedAt,

      archivedAt:
        blueprint.archivedAt,

    })
  );

}