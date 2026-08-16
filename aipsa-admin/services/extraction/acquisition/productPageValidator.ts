export interface ProductPageValidationResult {

  valid: boolean;

  reason: string | null;

}

export function validateProductPage(
  html: string
): ProductPageValidationResult {

  const lower =
    html.toLowerCase();

  if (
    lower.includes("access denied")
  ) {

    return {

      valid: false,

      reason: "Access Denied",

    };

  }

  if (
    lower.includes("sec-if-cpt-container")
  ) {

    return {

      valid: false,

      reason:
        "Security Challenge",

    };

  }

  if (
    lower.includes("/u3me-") ||
    lower.includes("bm-verify") ||
    lower.includes("/interstitial/") ||
    lower.includes("triggerinterstitialchallenge") ||
    lower.includes("/_sec/verify?provider=interstitial")
  ) {

    return {

      valid: false,

      reason:
        "Akamai Challenge",

    };

  }

  if (
    !lower.includes("<title")
  ) {

    return {

      valid: false,

      reason:
        "Missing HTML Title",

    };

  }

  return {

    valid: true,

    reason: null,

  };

}