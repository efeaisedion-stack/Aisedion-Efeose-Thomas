import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Check if API key is configured
  app.get("/api/config", (req, res) => {
    res.json({ hasApiKey: !!process.env.GEMINI_API_KEY });
  });

  // Resilient wrapper for Gemini content generation with exponential backoff retries and fallback models
  async function generateWithRetryAndFallback(params: any, primaryModel: string, fallbackModels: string[] = ["gemini-1.5-flash"]): Promise<any> {
    const ai = getAiClient();
    const modelsToTry = [primaryModel, ...fallbackModels];
    let lastError: any = null;

    for (const model of modelsToTry) {
      let retries = 3;
      let delay = 1000; // starts at 1 second
      
      while (retries > 0) {
        try {
          console.log(`[Gemini API] Attempting generateContent with model: ${model} (${retries} retries remaining)`);
          const response = await ai.models.generateContent({
            ...params,
            model: model,
          });
          return response;
        } catch (error: any) {
          lastError = error;
          const errorMessage = error.message || String(error);
          const isTransient = 
            errorMessage.includes("503") || 
            errorMessage.includes("UNAVAILABLE") || 
            errorMessage.includes("high demand") || 
            errorMessage.includes("ResourceExhausted") || 
            errorMessage.includes("429") ||
            errorMessage.includes("too many requests") ||
            errorMessage.includes("spikes in demand");

          if (isTransient) {
            console.warn(`[Gemini API] Transient error on model ${model}: ${errorMessage}. Retrying in ${delay}ms...`);
            await new Promise((resolve) => setTimeout(resolve, delay));
            delay *= 2; // exponential backoff
            retries--;
          } else {
            console.error(`[Gemini API] Non-transient error on model ${model}: ${errorMessage}`);
            break; // Try the next fallback model in the list
          }
        }
      }
    }

    throw lastError || new Error("Failed to generate content after retries and fallback models.");
  }

  app.post("/api/analyze-trades", async (req, res) => {
    try {
      const { trades, checklist } = req.body;

      if (!trades || !Array.isArray(trades)) {
        return res.status(400).json({ error: "Trades must be a valid array" });
      }

      if (trades.length === 0) {
        return res.json({
          summary: "Please add a few trades to begin your AI-powered performance analysis.",
          weaknesses: [],
          strengths: [],
          recommendations: ["Log your first few trades to receive personalized guidance."]
        });
      }

      // Format trade data for Gemini
      const tradeSummaryText = trades.map((t, idx) => {
        const complianceText = Object.entries(t.checklistAnswers || {})
          .map(([id, met]) => {
            const ruleName = checklist.find((c: any) => c.id === id)?.question || id;
            return `Rule "${ruleName}": ${met ? "MET" : "NOT MET"}`;
          }).join(", ");

        return `Trade #${idx + 1}:
- Instrument: ${t.symbol}
- Type: ${t.type}
- Entry: ${t.entryDate} at price ${t.entryPrice}
- Exit: ${t.exitDate} at price ${t.exitPrice}
- P&L: $${t.pnl} USD
- RR: ${t.rr} R-value
- Setup: ${t.setup}
- Checklist compliance grade: ${t.complianceGrade}%
- Criteria matched: ${complianceText}
- Notes: ${t.notes || "None"}`;
      }).join("\n\n");

      const systemInstruction = `You are an elite, institutional-grade risk manager and trading performance psychologist. 
Your goal is to analyze a user's trading journal data over time to discover critical hidden weaknesses, behavioral traps, and core strengths.
Highlight correlations between compliance rules (how well they graded their criteria) and their P&L / win rate.
Provide actionable, specific recommendations that they can implement tomorrow. Do not speak in clichés. Be precise and professional.`;

      const prompt = `Here is the trading history of trader EFEKHAN. Analyze his performance over time for weaknesses, strengths, and provide a comprehensive coaching report:

CHECKLIST DEFINITION:
${JSON.stringify(checklist, null, 2)}

TRADING LOG:
${tradeSummaryText}

Perform a rigorous statistical and behavioral analysis. Return the result in the specified JSON schema format.`;

      const response = await generateWithRetryAndFallback({
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description: "A summary coaching review of the trading behavior, addressing Efekhan by name."
              },
              weaknesses: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING, description: "Name of the weakness (e.g. FOMO entering Pullbacks)" },
                    description: { type: Type.STRING, description: "In-depth detail explaining what the data shows." },
                    impact: { type: Type.STRING, description: "The statistical or financial impact of this weakness." }
                  },
                  required: ["title", "description", "impact"]
                }
              },
              strengths: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING, description: "Name of the strength (e.g. High Discipline on Breakouts)" },
                    description: { type: Type.STRING, description: "In-depth detail showing why this is working." },
                    benefit: { type: Type.STRING, description: "How this preserves or increases equity." }
                  },
                  required: ["title", "description", "benefit"]
                }
              },
              recommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING, description: "Actionable item with concrete rules (e.g. Set max loss per day to $200)." }
              }
            },
            required: ["summary", "weaknesses", "strengths", "recommendations"]
          }
        }
      }, "gemini-2.5-flash");

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response text from Gemini API");
      }

      const parsedData = JSON.parse(responseText);
      res.json(parsedData);
    } catch (error: any) {
      console.error("Gemini trading analysis error:", error);
      res.status(500).json({
        error: error.message || "Failed to analyze trading data"
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
