import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";


dotenv.config({
  path: ".env.local",
});


const barcode =
  "5063797408935";


const ai =
  new GoogleGenAI({
    apiKey:
      process.env.GEMINI_API_KEY,
  });


if (!process.env.GEMINI_API_KEY) {

  throw new Error(
    "GEMINI_API_KEY is missing from .env.local",
  );

}


console.log(
  "\n=== GEMINI BARCODE GROUNDING DIAGNOSTIC ===\n",
);


console.log(
  "BARCODE:",
  barcode,
);


console.log(
  "\n=== REQUESTING GEMINI WITH GOOGLE SEARCH GROUNDING ===\n",
);


const response =
  await ai.models.generateContent({

    model:
      "gemini-3.6-flash",

    contents: `
Search Google for this exact barcode:

${barcode}

Find publicly available evidence for the exact retail product associated with this barcode.

Search the exact numeric barcode first.

Report whatever evidence Google Search finds, including:

- product name
- retailer
- brand
- category
- direct product URL

Do not require every field to be found.

Do not return JSON.

Explain exactly what search evidence you found for this barcode.
`,

    config: {

      tools: [
        {
          googleSearch: {},
        },
      ],

    },

  });


const candidate =
  response.candidates?.[0];


const groundingMetadata =
  candidate?.groundingMetadata ??
  null;


const groundingChunks =
  groundingMetadata?.groundingChunks ??
  [];


const groundingSupports =
  groundingMetadata?.groundingSupports ??
  [];


const webSearchQueries =
  groundingMetadata?.webSearchQueries ??
  [];


console.log(
  "\n=== COMPLETE GEMINI RESPONSE ===\n",
);


console.dir(
  response,
  {
    depth:
      null,
    colors:
      true,
  },
);


console.log(
  "\n=== GROUNDING METADATA ===\n",
);


console.dir(
  groundingMetadata,
  {
    depth:
      null,
    colors:
      true,
  },
);


console.log(
  "\n=== GOOGLE SEARCH QUERIES ===\n",
);


if (
  webSearchQueries.length === 0
) {

  console.log(
    "NO GOOGLE SEARCH QUERIES FOUND",
  );

} else {

  for (
    const [
      index,
      query,
    ] of webSearchQueries.entries()
  ) {

    console.log(
      `${index + 1}. ${query}`,
    );

  }

}


console.log(
  "\n=== GROUNDING CHUNKS / URLs ===\n",
);


if (
  groundingChunks.length === 0
) {

  console.log(
    "NO GROUNDING CHUNKS FOUND",
  );

} else {

  for (
    const [
      index,
      chunk,
    ] of groundingChunks.entries()
  ) {

    console.log(
      `\n--- CHUNK ${index + 1} ---`,
    );

    console.dir(
      chunk,
      {
        depth:
          null,
        colors:
          true,
      },
    );

  }

}


console.log(
  "\n=== GROUNDING SUPPORTS / SEARCH EVIDENCE ===\n",
);


if (
  groundingSupports.length === 0
) {

  console.log(
    "NO GROUNDING SUPPORTS FOUND",
  );

} else {

  for (
    const [
      index,
      support,
    ] of groundingSupports.entries()
  ) {

    console.log(
      `\n--- SUPPORT ${index + 1} ---`,
    );

    console.dir(
      support,
      {
        depth:
          null,
        colors:
          true,
      },
    );

  }

}


console.log(
  "\n=== FINAL TEXT ===\n",
);


console.log(
  response.text ??
  "NO FINAL TEXT RETURNED",
);


console.log(
  "\n=== DIAGNOSTIC COMPLETE ===\n",
);
