export const RETAILER_FAILURE_THRESHOLD = 3;
export const RETAILER_RETRY_COUNT = 3;
export const RETAILER_RETRY_DELAY_MS = 2000;

export async function waitForRetailerRetry(): Promise<void> {
  await new Promise((resolve) =>
    setTimeout(
      resolve,
      RETAILER_RETRY_DELAY_MS,
    ),
  );
}