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

  import {
    compileBlueprint,
  } from "../runtime/runtimeCompiler";

  import {
    RuntimeExecutor,
  } from "../runtime/runtimeExecutor";

  import {
    MultiProductValidator,
  } from "../multi-product-validation/multiProductValidator";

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

      const representatives =
    request.representatives;

  let representativeValidationPassed =
    false;

  if (
    representatives &&
    representatives.products.length === 10
  ) {
    const executor =
      new RuntimeExecutor();

    const compiledBlueprint =
      compileBlueprint(
        learning.extractionConfig
      );

    const products = [];

    for (
      const representative
      of representatives.products
    ) {
      if (!representative.reducedHtml) {
        continue;
      }

      const extracted =
        executor.execute(
          compiledBlueprint,
          representative.reducedHtml
        );

      products.push({
        url:
          representative.url,

        extracted,
      });
    }

    const multiProductValidation =
      new MultiProductValidator().validate(
        products
      );

    representativeValidationPassed =
      multiProductValidation.totalProducts === 10 &&
      multiProductValidation.successfulProducts === 10;
  }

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
  "UNDER_REVIEW",

      confidence:
    validation.status === "READY" &&
    representativeValidationPassed
      ? 1
      : 0,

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
    null,

        archivedAt: null,

      };

      const record =
        await this.repository.save(
          blueprint
        );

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