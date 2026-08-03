import {
  DiscoveryEngine,
} from "../../discovery";

import {
  BlueprintGenerationPipeline,
} from "../../extraction/blueprint-generation";

import {
  acquireProductPage,
} from "../../extraction/acquisition/acquireProductPage";

import {
  reduceProductPage,
} from "../../extraction/reduction/reduceProductPage";

import {
  OnboardingSessionService,
} from "../session/OnboardingSessionService";

import {
  RuntimeConfigurationService,
} from "../runtime/RuntimeConfigurationService";

import {
  RuntimeActivationService,
} from "../runtime/RuntimeActivationService";

import {
  activateRetailer,
  loadRetailers,
} from "../../retailers/retailerService";

import {
  extractProductMetadata,
} from "../../extraction/product-metadata/extractProductMetadata";

import {
  DiscoveredProduct,
} from "../../extraction/representative-selection/representativeProductTypes";

import {
  RepresentativeSelectionEngine,
} from "../../extraction/representative-selection/representativeSelectionEngine";

import {
  buildOnboardingInput,
} from "../../extraction/onboarding/buildOnboardingInput";

export class OnboardingPipeline {

 constructor(

  private readonly discoveryEngine: DiscoveryEngine,

  private readonly blueprintGenerationPipeline: BlueprintGenerationPipeline,

  private readonly onboardingSessionService: OnboardingSessionService,

  private readonly runtimeConfigurationService: RuntimeConfigurationService,

  private readonly runtimeActivationService: RuntimeActivationService,

) {}

  async execute(
    retailerId: string,
    homepageUrl: string,
  ): Promise<void> {

    const session =
  await this.onboardingSessionService.start(
    retailerId
  );

void session;

try {

  const discoveryResult =
    await this.discoveryEngine.execute({

      retailerId,

      homepageUrl,

    });

    const representativeSelection =
  new RepresentativeSelectionEngine();

  for (const category of discoveryResult.productDiscovery) {

    if (
      category.discovery.status !== "SUCCESS" ||
      category.discovery.products.length === 0
    ) {
      continue;
    }

   const discoveredProducts: DiscoveredProduct[] = [];

for (const productUrl of category.discovery.products) {

  const acquisition =
    await acquireProductPage(
      productUrl
    );

  if (
    acquisition.status !== "SUCCESS" ||
    !acquisition.html
  ) {
    continue;
  }

const reduction =
  reduceProductPage(
    acquisition.html
  );

discoveredProducts.push(

  extractProductMetadata({

    category:
      category.categoryUrl,

    url:
      productUrl,

    html:
      acquisition.html,

    reducedHtml:
      reduction.html,

  })

);

}

if (
  discoveredProducts.length === 0
) {
  continue;
}

const representatives =
  representativeSelection.select(

    retailerId,

    category.categoryUrl,

    discoveredProducts,

  );

  console.log(
  "DISCOVERED PRODUCTS:",
  discoveredProducts.length
);

console.log(
  "REPRESENTATIVES:",
  JSON.stringify(
    representatives,
    null,
    2
  )
);

if (
  representatives.products.length === 0
) {
  continue;
}

const firstRepresentative =
  representatives.products[0];

if (
  !firstRepresentative.reducedHtml
) {
  continue;
}

const onboardingInput =
  await buildOnboardingInput(

    retailerId,

    category.categoryUrl,

    representatives,

  );

  console.log(
  "ONBOARDING INPUT:",
  JSON.stringify(
    onboardingInput,
    null,
    2
  )
);

await this.blueprintGenerationPipeline.generate(
  onboardingInput
);

    const runtime =
  await this.runtimeConfigurationService.generate(

    retailerId,

    category.categoryUrl,

  );

const runtimeSession =
  this.runtimeActivationService.activate(
    runtime
  );

void runtimeSession;

  }

const retailers =
  await loadRetailers();

const retailer =
  retailers.find(
    retailer => retailer.id === retailerId
  );

if (!retailer) {
  throw new Error(
    `Retailer '${retailerId}' not found.`
  );
}

await activateRetailer(
  retailer
);

  await this.onboardingSessionService.complete(
    session
  );

} catch (error) {

  await this.onboardingSessionService.fail(
    session
  );

  throw error;

}

  }

}