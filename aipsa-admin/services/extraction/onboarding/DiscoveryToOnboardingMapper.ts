import {
  ClassifiedLinks,
} from "@/services/discovery/crawler/classifyLinks";

import {
  buildRepresentativeSet,
} from "../representative-selection/buildRepresentativeSet";

import {
  RepresentativeProductSet,
} from "../representative-selection/representativeProductTypes";

export async function mapDiscoveryToOnboarding(

  retailerId: string,

  category: string,

  classified: ClassifiedLinks,

): Promise<RepresentativeProductSet> {

  return buildRepresentativeSet(

    retailerId,

    category,

    classified.products,

  );

}