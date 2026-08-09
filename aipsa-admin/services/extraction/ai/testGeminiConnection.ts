import { GoogleGenAI } from "@google/genai";

export async function testGeminiConnection() {

  const apiKey =
    process.env.GEMINI_API_KEY;

  if (!apiKey) {

    throw new Error(
      "GEMINI_API_KEY not found."
    );

  }

  const ai =
  new GoogleGenAI({

    apiKey,

  });

  const response =
  await ai.models.generateContent({

    model: "gemini-3.6-flash",

    contents:
      "Reply with exactly HELLO AIPSA",

  });

console.log(
  response.text,
);

  const models =
  await ai.models.list();

console.log(models);

}