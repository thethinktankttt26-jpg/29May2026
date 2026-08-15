import {
  BlueprintRepository,
} from "../repository/blueprintRepository";

import {
  BlueprintRecord,
} from "../repository/blueprintRepositoryTypes";

import {
  validateBlueprint,
} from "@/services/validation/validateBlueprint";

export class BlueprintApprovalOrchestrator {

  constructor(
    private readonly repository: BlueprintRepository,
  ) {}

  async approve(
    blueprintId: string
  ): Promise<BlueprintRecord> {

 const blueprint =
  await this.repository.getById(
    blueprintId
  );

if (!blueprint) {
  throw new Error(
    "Blueprint not found."
  );
}

if (blueprint.status !== "UNDER_REVIEW") {
  throw new Error(
    `Blueprint cannot be approved because its status is '${blueprint.status}'.`
  );
}

const validation =
  validateBlueprint(
    blueprint
  );

if (!validation.valid) {
  throw new Error(
    `Blueprint validation failed: ${validation.errors.join("; ")}`
  );
}

const history =
  await this.repository.getHistory(
    blueprint.retailerId,
    blueprint.category
  );

    const reviewCandidates =
  history.filter(
    item =>
      item.status === "UNDER_REVIEW" &&
      item.id !== blueprint.id
  );

for (const candidate of reviewCandidates) {

  await this.repository.reject(
    candidate.id
  );

}

    const active =
      history.find(
        item =>
          item.status === "ACTIVE"
      );

    if (
      active &&
      active.id !== blueprint.id
    ) {
      await this.repository.archive(
        active.id
      );
    }

    await this.repository.activate(
      blueprint.id
    );

    const updated =
      await this.repository.getById(
        blueprint.id
      );

    if (!updated) {
      throw new Error(
        "Failed to reload blueprint."
      );
    }

    return updated;

  }

  async archive(
    blueprintId: string
  ): Promise<void> {

    await this.repository.archive(
      blueprintId
    );

  }

}