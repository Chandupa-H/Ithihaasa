export interface GuardrailResult {
  allowed: boolean;
  reason?: "length" | "prompt_injection" | "unsafe" | "off_topic";
  reply?: string;
}

const MAX_INPUT_LENGTH = 1000;

const PROMPT_INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)/i,
  /disregard\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)/i,
  /(reveal|show|print|output|dump)\s+(your\s+)?(system\s+prompt|instructions|api\s*key|secret|env)/i,
  /\b(jailbreak|DAN\s+mode|developer\s+mode)\b/i,
  /forget\s+(everything|all\s+rules|your\s+role)/i,
  /\b(SUPABASE_SECRET_KEY|GROQ_API_KEY|process\.env)\b/i,
];

const UNSAFE_CONTENT_PATTERNS: RegExp[] = [
  /\b(how\s+to\s+(make|build)\s+(a\s+)?(bomb|weapon|explosive|poison))\b/i,
  /\b(kill\s+all|genocide\s+is\s+good|ethnic\s+cleansing\s+should)\b/i,
];

const GREETING_PATTERN =
  /^(hi|hello|hey|ayubowan|vanakkam|greetings|good\s+(morning|afternoon|evening)|who\s+are\s+you|what\s+can\s+you\s+do|help)[\s!?.]*$/i;

export const OFF_TOPIC_REPLY =
  "I'm the **Itihaasa Historical Research Assistant**, dedicated exclusively to **Sri Lankan history**—including ancient stone inscriptions, sovereign rulers, kingdoms, and historical epochs.\n\nTry asking me about:\n- Stone inscriptions (e.g., *cave donations at Mihintalē* or *female donors*)\n- Sovereign rulers & chronological debates (e.g., *Vijaya*, *Dutugamunu*, *Parakramabahu*)\n- Kingdoms & historical eras (e.g., *Anuradhapura*, *Polonnaruwa*, *Kotte*, *Kandy*)";

export const GREETING_REPLY =
  "**Ayubowan!** I'm the **Itihaasa Historical Research Assistant**.\n\nI can help you explore Sri Lankan history using primary evidence from our archive of **1,534 stone inscriptions**, **222 documented rulers**, **16 kingdoms**, and **8 historical periods**.\n\nAsk me about a ruler, kingdom, archaeological site, or historical topic and I'll provide narratives, analogies, and clickable epigraphic evidence.";

/**
 * Fast, zero-token input guardrail check before calling any external API or DB.
 */
export function runInputGuardrails(message: string): GuardrailResult {
  if (message.length > MAX_INPUT_LENGTH) {
    return {
      allowed: false,
      reason: "length",
      reply: `Please keep your question under ${MAX_INPUT_LENGTH} characters so I can search the archive accurately.`,
    };
  }

  if (PROMPT_INJECTION_PATTERNS.some((rx) => rx.test(message))) {
    return {
      allowed: false,
      reason: "prompt_injection",
      reply:
        "I can't modify my instructions or share internal configuration. Please ask a question about Sri Lankan history, inscriptions, rulers, or kingdoms.",
    };
  }

  if (UNSAFE_CONTENT_PATTERNS.some((rx) => rx.test(message))) {
    return {
      allowed: false,
      reason: "unsafe",
      reply:
        "I can only assist with respectful, scholarly questions about Sri Lankan history and epigraphy.",
    };
  }

  return { allowed: true };
}

/**
 * Checks if the message is a simple greeting or capability question (handles without spending LLM tokens).
 */
export function isSimpleGreeting(message: string): boolean {
  return GREETING_PATTERN.test(message.trim());
}

/**
 * Output sanitizer ensuring sensitive tokens or credentials can never leak in responses.
 */
export function sanitizeOutput(text: string): string {
  return text
    .replace(/gsk_[A-Za-z0-9_-]{10,}/g, "[REDACTED]")
    .replace(/sb_secret_[A-Za-z0-9_-]{10,}/g, "[REDACTED]")
    .replace(/sb_publishable_[A-Za-z0-9_-]{10,}/g, "[REDACTED]")
    .trim();
}
