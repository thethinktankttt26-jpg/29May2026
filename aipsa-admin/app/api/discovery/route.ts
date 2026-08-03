import { NextResponse } from "next/server";

import {
  OnboardingService,
} from "../../../services/extraction/onboarding/OnboardingService";

import {
  DiscoveryEngine,
} from "../../../services/discovery/DiscoveryEngine";

import {
  buildRepresentativeSet,
} from "../../../services/extraction/representative-selection/buildRepresentativeSet";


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

const discovery =
  new DiscoveryEngine();

const result =
  await discovery.execute({

    retailerId,

    homepageUrl: url,

  });

console.log(
  "DISCOVERY RESULT:",
  JSON.stringify(
    result.productDiscovery,
    null,
    2
  )
);

const onboarding =
  new OnboardingService();

for (const category of result.productDiscovery) {

  if (
    category.discovery.status !== "SUCCESS"
  ) {
    continue;
  }

  if (
    category.discovery.products.length === 0
  ) {
    continue;
  }

  const representatives =
    await buildRepresentativeSet(

      retailerId,

      category.categoryUrl,

      category.discovery.products,

    );

  await onboarding.onboard({

    retailerId,

    category:
      category.categoryUrl,

    representatives,

  });

}

return NextResponse.json({

    success: true,

  productDiscovery:
  result.productDiscovery,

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