export interface CategoryCandidate {

  category: string;

  url: string;

}

export interface CategoryMappingRequest {

  retailerId: string;

  configuredCategories:
    string[];

  discoveredCategories:
    CategoryCandidate[];

}

export interface CategoryMatch {

  configuredCategory: string;

  retailerCategory: string;

  retailerUrl: string;

  confidence: number;

}

export interface CategoryMappingResult {

  matches:
    CategoryMatch[];

}