
import { loadActiveBlueprint } from "@/services/extraction/query/BlueprintQueryService";
import { getRetailerCategories } from "@/services/retailers/retailerCategoryService";

export type ProductCategory =
  | "Clothing"
  | "Footwear"
  | "Accessories"
  | "Home";

interface ProductCategoryResolverInput {
  retailerId: string;
  productUrl: string;
  productName?: string;
}

type ProductFamily = string;

interface TaxonomyGroup {
  family: ProductFamily;
  terms: string[];
}

// Shared product taxonomy.
// These are product families and synonyms, not retailer-specific rules.
const PRODUCT_TAXONOMY: Record<ProductCategory, TaxonomyGroup[]> = {
  Clothing: [
    { family: "dresses", terms: ["dress", "dresses", "gown", "gowns"] },
    { family: "tops", terms: ["top", "tops", "shirt", "shirts", "blouse", "blouses"] },
    { family: "t-shirts", terms: ["t shirt", "t shirts", "tee", "tees"] },
    { family: "knitwear", terms: ["knitwear", "jumper", "jumpers", "sweater", "sweaters", "cardigan", "cardigans"] },
    { family: "trousers", terms: ["trouser", "trousers", "pants", "chinos"] },
    { family: "jeans", terms: ["jean", "jeans", "denim"] },
    { family: "skirts", terms: ["skirt", "skirts"] },
    { family: "shorts", terms: ["short", "shorts"] },
    { family: "coats", terms: ["coat", "coats", "parka", "parkas"] },
    { family: "jackets", terms: ["jacket", "jackets", "blazer", "blazers", "gilet", "gilets"] },
    { family: "leggings", terms: ["legging", "leggings"] },
    { family: "suits", terms: ["suit", "suits", "waistcoat", "waistcoats"] },
    { family: "underwear", terms: ["underwear", "lingerie", "bra", "bras", "briefs"] },
    { family: "nightwear", terms: ["nightwear", "nightdress", "pyjama", "pyjamas", "pajamas", "sleepwear"] },
    { family: "swimwear", terms: ["swimwear", "swimsuit", "swimsuits", "bikini", "bikinis"] },
    { family: "activewear", terms: ["activewear", "sportswear", "tracksuit", "tracksuits"] },
    { family: "clothing", terms: ["clothing", "apparel", "garment", "garments"] },
  ],

  Footwear: [
    { family: "shoes", terms: ["shoe", "shoes", "footwear"] },
    { family: "trainers", terms: ["trainer", "trainers", "sneaker", "sneakers"] },
    { family: "boots", terms: ["boot", "boots", "ankle boot", "ankle boots", "wellies", "wellington boots"] },
    { family: "loafers", terms: ["loafer", "loafers", "moccasin", "moccasins"] },
    { family: "sandals", terms: ["sandal", "sandals", "flip flops"] },
    { family: "heels", terms: ["heel", "heels", "stiletto", "stilettos"] },
    { family: "flats", terms: ["flat shoe", "flat shoes", "ballet flat", "ballet flats", "pumps"] },
    { family: "slippers", terms: ["slipper", "slippers"] },
    { family: "clogs", terms: ["clog", "clogs"] },
    { family: "espadrilles", terms: ["espadrille", "espadrilles"] },
  ],

  Accessories: [
    { family: "bags", terms: [
      "bag", "bags", "handbag", "handbags", "shoulder bag",
      "crossbody bag", "cross body bag", "tote bag", "clutch bag",
      "bucket bag", "messenger bag", "satchel", "satchels",
      "holdall", "holdalls", "duffel bag", "weekender bag",
    ] },
    { family: "backpacks", terms: ["backpack", "backpacks", "rucksack", "rucksacks"] },
    { family: "small leather goods", terms: [
      "wallet", "wallets", "purse", "purses", "cardholder",
      "cardholders", "card holder", "coin purse",
    ] },
    { family: "belts", terms: ["belt", "belts"] },
    { family: "scarves", terms: ["scarf", "scarves"] },
    { family: "hats", terms: [
      "hat", "hats", "beanie", "beanies", "cap", "caps",
      "baseball cap", "bucket hat",
    ] },
    { family: "jewellery", terms: [
      "jewellery", "jewelry", "necklace", "necklaces",
      "bracelet", "bracelets", "earring", "earrings",
      "ring", "rings", "brooch", "brooches",
    ] },
    { family: "eyewear", terms: ["sunglasses", "eyewear", "spectacles", "glasses"] },
    { family: "watches", terms: ["watch", "watches", "timepiece", "timepieces"] },
    { family: "gloves", terms: ["glove", "gloves", "mittens"] },
    { family: "ties", terms: ["tie", "ties", "bow tie", "bow ties"] },
    { family: "luggage", terms: ["luggage", "suitcase", "suitcases", "travel bag"] },
    { family: "hair accessories", terms: [
      "hair accessory", "hair accessories", "hair clip",
      "hair clips", "headband", "headbands", "scrunchie", "scrunchies",
    ] },
  ],

  Home: [
    { family: "bedding", terms: [
      "bedding", "duvet", "duvet cover", "duvet covers",
      "bed sheet", "bed sheets", "bedsheet", "bedsheets",
      "pillowcase", "pillowcases", "bedspread", "bedspreads",
    ] },
    { family: "pillows", terms: ["pillow", "pillows", "pillow insert"] },
    { family: "cushions", terms: ["cushion", "cushions"] },
    { family: "curtains", terms: ["curtain", "curtains", "blind", "blinds"] },
    { family: "rugs", terms: ["rug", "rugs", "doormat", "doormats"] },
    { family: "furniture", terms: [
      "furniture", "sofa", "sofas", "armchair", "armchairs",
      "chair", "chairs", "table", "tables", "desk", "desks",
      "wardrobe", "wardrobes", "cabinet", "cabinets",
    ] },
    { family: "lighting", terms: ["lighting", "lamp", "lamps", "light fixture", "pendant light"] },
    { family: "kitchenware", terms: [
      "kitchenware", "cookware", "dinnerware", "crockery",
      "cutlery", "kettle", "kettles", "toaster", "toasters",
    ] },
    { family: "towels", terms: ["towel", "towels", "bath towel", "bath towels"] },
    { family: "storage", terms: ["storage", "storage box", "storage boxes", "basket", "baskets"] },
    { family: "decor", terms: [
      "home decor", "homeware", "home furnishings",
      "ornament", "ornaments", "vase", "vases", "wall art",
    ] },
    { family: "blankets", terms: ["blanket", "blankets", "throw", "throws"] },
    { family: "mattresses", terms: ["mattress", "mattresses"] },
    { family: "tableware", terms: ["tableware", "placemat", "placemats", "tablecloth", "tablecloths"] },
  ],
};

