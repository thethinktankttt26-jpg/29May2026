import {
  AiLearningRequest,
} from "./aiLearningTypes";

import {
  AiLearningEngineResult,
} from "./aiLearningEngineTypes";

import {
  AiProvider,
} from "./aiProvider";

import {
  extractionConfigToBlueprintCandidate,
} from "./adapters/extractionConfigAdapter";

import {
  validateBlueprintCandidate,
} from "../validation/validateBlueprintCandidate";

import {
  approveBlueprintCandidate,
} from "../approval/approveBlueprintCandidate";

import {
  BlueprintRepository,
} from "../repository/blueprintRepository";

import {
  NewBlueprintRecord,
} from "../repository/blueprintRepositoryTypes";

export class AiLearningEngine {

  constructor(

    private readonly provider: AiProvider,

    private readonly repository: BlueprintRepository,

  ) {}

  async learn(
    request: AiLearningRequest
  ): Promise<AiLearningEngineResult> {

    const learning =
      await this.provider.learn(
        request
      );

    console.log(
      "AI LEARNING RESULT:",
      JSON.stringify(
        learning,
        null,
        2
      )
    );

    console.log(
      "EXTRACTION CONFIG:",
      JSON.stringify(
        learning.extractionConfig,
        null,
        2
      )
    );

    if (
      !learning.extractionConfig ||
      !learning.extractionConfig.fields
    ) {
      throw new Error(
        "AI provider returned an invalid ExtractionConfig."
      );
    }

    const candidate =
      extractionConfigToBlueprintCandidate(
        request.retailer,
        request.category,
        learning.extractionConfig
      );

    const validation =
      validateBlueprintCandidate(
        candidate
      );

    const approval =
      approveBlueprintCandidate(
        validation
      );

    const blueprint: NewBlueprintRecord = {

      retailerId:
        request.retailer,

      category:
        request.category,

      status:
        approval.approved
          ? "ACTIVE"
          : "UNDER_REVIEW",

      confidence:
        learning.confidence,

      evidence: {

        representatives:
          request.representatives,

        reducedHtml:
          request.reducedHtml,

      },

      blueprint:
        learning.extractionConfig,

      extractionConfig:
        learning.extractionConfig,

      createdBy: "AI",

      notes: null,

      createdAt:
        new Date(),

      activatedAt:
        approval.approved
          ? new Date()
          : null,

      archivedAt: null,

    };

    const record =
      await this.repository.save(
        blueprint
      );

    if (
      approval.decision === "APPROVED"
    ) {

      await this.repository.activate(
        record.id
      );

    } else if (
      approval.decision === "REJECTED"
    ) {

      await this.repository.reject(
        record.id
      );

    }

    return {

      extractionConfig:
        learning.extractionConfig,

      validation,

      approval,

      confidence:
        learning.confidence,

      model:
        learning.model,

      saved: true,

      version:
        record.version,

    };

  }

}