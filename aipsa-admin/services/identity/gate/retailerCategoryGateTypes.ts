export type AipsaApprovedCategory =
  | "Clothing"
  | "Footwear"
  | "Accessories"
  | "Home";

export interface RetailerCategoryGateRequest {
  retailerName: string;
  category: string;
}

export interface RetailerCategoryGateResult {
  approved: boolean;
  retailerId: string;
  category: string;
}
