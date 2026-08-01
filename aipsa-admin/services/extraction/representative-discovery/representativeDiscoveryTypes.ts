import {
  DiscoveredProduct,
} from "../representative-selection/representativeProductTypes";

export interface RepresentativeDiscoveryRequest {

  retailerId: string;

  category: string;

  productUrls: string[];

}

export interface RepresentativeDiscoveryResult {

  retailerId: string;

  category: string;

  discovered:
    DiscoveredProduct[];

}