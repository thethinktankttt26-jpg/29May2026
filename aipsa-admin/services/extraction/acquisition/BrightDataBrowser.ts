import { chromium, Browser } from "playwright";

let browser: Browser | null = null;

export async function getBrowser(): Promise<Browser> {

if (browser && browser.isConnected()) {
  console.log(
    "BRIGHT DATA: Reusing existing browser"
  );
  return browser;
}

if (browser && !browser.isConnected()) {
  console.log(
    "BRIGHT DATA: Existing browser connection is closed. Creating a new connection."
  );
  browser = null;
}

  const browserEndpoint =
    process.env.BRIGHTDATA_BROWSER_WSS;

  if (!browserEndpoint) {

    throw new Error(
      "BRIGHTDATA_BROWSER_WSS is not configured."
    );

  }

  console.log(
  "BRIGHT DATA: Creating NEW browser connection"
);

    const connectionStartedAt = Date.now();

  try {
    browser =
      await chromium.connectOverCDP(
        browserEndpoint
      );
  } finally {
    console.log(
      `[BRIGHT DATA TIMING] connectOverCDP | ${Math.round(
        (Date.now() - connectionStartedAt) / 1000
      )}s`
    );
  }

    console.log(
  "BRIGHT DATA: Browser connection established"
);

  return browser;

}

export async function closeBrowser() {

  if (!browser) {

    
    return;

  }

  await browser.close();

  browser = null;

}

export async function resetBrowser() {

  await closeBrowser();

}