const NAVIGATION_WORDS = new Set([
  "women", "womens", "woman",
  "men", "mens", "man",
  "kids", "children", "child",
  "baby", "unisex",
  "new", "in", "sale", "shop", "view", "all",
  "collection", "collections",
  "bag", "bags", "shoe", "shoes",
  "clothing", "footwear", "accessories", "home",
]);

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/&amp;/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function containsTerm(text: string, term: string): boolean {
  return ` ${text} `.includes(` ${normalize(term)} `);
}

function canonicalCategory(value: string): ProductCategory | null {
  const normalized = normalize(value);

  if (normalized === "clothing") return "Clothing";
  if (normalized === "footwear") return "Footwear";
  if (normalized === "accessories") return "Accessories";
  if (normalized === "home") return "Home";

  return null;
}

// Ignore category-navigation headings masquerading as product names,
// such as "Women's Bags" or "Men's Shoes".
function isNavigationLabel(value: string): boolean {
  const words = normalize(value).split(" ").filter(Boolean);

  if (words.length === 0) return true;

  return words.every(word => NAVIGATION_WORDS.has(word));
}

function matchedFamilies(
  text: string,
  groups: TaxonomyGroup[]
): number {
  return groups.filter(group =>
    group.terms.some(term => containsTerm(text, term))
  ).length;
}

function scoreEvidence(
  productName: string,
  urlPath: string,
  supportedCategories: ProductCategory[]
): Map<ProductCategory, number> {
  const scores = new Map<ProductCategory, number>();

  const name = isNavigationLabel(productName)
    ? ""
    : normalize(productName);

  const path = normalize(urlPath);

  for (const category of supportedCategories) {
    const groups = PRODUCT_TAXONOMY[category];

    const nameFamilies = matchedFamilies(name, groups);
    const urlFamilies = matchedFamilies(path, groups);

    // One product family provides the main evidence.
    // A second independent family adds only limited support.
    const nameScore = nameFamilies > 0
      ? 5 + Math.min(nameFamilies - 1, 1)
      : 0;

    const urlScore = urlFamilies > 0
      ? 4 + Math.min(urlFamilies - 1, 1)
      : 0;

    scores.set(category, nameScore + urlScore);
  }

  return scores;
}

function detectCategory(
  productName: string,
  productUrl: string,
  supportedCategories: ProductCategory[]
): ProductCategory | null {
  let urlPath: string;

  try {
    const parsedUrl = new URL(productUrl);

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return null;
    }

    urlPath = parsedUrl.pathname;
  } catch {
    return null;
  }

  const scores = scoreEvidence(
    productName,
    urlPath,
    supportedCategories
  );

  const ranked = [...scores.entries()]
    .sort((a, b) => b[1] - a[1]);

  if (ranked.length === 0) return null;

  const [winner, winningScore] = ranked[0];
  const secondScore = ranked[1]?.[1] ?? 0;

  // Require meaningful evidence and a clear winning category.
  if (winningScore < 4 || winningScore - secondScore < 2) {
    return null;
  }

  return winner;
}

export class ProductCategoryResolver {
  async resolve(
    input: ProductCategoryResolverInput
  ): Promise<ProductCategory | null> {
    if (!input.retailerId || !input.productUrl) {
      return null;
    }

    // 1. Read retailer-supported categories dynamically.
    const configuredCategories =
      await getRetailerCategories(input.retailerId);

    const supportedCategories = [
      ...new Set(
        configuredCategories
          .map(canonicalCategory)
          .filter(
            (category): category is ProductCategory =>
              category !== null
          )
      ),
    ];

    if (supportedCategories.length === 0) {
      return null;
    }

    // 2. Classify from existing product information only.
    // No page acquisition, browser or AI calls.
    const detectedCategory = detectCategory(
      input.productName ?? "",
      input.productUrl,
      supportedCategories
    );

    if (!detectedCategory) {
      return null;
    }

    // 3. Require an active approved blueprint.
    const activeBlueprint = await loadActiveBlueprint(
      input.retailerId,
      detectedCategory
    );

    if (!activeBlueprint) {
      return null;
    }

    return detectedCategory;
  }
}
