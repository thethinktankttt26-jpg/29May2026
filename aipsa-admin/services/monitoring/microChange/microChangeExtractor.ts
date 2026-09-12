import * as cheerio from "cheerio";

export type RequestedSizeStock =
  | "IN_STOCK"
  | "OUT_OF_STOCK";

export interface MicroChangeResult {
  price: number | null;
  requestedSize: string | null;
  requestedSizeStock: RequestedSizeStock | null;
  matched: boolean;
}

interface ProductVariant {
  size?: unknown;
  offers?: {
    price?: unknown;
    availability?: unknown;
  };
}

function normalizeSize(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function parsePrice(value: unknown): number | null {
  if (
    typeof value !== "string" &&
    typeof value !== "number"
  ) {
    return null;
  }

  const parsed = Number(value);

  return Number.isFinite(parsed)
    ? parsed
    : null;
}

function resolveStock(
  value: unknown,
): RequestedSizeStock | null {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.toLowerCase();

  if (normalized.includes("instock")) {
    return "IN_STOCK";
  }

  if (normalized.includes("soldout")) {
    return "OUT_OF_STOCK";
  }

  return null;
}

function collectProductVariants(
  $: ReturnType<typeof cheerio.load>,
): ProductVariant[] {
  const variants: ProductVariant[] = [];

  $("script[type='application/ld+json']").each(
    (_, element) => {
      const jsonText = $(element).html();

      if (!jsonText) {
        return;
      }

      try {
        const parsed = JSON.parse(jsonText);

        const visit = (node: unknown) => {
          if (!node || typeof node !== "object") {
            return;
          }

          if (Array.isArray(node)) {
            node.forEach(visit);
            return;
          }

          const record =
            node as Record<string, unknown>;

          const type = record["@type"];

          const isProduct =
            type === "Product" ||
            (
              Array.isArray(type) &&
              type.includes("Product")
            );

          if (isProduct) {
            variants.push(
              node as ProductVariant,
            );
          }

          Object.values(record).forEach(visit);
        };

        visit(parsed);
      } catch {
        // Ignore malformed JSON-LD and continue.
      }
    },
  );

  return variants;
}

export function extractMicroChange(
  html: string,
  selectedSize: string | null,
): MicroChangeResult {

  const $ = cheerio.load(html);

  const variants =
    collectProductVariants($);

  if (!selectedSize) {
    return {
      price: null,
      requestedSize: null,
      requestedSizeStock: null,
      matched: false,
    };
  }

  const normalizedRequestedSize =
    normalizeSize(selectedSize);

  const matchingVariant =
    variants.find((variant) => {
      return (
        typeof variant.size === "string" &&
        normalizeSize(variant.size) ===
          normalizedRequestedSize
      );
    });

  if (!matchingVariant) {
    return {
      price: null,
      requestedSize: selectedSize,
      requestedSizeStock: null,
      matched: false,
    };
  }

  return {
    price: parsePrice(
      matchingVariant.offers?.price,
    ),
    requestedSize: selectedSize,
    requestedSizeStock:
      resolveStock(
        matchingVariant.offers?.availability,
      ),
    matched: true,
  };
}
