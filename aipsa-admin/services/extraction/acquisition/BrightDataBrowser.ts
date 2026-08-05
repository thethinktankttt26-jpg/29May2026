import { chromium, Browser } from "playwright";

let browser: Browser | null = null;

export async function getBrowser(): Promise<Browser> {

  if (browser) {

  console.log(
    "BRIGHT DATA: Reusing existing browser"
  );

  return browser;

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

  browser =
    await chromium.connectOverCDP(
      browserEndpoint
    );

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