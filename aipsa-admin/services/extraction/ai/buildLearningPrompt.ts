import {
  AiLearningRequest,
} from "./aiLearningTypes";

export function buildLearningPrompt(
  request: AiLearningRequest,
): string {

  return `
You are generating an ExtractionConfigV1 blueprint for AIPSA.

OBJECTIVE

Study the representative product pages and generate a reusable extraction blueprint for this retailer category.

The blueprint must work across future product pages within the same retailer category.

Do not optimise for a single product page.

--------------------------------------------------

RETAILER

${request.retailer}

CATEGORY

${request.category}

--------------------------------------------------

LEARNING MATERIAL

The HTML has already been cleaned and reduced for AI learning.

Reduced HTML:

${request.reducedHtml}

--------------------------------------------------

EXTRACTION GOAL

Generate an ExtractionConfigV1 capable of extracting:

- Product Name
- Brand
- Product Identifier
- Current Price
- Original Price
- Currency
- Primary Image
- Additional Images
- Sizes
- Colours
- Stock Availability

--------------------------------------------------

EXTRACTION STRATEGY

When multiple extraction methods are available:

1. Prefer JSON-LD whenever it contains the required data.

2. Otherwise use stable CSS selectors.

3. Use META only if the information cannot be obtained from JSON-LD or CSS.

Never choose selectors that only work for one representative page.

Always optimise for the retailer category rather than a single product.

--------------------------------------------------

QUALITY RULES

Choose extraction rules that are:

- Stable
- Reusable
- Consistent
- Resistant to minor HTML changes

Avoid brittle selectors.

Avoid page-specific selectors.

Avoid dynamically generated identifiers.

--------------------------------------------------

OUTPUT CONTRACT

Return EXACTLY one JSON object matching this schema.

{
  "contractVersion": "1.0",
  "configScope": {
    "type": "CATEGORY",
    "category": "<CATEGORY>"
  },
  "fields": {
    "productName": {},
    "brand": {},
    "productIdentifier": {},
    "currentPrice": {},
    "originalPrice": {},
    "currency": {},
    "primaryImage": {},
    "additionalImages": {},
    "sizes": {},
    "colours": {},
    "stockAvailability": {}
  }
}

Each field inside "fields" MUST be an ExtractionRule with this exact structure:

{
  "source": "JSON_LD" | "CSS" | "META",
  "jsonLdFilter": {
    "path": "...",
    "equals": "..."
  },
  "selectors": [
    {
      "selector": "...",
      "attribute": "..."
    }
  ],
  "multiple": false,
  "transforms": [],
  "required": true
}

Rules:

- Use EXACT property names from the schema.
- Do NOT use "selectors" as the root object.
- Do NOT use snake_case field names.
- Do NOT return retailer_id.
- Do NOT return category outside configScope.
- Return ONLY valid JSON.

--------------------------------------------------

OUTPUT RESTRICTIONS

Return ONLY valid JSON.

Do not include Markdown.

Do not include explanations.

Do not include comments.

Do not include code fences.

Do not include any text before or after the JSON.
`;

}