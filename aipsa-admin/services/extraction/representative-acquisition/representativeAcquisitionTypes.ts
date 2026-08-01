import {
  RepresentativeProduct,
} from "../representative-selection/representativeProductTypes";

export interface RepresentativeAcquisitionRequest {

  representatives:
    RepresentativeProduct[];

}

export interface RepresentativePage {

  url: string;

  html: string;

}

export interface RepresentativeAcquisitionResult {

  pages:
    RepresentativePage[];

}