import {
  loadRetailers,
} from "@/services/retailers/retailerService";

import {
  AipsaApprovedCategory,
  RetailerCategoryGateRequest,
  RetailerCategoryGateResult,
} from "./retailerCategoryGateTypes";

import {
  loadActiveBlueprint,
} from "@/services/extraction/query/BlueprintQueryService";

const APPROVED_CATEGORIES: readonly AipsaApprovedCategory[] = [
  "Clothing",
  "Footwear",
  "Accessories",
  "Home",
];

function normalizeCategory(
  category: string,
): AipsaApprovedCategory | null {

  const normalized =
    category
      .trim()
      .toLowerCase();

  if (
    [
      "clothing",
      "dresses",
    ].includes(normalized)
  ) {
    return "Clothing";
  }

  if (
    normalized === "footwear"
  ) {
    return "Footwear";
  }

  if (
    normalized === "accessories"
  ) {
    return "Accessories";
  }

  if (
    normalized === "home"
  ) {
    return "Home";
  }

  return null;

}

export async function checkRetailerCategoryGate(
  request: RetailerCategoryGateRequest
): Promise<RetailerCategoryGateResult> {

  const retailers =
    await loadRetailers();

  const retailer =
    retailers.find(
      item =>
        item.retailer_name.trim().toLowerCase() ===
        request.retailerName.trim().toLowerCase()
    );

  if (!retailer) {
    return {
      approved: false,
      retailerId: "",
      category: request.category,
    };
  }

  const normalizedCategory =
    normalizeCategory(
      request.category,
    );

  if (!normalizedCategory) {
    return {
      approved: false,
      retailerId: retailer.id,
      category: request.category,
    };
  }

    const categoryApproved =
    APPROVED_CATEGORIES.includes(
      normalizedCategory,
    );

  if (
    !categoryApproved ||
    retailer.is_active !== true
  ) {
    return {
      approved: false,
      retailerId: retailer.id,
      category: normalizedCategory,
    };
  }

  const activeBlueprint =
    await loadActiveBlueprint(
      retailer.id,
      normalizedCategory,
    );

  const approved =
    activeBlueprint !== null;

  return {
    approved,
    retailerId: retailer.id,
    category: normalizedCategory,
  };

}