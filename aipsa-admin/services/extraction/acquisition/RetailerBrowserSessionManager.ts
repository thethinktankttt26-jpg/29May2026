import {
  Browser,
  BrowserContext,
} from "playwright";

import {
  getBrowser,
  closeBrowser,
} from "./BrightDataBrowser";

export class RetailerBrowserSessionManager {

  private browser:
    Browser | null = null;

  private context:
    BrowserContext | null = null;

  async getContext(): Promise<BrowserContext> {

    if (this.context) {

      return this.context;

    }

    this.browser =
      await getBrowser();

    this.context =
      await this.browser.newContext();

    return this.context;

  }

  async reset(): Promise<void> {

    if (this.context) {

      await this.context.close();

      this.context = null;

    }

    await closeBrowser();

    this.browser = null;

  }

  async dispose(): Promise<void> {

    await this.reset();

  }

}