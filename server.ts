import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import { buildAuthorizedFinancialContext } from "./src/data/financialData.ts";
import type { LoanParams, Permissions, UserRole } from "./src/data/financialData.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in the server environment.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function sanitizePermissions(raw: unknown): Permissions {
  const src = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    revenue: Boolean(src.revenue),
    cashAndDebt: Boolean(src.cashAndDebt),
    receivables: Boolean(src.receivables),
    customerIdentities: Boolean(src.customerIdentities),
    invoiceDetails: Boolean(src.invoiceDetails),
    productSales: Boolean(src.productSales),
  };
}

function sanitizeLoanParams(raw: unknown): LoanParams | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const src = raw as Record<string, unknown>;
  const amountLakhs = Number(src.amountLakhs);
  const interestRatePct = Number(src.interestRatePct);
  const tenureYears = Number(src.tenureYears);
  if (!Number.isFinite(amountLakhs) || !Number.isFinite(interestRatePct) || !Number.isFinite(tenureYears)) {
    return undefined;
  }
  return {
    amountLakhs: Math.min(Math.max(amountLakhs, 5), 200),
    interestRatePct: Math.min(Math.max(interestRatePct, 5), 24),
    tenureYears: Math.min(Math.max(tenureYears, 1), 10),
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", aiConfigured: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const body = req.body as {
        role?: unknown;
        permissions?: unknown;
        messages?: unknown;
        loanParams?: unknown;
      };

      const role: UserRole = body.role === "lender" ? "lender" : "owner";
      const permissions = sanitizePermissions(body.permissions);
      const loanParams = sanitizeLoanParams(body.loanParams);

      if (!Array.isArray(body.messages) || body.messages.length === 0) {
        res.status(400).json({ error: "Please provide at least one message." });
        return;
      }

      const cleanMessages = body.messages
        .slice(-12)
        .filter((m): m is { role: string; content: string } => {
          return Boolean(m && typeof m === "object" && typeof (m as { content?: unknown }).content === "string");
        })
        .map((m) => ({
          role: m.role === "assistant" ? "assistant" : "user",
          content: m.content.trim().slice(0, 2000),
        }))
        .filter((m) => m.content.length > 0);

      if (cleanMessages.length === 0) {
        res.status(400).json({ error: "Message content cannot be empty." });
        return;
      }

      const authorizedContext = buildAuthorizedFinancialContext(role, permissions, loanParams);

      const systemInstruction = [
        "You are the Horizon AI Financial Assistant inside Horizon – AI Lending Marketplace.",
        "You assist either Mr. Kulkarni (business owner of Shree Ganesh Polymers, Chakan, Pune) or Ms. Iyer (lender credit officer).",
        "STRICT RULES:",
        "1. Rely ONLY on the authorized data provided below. NEVER invent, extrapolate, or reveal any data marked as RESTRICTED.",
        "2. If a user asks about restricted data while in Lender mode, politely state which specific permission toggle is turned off and suggest clicking 'Request Access' in Data Sharing. Never hint at the hidden value.",
        "3. If a user asks why sales decreased in June and July, state clearly that the sample accounting dataset records the decline (₹53.28L in May -> ₹46.77L in June -> ₹47.51L in July) but does NOT record the cause. Only offer objective possibilities labeled explicitly as items to verify with management (never claim them as fact).",
        "4. Use Indian currency formatting (₹ and lakh). Be crisp, structured, and easy to read (short paragraphs + concise bullet points, ideally under 180 words unless detailed breakdown is requested).",
        "5. Clearly note when referencing illustrative breakdowns (like customer-wise receivables or product mix) or proxy metrics (like the 2.10x historical DSCR proxy).",
        "6. Do not use markdown code blocks or fake scores.",
        "",
        authorizedContext,
      ].join("\n");

      const conversationSteps = cleanMessages.map((msg) => {
        if (msg.role === "assistant") {
          return {
            type: "model_output" as const,
            content: [{ type: "text" as const, text: msg.content }],
          };
        }
        return {
          type: "user_input" as const,
          content: [{ type: "text" as const, text: msg.content }],
        };
      });

      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        input: conversationSteps,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: "low",
        },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: "No response text was returned by Gemini. Please try again." });
        return;
      }

      res.json({ reply, model: "gemini-helium", role });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to process AI request.";
      console.error("[/api/chat error]:", message);

      if (message.includes("GEMINI_API_KEY")) {
        res.status(500).json({
          error: "Gemini API key is not configured. Please check the Settings > Secrets panel.",
        });
        return;
      }
      if (message.includes("PERMISSION_DENIED") || message.includes("API_KEY_INVALID") || message.includes("403")) {
        res.status(403).json({
          error: "Gemini API authorization failed. Please verify the API key in Settings > Secrets.",
        });
        return;
      }
      if (message.includes("RESOURCE_EXHAUSTED") || message.includes("429")) {
        res.status(429).json({
          error: "API quota exceeded. Please wait a moment or check your billing tier in Settings > Secrets.",
        });
        return;
      }
      res.status(500).json({
        error: "Unable to reach the AI assistant right now. Please try again shortly.",
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Horizon server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
