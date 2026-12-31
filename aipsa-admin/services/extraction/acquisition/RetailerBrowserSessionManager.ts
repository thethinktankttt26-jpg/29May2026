
import {
  Browser,
  BrowserContext,
} from "playwright";

import {
  getBrowser,
  closeBrowser,
} from "./BrightDataBrowser";

export class RetailerBrowserSessionManager {

  private browser: Browser | null = null;

  private context: BrowserContext | null = null;

  private currentDomain: string | null = null;

  async getContext(requestedUrl: string): Promise<BrowserContext> {

    const requestedDomain =
      new URL(requestedUrl).hostname.toLowerCase();

    if (
      this.context &&
      this.currentDomain === requestedDomain
    ) {
      console.log(
        `[BRIGHT DATA SESSION] Reusing session for ${requestedDomain}`
      );

      return this.context;
    }

    if (this.context || this.browser) {
      console.log(
        `[BRIGHT DATA SESSION] Domain changed: ${this.currentDomain} -> ${requestedDomain}`
      );

      await this.reset();
    }

    this.browser =
      await getBrowser();

    const contextStartedAt = Date.now();

    try {
      this.context =
        await this.browser.newContext();
    } finally {
      console.log(
        `[BRIGHT DATA TIMING] Browser context creation | ${Math.round(
          (Date.now() - contextStartedAt) / 1000
        )}s`
      );
    }

    this.currentDomain = requestedDomain;

    console.log(
      `[BRIGHT DATA SESSION] New session created for ${requestedDomain}`
    );

    return this.context;
  }

  async reset(): Promise<void> {

    if (this.context) {
      await this.context.close();
      this.context = null;
    }

    await closeBrowser();

    this.browser = null;
    this.currentDomain = null;
  }

  async dispose(): Promise<void> {
    await this.reset();
  }
}
