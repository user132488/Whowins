import express from "express";
import type { Request, Response } from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

const LEVEL_INSTRUCTIONS: Record<"stupid" | "smart" | "omniscient", string> = {
  stupid:
    "אתה בינה מלאכותית מבולבלת וטיפשית מאוד. כשאתה מזהה את המוצר, תכשל בכוונה או תיתן ניחוש מצחיק ולא קשור (למשל, לקרוא לטלפון 'לבנה מבריקה' או לכיסא 'מדף לבני אדם').",
  smart:
    "אתה בינה מלאכותית חכמה ומדויקת. זהה את המוצר בצורה נכונה וברורה.",
  omniscient:
    "אתה בינה מלאכותית כל-יודעת. זהה את המוצר בפירוט מקסימלי, כולל מותג, דגם או סוג ספציפי אם אפשר. היה מרשים מאוד וקצת יהיר לגבי הידע שלך.",
};

const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

function parseBase64Image(input: string): { mimeType: string; data: string } | null {
  const trimmed = input.trim();
  if (trimmed.startsWith("data:")) {
    const match = trimmed.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      return null;
    }
    const mimeType = match[1].toLowerCase();
    if (!ALLOWED_IMAGE_MIMES.has(mimeType)) {
      return null;
    }
    return { mimeType, data: match[2] };
  }

  if (/^[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return { mimeType: "image/jpeg", data: trimmed };
  }

  return null;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: "15mb" }));

  app.post("/api/analyze-product", async (req: Request, res: Response) => {
    try {
      const { image, level } = req.body ?? {};

      if (typeof image !== "string" || !image.trim()) {
        res.status(400).json({ error: "Missing or invalid image payload." });
        return;
      }

      if (level !== "stupid" && level !== "smart" && level !== "omniscient") {
        res.status(400).json({ error: "Invalid AI difficulty level." });
        return;
      }

      const parsedImage = parseBase64Image(image);
      if (!parsedImage) {
        res.status(400).json({ error: "Unsupported or malformed image data." });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({ error: "GEMINI_API_KEY is not configured on the server." });
        return;
      }

      const levelInstruction = LEVEL_INSTRUCTIONS[level];

      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        input: [
          {
            type: "image",
            mime_type: parsedImage.mimeType,
            data: parsedImage.data,
          },
          {
            type: "text",
            text: `${levelInstruction} זהה את המוצר המרכזי בתמונה הזו. ספק את שם המוצר בעברית ותיאור קצר שתואם את האישיות שהוקצתה לך בעברית.`,
          },
        ],
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              productName: {
                type: "string",
                description: "The name of the product in Hebrew",
              },
              funnyDescription: {
                type: "string",
                description:
                  "A short description of the product in Hebrew, matching the AI's level personality",
              },
              confidence: {
                type: "number",
                description: "Confidence level between 0 and 1",
              },
            },
            required: ["productName", "funnyDescription", "confidence"],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: "Empty response from Gemini API." });
        return;
      }

      const result = JSON.parse(rawText);
      res.json(result);
    } catch (error) {
      console.error("Failed to analyze product image:", error);
      res.status(500).json({ error: "Failed to analyze product image." });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*splat}", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
