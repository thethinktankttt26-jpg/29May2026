import {
  load,
} from "cheerio";

import {
  RuntimeContext,
} from "./runtimeContext";

function collectJsonLdNodes(
  node: unknown,
  documents: unknown[],
): void {
  if (Array.isArray(node)) {
    node.forEach(item =>
      collectJsonLdNodes(item, documents)
    );
    return;
  }

  if (!node || typeof node !== "object") {
    return;
  }

  const item =
    node as Record<string, unknown>;

  // Preserve the parent document.
  documents.push(item);

  // Expose graph and included nodes individually.
  if (item["@graph"]) {
    collectJsonLdNodes(
      item["@graph"],
      documents
    );
  }

  if (item["@included"]) {
    collectJsonLdNodes(
      item["@included"],
      documents
    );
  }
}

export class RuntimeContextBuilder {

  build(
    html: string
  ): RuntimeContext {

    const dom =
      load(html);

    const jsonLdDocuments: unknown[] =
      [];

    dom(
      'script[type="application/ld+json"]'
    ).each(
      (_, element) => {

        try {

          const text =
            dom(element).html();

          if (!text) {
            return;
          }

          const parsed =
            JSON.parse(text);

          collectJsonLdNodes(
            parsed,
            jsonLdDocuments
          );

        } catch {

          // Ignore invalid JSON-LD

        }

      }
    );

    const metaTags =
      new Map<
        string,
        string
      >();

    dom("meta").each(
      (_, element) => {

        const key =
          dom(element).attr("property") ??
          dom(element).attr("name");

        const value =
          dom(element).attr("content");

        if (
          key &&
          value
        ) {

          metaTags.set(
            key,
            value
          );

        }

      }
    );

    return {
      html,
      jsonLdDocuments,
      metaTags,
      dom,
    };

  }

}