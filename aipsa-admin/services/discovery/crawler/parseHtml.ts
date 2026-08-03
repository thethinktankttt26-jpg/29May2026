import * as cheerio from "cheerio";

export interface ParsedDiscovery {
  title: string;

  links: string[];

  $: cheerio.CheerioAPI;
}

export function parseHtml(
  html: string,
  baseUrl?: string
): ParsedDiscovery {
  const $ = cheerio.load(html);

  const title = $("title").text().trim();

  const links: string[] = [];

  $("a").each((_, element) => {

  const href =
    $(element).attr("href");

  if (!href) {
    return;
  }

  try {

    const absoluteUrl =
      baseUrl
        ? new URL(
            href,
            baseUrl
          ).toString()
        : href;

    links.push(
      absoluteUrl
    );

  } catch {

    // Ignore invalid URLs

  }

});

  return {
    title,
    links: [...new Set(links)],
    $,
  };
}