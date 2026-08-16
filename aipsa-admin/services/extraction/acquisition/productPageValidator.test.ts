import {
  validateProductPage,
} from "./productPageValidator";

function assert(
  condition: boolean,
  message: string,
) {
  if (!condition) {
    throw new Error(message);
  }
}

function runTest() {

  const securityChallenge =
  validateProductPage(
    "<html><body><div class=\"sec-if-cpt-container\">Security Challenge</div></body></html>"
  );

  assert(
    securityChallenge.valid === false,
    "Security Challenge must be invalid."
  );

  assert(
    securityChallenge.reason ===
      "Security Challenge",
    "Security Challenge reason is incorrect."
  );

  const accessDenied =
    validateProductPage(
      "<html><body>Access Denied</body></html>"
    );

  assert(
    accessDenied.valid === false,
    "Access Denied must be invalid."
  );

  assert(
    accessDenied.reason ===
      "Access Denied",
    "Access Denied reason is incorrect."
  );

  const akamaiChallenge =
    validateProductPage(
      "<html><body>/u3me- challenge</body></html>"
    );

  assert(
    akamaiChallenge.valid === false,
    "Akamai Challenge must be invalid."
  );

  assert(
    akamaiChallenge.reason ===
      "Akamai Challenge",
    "Akamai Challenge reason is incorrect."
  );

  const interstitialChallenge =
    validateProductPage(
      `
      <html>
        <head>
          <meta http-equiv="refresh"
            content="5; URL='/uk/en/product?bm-verify=test'" />
          <title>&nbsp;</title>
        </head>
        <body>
          <iframe src="/interstitial/ic.html"></iframe>
          <script>
            function triggerInterstitialChallenge() {}
          </script>
        </body>
      </html>
      `
    );

  assert(
    interstitialChallenge.valid === false,
    "Interstitial challenge must be invalid."
  );

  assert(
    interstitialChallenge.reason ===
      "Akamai Challenge",
    "Interstitial challenge reason is incorrect."
  );

  const validPage =
    validateProductPage(
      "<html><head><title>Product</title></head><body>Product</body></html>"
    );

  assert(
    validPage.valid === true,
    "Valid product page must be valid."
  );

  assert(
    validPage.reason === null,
    "Valid product page must have no validation reason."
  );

  console.log(
    "PRODUCT PAGE VALIDATOR TEST PASSED"
  );
}

runTest();