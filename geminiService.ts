import { AiLevel } from "./types";

export interface AnalyzeProductResult {
  productName: string;
  funnyDescription: string;
  confidence: number;
}

export const analyzeProductImage = async (
  base64Image: string,
  level: AiLevel
): Promise<AnalyzeProductResult | null> => {
  try {
    const response = await fetch("/api/analyze-product", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ image: base64Image, level }),
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => null);
      console.error("Failed to analyze product image:", errorBody || response.statusText);
      return null;
    }

    return await response.json();
  } catch (e) {
    console.error("Failed to parse AI response", e);
    return null;
  }
};
