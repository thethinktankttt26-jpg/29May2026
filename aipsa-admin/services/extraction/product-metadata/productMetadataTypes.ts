import {
  DiscoveredProduct,
} from "../representative-selection/representativeProductTypes";

export interface ProductMetadataRequest {

  category: string;

  url: string;

  html: string;

  reducedHtml: string;

}

export type ProductMetadataResult =
  DiscoveredProduct;