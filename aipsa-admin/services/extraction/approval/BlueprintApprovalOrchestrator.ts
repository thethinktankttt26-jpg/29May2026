import {
  BlueprintRepository,
} from "../repository/blueprintRepository";

export class BlueprintApprovalOrchestrator {

  constructor(
    private readonly repository: BlueprintRepository,
  ) {}

  async approve(
    blueprintId: string
  ): Promise<void> {

    await this.repository.activate(
      blueprintId
    );

  }

  async archive(
    blueprintId: string
  ): Promise<void> {

    await this.repository.archive(
      blueprintId
    );

  }

}