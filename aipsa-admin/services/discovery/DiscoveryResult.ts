import {
  RetailerBlueprint,
} from "./blueprint/buildBlueprint";

import {
  ProductDiscoveryResult,
} from "./products/discoverProducts";

export interface CategoryProductDiscovery {

  categoryUrl: string;

  discovery:
    ProductDiscoveryResult;

}

export interface DiscoveryResult {

  blueprint:
    RetailerBlueprint;

  productDiscovery:
    CategoryProductDiscovery[];

}