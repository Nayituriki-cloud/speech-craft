import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/speech/analyze", async (req, res) => {
    try {
      const { script, audience, tone, targetWpm } = req.body ?? {};
      if (typeof script !== "string" || script.trim().length < 10) {
        res.status(400).json({ error: "Please provide a speech draft of at least 10 characters." });
        return;
      }

      const ai = getAiClient();
      const safeWpm = typeof targetWpm === "number" && targetWpm >= 90 && targetWpm <= 200 ? targetWpm : 135;

      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction:
          "You are SpeechCraft's senior rhetorical coach and executive speech editor. Analyze the supplied speech objectively for clarity, cadence, persuasive structure, filler or passive phrasing, and audience alignment. Keep feedback direct, concrete, and immediately actionable.",
        input: `Analyze this speech for an audience of "${audience || "Executive Stakeholders"}" with a "${tone || "Persuasive & Authoritative"}" tone at ${safeWpm} words per minute:\n\n${script.trim()}`,
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              executiveSummary: {
                type: "string",
                description: "2-sentence overview of rhetorical strength and primary improvement opportunity.",
              },
              clarityAssessment: {
                type: "string",
                description: "Brief evaluation of thesis clarity, transitions, and cognitive load.",
              },
              pacingNotes: {
                type: "string",
                description: "Observations on sentence length variety, breath pauses, and rhythm at the target WPM.",
              },
              rhetoricalDevicesFound: {
                type: "array",
                items: { type: "string" },
                description: "Up to 4 rhetorical strengths or devices present in the draft.",
              },
              weakPhrases: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    original: { type: "string" },
                    suggestion: { type: "string" },
                    reason: { type: "string" },
                  },
                  required: ["original", "suggestion", "reason"],
                },
                description: "Up to 5 concrete line-level edits replacing weak, vague, or filler phrasing.",
              },
              coachingChecklist: {
                type: "array",
                items: { type: "string" },
                description: "3 specific delivery cues for rehearsal (pauses, vocal emphasis, eye contact moments).",
              },
            },
            required: [
              "executiveSummary",
              "clarityAssessment",
              "pacingNotes",
              "rhetoricalDevicesFound",
              "weakPhrases",
              "coachingChecklist",
            ],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: "No analysis returned from the language model." });
        return;
      }

      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to analyze speech.";
      res.status(500).json({ error: message });
    }
  });

  app.post("/api/speech/refine", async (req, res) => {
    try {
      const { script, audience, tone, goal } = req.body ?? {};
      if (typeof script !== "string" || script.trim().length < 10) {
        res.status(400).json({ error: "Please provide a speech draft of at least 10 characters." });
        return;
      }

      const ai = getAiClient();

      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction:
          "You are SpeechCraft's master speechwriter. Rewrite and elevate the user's draft while preserving their core facts, voice, and intent. Insert subtle [PAUSE] breath markers only where natural dramatic beats improve delivery.",
        input: `Refine the following speech.\nTarget audience: ${audience || "Executive Stakeholders"}\nDesired tone: ${tone || "Persuasive & Authoritative"}\nRefinement focus: ${goal || "Tighten opening hook, strengthen transitions, and sharpen the closing call to action"}\n\nOriginal draft:\n${script.trim()}`,
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              revisedScript: {
                type: "string",
                description: "The complete polished speech with natural paragraph breaks and sparing [PAUSE] markers.",
              },
              keyChanges: {
                type: "array",
                items: { type: "string" },
                description: "3 concise notes explaining what structural or rhetorical upgrades were made.",
              },
            },
            required: ["revisedScript", "keyChanges"],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: "No refined draft returned from the language model." });
        return;
      }

      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to refine speech.";
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distPath, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build artifacts not found.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SPEECHCRAFT server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
