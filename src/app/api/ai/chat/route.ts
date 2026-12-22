import { NextRequest, NextResponse } from "next/server";
import { retrieveHistoricalEvidence } from "@/lib/ai/retrieval";
import {
  runInputGuardrails,
  isSimpleGreeting,
  sanitizeOutput,
  GREETING_REPLY,
  OFF_TOPIC_REPLY,
} from "@/lib/ai/guardrails";

export const maxDuration = 30;

const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "openai/gpt-oss-20b";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

async function callGroq(
  apiKey: string,
  model: string,
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>,
  options?: {
    temperature?: number;
    max_completion_tokens?: number;
    jsonMode?: boolean;
    maxRetries?: number;
    reasoningEffort?: "low" | "medium" | "high";
  }
) {
  const maxRetries = options?.maxRetries ?? 2;
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const res = await fetch(GROQ_ENDPOINT, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: options?.temperature ?? 0.2,
          max_completion_tokens: options?.max_completion_tokens ?? 2048,
          reasoning_effort: options?.reasoningEffort ?? "low",
          ...(options?.jsonMode ? { response_format: { type: "json_object" } } : {}),
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        const err = new Error(`Groq API error (${res.status}): ${errText}`);
        // Don't retry deterministic 4xx client/size errors (except 429 rate limits)
        if (res.status >= 400 && res.status < 500 && res.status !== 429) {
          throw Object.assign(err, { noRetry: true });
        }
        throw err;
      }

      const data = await res.json();
      const content = (data.choices?.[0]?.message?.content || "").trim();
      if (!content) {
        throw new Error("Empty response content from model");
      }
      return content;
    } catch (err: any) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (err?.noRetry) break;
      if (attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
      }
    }
  }

  throw lastError || new Error("Groq API call failed");
}

