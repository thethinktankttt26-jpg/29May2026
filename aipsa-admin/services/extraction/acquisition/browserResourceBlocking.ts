import { Page } from "playwright";

const BLOCKED_RESOURCE_TYPES = new Set([
  "image",
  "media",
  "font",
]);

const BLOCKED_HOST_PATTERNS = [
  "google-analytics.com",
  "googletagmanager.com",
  "doubleclick.net",
  "googlesyndication.com",
  "googleadservices.com",
  "facebook.net",
  "connect.facebook.net",
  "clarity.ms",
  "hotjar.com",
  "segment.io",
  "segment.com",
  "mixpanel.com",
];

export async function enableMonitoringResourceBlocking(
  page: Page,
): Promise<void> {

  await page.route("**/*", async route => {

    const request =
      route.request();

    const resourceType =
      request.resourceType();

    const url =
      request.url().toLowerCase();

    /*
     * Heavy visual/media resources are never
     * required by the monitoring extractor.
     */
    if (
      BLOCKED_RESOURCE_TYPES.has(
        resourceType
      )
    ) {
      await route.abort();
      return;
    }

    /*
     * Block known third-party analytics,
     * advertising and tracking hosts.
     *
     * Do NOT block JavaScript globally.
     * Do NOT block XHR/fetch globally.
     * Retailer APIs may be required for extraction.
     */
    const blockedThirdPartyHost =
      BLOCKED_HOST_PATTERNS.some(
        pattern =>
          url.includes(pattern)
      );

    if (blockedThirdPartyHost) {
      await route.abort();
      return;
    }

    await route.continue();
  });
}