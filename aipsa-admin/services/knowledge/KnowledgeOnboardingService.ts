import {
  SupabaseRetailerKnowledgeRepository,
} from "./supabaseRetailerKnowledgeRepository";

import {
  KnowledgeProductDiscoveryService,
} from "./knowledgeProductDiscoveryService";

import {
  buildRepresentativePages,
} from "../extraction/representative-acquisition/buildRepresentativePages";

import {
  reduceRepresentativePages,
} from "../extraction/representative-reduction/reduceRepresentativePages";

import {
  buildOnboardingInput,
} from "../extraction/onboarding/buildOnboardingInput";

import {
  BlueprintGenerationPipeline,
} from "../extraction/blueprint-generation/blueprintGenerationPipeline";

import {
  AiLearningEngine,
} from "../extraction/ai/aiLearningEngine";

import {
  GeminiProvider,
} from "../extraction/ai/geminiProvider";

import {
  SupabaseBlueprintRepository,
} from "../extraction/repository/supabaseBlueprintRepository";


export class KnowledgeOnboardingService {

  private readonly repository =
    new SupabaseRetailerKnowledgeRepository();

  private readonly productDiscovery =
    new KnowledgeProductDiscoveryService();

  private readonly blueprintPipeline =
  new BlueprintGenerationPipeline(

    new AiLearningEngine(

      new GeminiProvider(),

      new SupabaseBlueprintRepository(),

    ),

  );


  constructor() {}

  async validate(
  retailerId: string,
  category: string,
): Promise<void> {

    const knowledge =

      await this.repository.getActiveByRetailer(

        retailerId,

      );

    console.log(

      "ACTIVE KNOWLEDGE:",

      knowledge.length,

    );

console.log(
  "VALIDATING:",
  category
);

const categoryKnowledge =
  knowledge.filter(
    item =>
      item.canonicalCategory ===
      category
  );

if (categoryKnowledge.length === 0) {

  throw new Error(
    `No active knowledge found for category '${category}'.`
  );

}

  const representatives =
    await this.productDiscovery.discover(

      retailerId,

      categoryKnowledge,

    );

   const acquisition =
    await buildRepresentativePages(

      representatives,

    );

  console.log(
    "Representative Pages:",
    acquisition.pages.length,
  );

const onboardingInput =
  await buildOnboardingInput(

    retailerId,

    category,

    representatives,

  );

console.log(
  "ONBOARDING INPUT READY",
  {

    category,

    reducedHtmlLength:
      onboardingInput.reducedHtml.length,

    representatives:
      onboardingInput.representatives?.products.length ?? 0,

  },
);

const blueprint =
  await this.blueprintPipeline.generate(

    onboardingInput,

  );

console.log(

  "BLUEPRINT GENERATED",

  {

    category: category,

    confidence:
      blueprint.confidence,

  },

);

}

  }
