import { NextResponse } from "next/server";

import {
  OnboardingService,
} from "../../../services/extraction/onboarding/OnboardingService";

import {
  buildRepresentativeSet,
} from "../../../services/extraction/representative-selection/buildRepresentativeSet";

import {
  loadActiveKnowledge,
} from "../../../services/knowledge/loadActiveKnowledge";

import {
  discoverProducts,
} from "../../../services/discovery/products/discoverProducts";


    export async function POST(request: Request) {

    try {

        const body = await request.json();

        const { url, retailerId, version } = body;


        const response = await fetch(url, {
    redirect: "follow",
    headers: {
        "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36",
        "Accept":
        "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
        "Accept-Language": "en-GB,en;q=0.9",
        "Cache-Control": "no-cache",
        "Pragma": "no-cache",
    },
    });
        if (!response.ok) {

    console.log("Status:", response.status);
    console.log("Status Text:", response.statusText);

    return NextResponse.json(
        {
        error: `Retailer returned ${response.status}`,
        },
        {
        status: 500,
        }
    );

    }

const knowledge =
  await loadActiveKnowledge(
    retailerId
  );

const onboarding =
  new OnboardingService();

const productDiscovery = [];

for (const item of knowledge) {

  const discovery =
    await discoverProducts(
      item.representativeUrl
    );

  productDiscovery.push({

    categoryUrl:
      item.representativeUrl,

    discovery,

  });

  if (
    discovery.status !== "SUCCESS"
  ) {
    continue;
  }

  if (
    discovery.products.length === 0
  ) {
    continue;
  }

  const representatives =
    await buildRepresentativeSet(

      retailerId,

      item.canonicalCategory,

      discovery.products,

    );

  await onboarding.onboard({

    retailerId,

    category:
      item.canonicalCategory,

    representatives,

  });

}

return NextResponse.json({

  success: true,

  productDiscovery,

});

 } catch (error) {

  console.error("FULL ERROR:", error);

  return NextResponse.json(
    {
      error,
    },
    {
      status: 500,
    }
  );

}


}