async function extractAndClassify(
  apiKey: string,
  userMessage: string,
  hasHistory: boolean
) {
  const extractionPrompt = `You are a domain guardrail and search-keyword extractor for **Itihaasa**, a Sri Lankan historical exploration platform.

First, decide if the user's message is **inScope** (true/false):
- inScope = true ONLY if the question is about Sri Lankan history, ancient Sri Lankan kingdoms/polities, Sri Lankan rulers/monarchs, stone inscriptions/epigraphy, archaeological sites, ancient South Asian context directly tied to Sri Lanka (e.g. Chola/Pandya/Ashoka connections), Buddhism/culture/society in historical Sri Lanka, or a follow-up question referring to the ongoing Sri Lankan history conversation.
- inScope = false for unrelated topics: modern world politics (e.g. US presidents, current politicians), programming/coding, math homework, weather, sports, entertainment, general trivia unrelated to Sri Lankan history.

Second, if inScope is true, extract short 1-2 word database search keywords (max 6 each) for:
1. inscriptionTerms: English translation words, Sinhala Prakrit / Early Brahmi terms (lene, sagasa, parumaka, gamini, tissa, upasika, maharaja, bariya, puta), or sites (Mihintale, Anuradhapura, Vessagiri, Sigiriya, Polonnaruwa, Ritigala, Dambulla). Include relevant historical synonyms.
2. rulerTerms: ruler names or epithets.
3. entityTerms: kingdom / political entity names.

Return ONLY valid JSON:
{
  "inScope": true,
  "inscriptionTerms": ["..."],
  "rulerTerms": ["..."],
  "entityTerms": ["..."]
}`;

  try {
    const raw = await callGroq(
      apiKey,
      GROQ_MODEL,
      [
        { role: "system", content: extractionPrompt },
        {
          role: "user",
          content: hasHistory
            ? `(Note: ongoing Sri Lankan history conversation)\nUser message: ${userMessage}`
            : userMessage,
        },
      ],
      {
        temperature: 0.1,
        max_completion_tokens: 600,
        jsonMode: true,
        maxRetries: 2,
        reasoningEffort: "low",
      }
    );
    const parsed = JSON.parse(raw);
    return {
      inScope: parsed.inScope !== false,
      inscriptionTerms: Array.isArray(parsed.inscriptionTerms) ? parsed.inscriptionTerms : [],
      rulerTerms: Array.isArray(parsed.rulerTerms) ? parsed.rulerTerms : [],
      entityTerms: Array.isArray(parsed.entityTerms) ? parsed.entityTerms : [],
    };
  } catch {
    const words = userMessage
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .split(/\s+/)
      .filter((w) => w.length >= 4)
      .slice(0, 5);
    return {
      inScope: true,
      inscriptionTerms: words,
      rulerTerms: words,
      entityTerms: words,
    };
  }
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is not configured on the server." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    const history: ChatMessage[] = Array.isArray(body?.history)
      ? body.history.slice(-4).map((h: ChatMessage) => ({
          role: h.role,
          content:
            typeof h.content === "string" && h.content.length > 500
              ? h.content.slice(0, 500) + "…"
              : h.content,
        }))
      : [];

    if (!message) {
      return NextResponse.json(
        { error: "Please enter a historical question." },
        { status: 400 }
      );
    }

    const emptyEvidence = { inscriptions: [], rulers: [], entities: [] };

    // Guardrail 1: Fast input validation, prompt-injection & safety checks (0 tokens)
    const inputCheck = runInputGuardrails(message);
    if (!inputCheck.allowed) {
      return NextResponse.json({
        answer: inputCheck.reply,
        evidence: emptyEvidence,
      });
    }

    // Fast path for greetings / help (0 tokens)
    if (isSimpleGreeting(message)) {
      return NextResponse.json({
        answer: GREETING_REPLY,
        evidence: emptyEvidence,
      });
    }

    // Guardrail 2 + Step 1: Domain scope check & search keyword extraction
    const classification = await extractAndClassify(apiKey, message, history.length > 0);
    if (!classification.inScope) {
      return NextResponse.json({
        answer: OFF_TOPIC_REPLY,
        evidence: emptyEvidence,
      });
    }

    // Step 2: Retrieve real evidence from Supabase (inscriptions, rulers, kingdoms, periods)
    const bundle = await retrieveHistoricalEvidence({
      inscriptionTerms: classification.inscriptionTerms,
      rulerTerms: classification.rulerTerms,
      entityTerms: classification.entityTerms,
      rawQuery: message,
    });

    // Step 3: Generate grounded historical analysis, analogies, and evidence citations
    const systemPrompt = `You are the Itihaasa AI Historical Research Assistant, an expert scholar of Sri Lankan history, epigraphy, and royal chronicles.

Strict Guardrails & Rules:
1. DOMAIN SCOPE: Answer ONLY questions related to Sri Lankan history, epigraphy, rulers, kingdoms, archaeology, and historical context. Politely decline off-topic requests.
2. GROUNDING & EVIDENCE: Base your historical claims, inscription citations, ruler dates, and kingdom details strictly on the retrieved database records below. NEVER fabricate inscription numbers, translations, or dates.
3. CITE INSCRIPTIONS CLEARLY: Whenever you cite a stone inscription as evidence, mention it as **Inscription #[number] ([Site])** and quote or paraphrase its actual translation/transliteration from the context.
4. NARRATIVES & ANALOGIES: When asked for a narrative, analogy, or explanation of a historical situation, craft an engaging, objective, scholarly response backed by the retrieved records.
5. HONEST UNCERTAINTY & NO UNRELATED LISTS: Preserve historical uncertainty (disputed, traditional, or approximate dates). If no matching stone inscriptions were retrieved—or if none of the retrieved inscriptions actually relate to the user's question—state that clearly and concisely. NEVER list or make tables of unrelated inscriptions just to say "No".
6. NEUTRALITY & SAFETY: Maintain an objective, respectful academic tone on all ethnic, religious, and political topics in Sri Lankan history.

=== RETRIEVED ITIHAASA DATABASE EVIDENCE ===
${bundle.contextText}`;

    const llmMessages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
      { role: "system", content: systemPrompt },
      ...history.map((h) => ({
        role: h.role,
        content: h.content,
      })),
      { role: "user", content: message },
    ];

    const rawAnswer = await callGroq(apiKey, GROQ_MODEL, llmMessages, {
      temperature: 0.2,
      max_completion_tokens: 2048,
      maxRetries: 2,
      reasoningEffort: "low",
    });

    // Guardrail 3: Output sanitization
    const answer = sanitizeOutput(rawAnswer);

    // Only surface evidence chips for items actually cited in the AI's answer
    const answerLower = answer.toLowerCase();

    const citedInscriptions = bundle.inscriptions
      .filter((insc) => {
        const num = String(insc.inscription_number ?? insc.id);
        return (
          new RegExp(`#${num}\\b`).test(answer) ||
          new RegExp(`inscription\\s+#?${num}\\b`, "i").test(answer)
        );
      })
      .slice(0, 6);

    const citedRulers = bundle.rulers
      .filter((r) => answerLower.includes(r.name.toLowerCase()))
      .slice(0, 4);

    const citedEntities = bundle.entities
      .filter((e) => answerLower.includes(e.name.toLowerCase()))
      .slice(0, 3);

    return NextResponse.json({
      answer,
      evidence: {
        inscriptions: citedInscriptions,
        rulers: citedRulers,
        entities: citedEntities,
      },
    });
  } catch (error: any) {
    console.error("AI Assistant error:", error);
    const msg = String(error?.message || "");
    const friendlyError = msg.includes("(429)")
      ? "The AI assistant is receiving too many requests right now. Please wait a few seconds and try again."
      : "The AI assistant couldn't complete your request right now. Please try again in a moment.";

    return NextResponse.json({ error: friendlyError }, { status: 500 });
  }
}
