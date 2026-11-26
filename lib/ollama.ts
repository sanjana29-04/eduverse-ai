import https from "https";

export type ChatAttachment = {
  name: string;
  mimeType: string;
  data: string;
};

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
  attachments?: ChatAttachment[];
};

const GEMINI_FALLBACK_MODELS = [
  "gemini-3-flash-preview",
  "gemini-3.8-flash",
  "gemini-flash-latest",
  "gemini-flash-lite-latest",
  "gemini-3.1-flash-lite-preview",
];

function postJsonHttps(url: string, body: unknown, timeoutMs = 35000): Promise<{ status: number; text: string }> {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(body);
    const req = https.request(
      url,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(payload),
        },
        timeout: timeoutMs,
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => {
          data += chunk;
        });
        res.on("end", () => resolve({ status: res.statusCode ?? 500, text: data }));
      },
    );
    req.on("timeout", () => req.destroy(new Error("Request timed out")));
    req.on("error", reject);
    req.end(payload);
  });
}

async function* streamOllama(messages: ChatMessage[], ollamaUrl: string, ollamaModel: string) {
  const res = await fetch(`${ollamaUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: ollamaModel,
      messages: messages.map(({ role, content }) => ({ role, content })),
      stream: true,
      options: { temperature: 0.6 },
    }),
  });
  if (!res.ok || !res.body) throw new Error(`Ollama ${res.status}: ${await res.text()}`);
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.trim()) continue;
      const json = JSON.parse(line);
      const chunk = json.message?.content;
      if (chunk) yield chunk as string;
    }
  }
}

async function* callGemini(messages: ChatMessage[], apiKey: string, primaryModel: string) {
  const systemMsg = messages.find((m) => m.role === "system")?.content;
  const contents = messages
    .filter((m) => m.role !== "system")
    .map((m) => {
      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
      if (m.attachments?.length) {
        for (const att of m.attachments) {
          parts.push({ inlineData: { mimeType: att.mimeType, data: att.data } });
        }
      }
      parts.push({ text: m.content });
      return {
        role: m.role === "assistant" ? "model" : "user",
        parts,
      };
    });

  const payload = {
    ...(systemMsg ? { systemInstruction: { parts: [{ text: systemMsg }] } } : {}),
    contents,
    generationConfig: { temperature: 0.6 },
  };

  const modelsToTry = Array.from(new Set([primaryModel, ...GEMINI_FALLBACK_MODELS]));
  let lastError = "Gemini request failed.";

  for (const model of modelsToTry) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const { status, text } = await postJsonHttps(url, payload);
    if (status >= 200 && status < 300) {
      const data = JSON.parse(text);
      const reply =
        data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
      if (reply) yield reply;
      return;
    }

    let detail = text;
    try {
      const parsed = JSON.parse(text);
      if (parsed?.error?.message) detail = parsed.error.message;
    } catch {
      // Keep raw error text
    }
    lastError = `Gemini (${status} on ${model}): ${detail}`;

    if (status !== 404 && status !== 503 && status !== 429) {
      throw new Error(lastError);
    }
  }

  throw new Error(lastError);
}

/**
 * Streams chat completions using Gemini API or local Ollama based on AI_PROVIDER / available credentials.
 */
export async function* streamChat(messages: ChatMessage[]) {
  const provider = (process.env.AI_PROVIDER || "").toLowerCase();
  const ollamaUrl = process.env.OLLAMA_URL;
  const ollamaModel = process.env.OLLAMA_MODEL || "qwen2.5:3b";
  const rawGeminiKey = process.env.GEMINI_API_KEY?.trim() || "";
  const geminiKey = rawGeminiKey && !rawGeminiKey.startsWith("PASTE_YOUR_") ? rawGeminiKey : "";
  const geminiModel = process.env.GEMINI_MODEL || process.env.NEXT_PUBLIC_GEMINI_MODEL || "gemini-3-flash-preview";

  const hasAttachments = messages.some((m) => m.attachments && m.attachments.length > 0);

  if (provider === "gemini" || hasAttachments) {
    if (!geminiKey) {
      throw new Error("GEMINI_API_KEY in .env.local is required for Gemini or PDF/Image analysis.");
    }
    yield* callGemini(messages, geminiKey, geminiModel);
    return;
  }

  if (ollamaUrl) {
    try {
      yield* streamOllama(messages, ollamaUrl, ollamaModel);
      return;
    } catch (ollamaErr) {
      if (!geminiKey) throw ollamaErr;
    }
  }

  if (geminiKey) {
    yield* callGemini(messages, geminiKey, geminiModel);
    return;
  }

  throw new Error("No local Ollama server or GEMINI_API_KEY configured.");
}
