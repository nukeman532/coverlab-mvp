import "server-only";

import { buildFallbackAnswer, retrieveKnowledge } from "@/lib/knowledge";
import type { AssistantResult } from "@/lib/types";

const OPENROUTER_CHAT_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENAI_RESPONSES_URL = "https://api.openai.com/v1/responses";
const GROQ_TRANSCRIPTIONS_URL = "https://api.groq.com/openai/v1/audio/transcriptions";
const OPENAI_TRANSCRIPTIONS_URL = "https://api.openai.com/v1/audio/transcriptions";

type ChatCompletionsPayload = {
  choices?: Array<{ message?: { content?: string } }>;
};

type ResponseTextContent = { type?: string; text?: string };
type ResponsesPayload = {
  output_text?: string;
  output?: Array<{ content?: ResponseTextContent[] }>;
};

function getResponsesOutputText(payload: ResponsesPayload) {
  if (typeof payload?.output_text === "string" && payload.output_text.length > 0) {
    return payload.output_text;
  }
  const fragments =
    payload?.output
      ?.flatMap((item) => item.content ?? [])
      ?.filter((item) => item?.type === "output_text")
      ?.map((item) => item?.text)
      ?.filter(Boolean) ?? [];
  return fragments.join("\n").trim();
}

export async function generateAssistantAnswer(
  question: string,
): Promise<AssistantResult> {
  const snippets = retrieveKnowledge(question);
  const context = (snippets.length > 0 ? snippets : buildFallbackAnswer(question).snippets)
    .map((snippet) => `# ${snippet.title}\n${snippet.content}`)
    .join("\n\n");

  const systemPrompt =
    "Ты бренд-ассистент по кастомным спортивным чехлам. Отвечай кратко, дружелюбно и только на основе контекста. Если данных не хватает, честно скажи это и предложи оставить заявку.";
  const userPrompt = `Контекст:\n${context}\n\nВопрос пользователя:\n${question}`;

  const openRouterKey = process.env.OPENROUTER_API_KEY;
  if (openRouterKey) {
    const model = process.env.OPENROUTER_CHAT_MODEL || "openai/gpt-4o-mini";
    try {
      const response = await fetch(OPENROUTER_CHAT_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openRouterKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": process.env.APP_URL || "https://coverlab-mvp.vercel.app",
          "X-Title": "CoverLab Assistant",
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
      });
      if (response.ok) {
        const payload = (await response.json()) as ChatCompletionsPayload;
        const answer = payload.choices?.[0]?.message?.content?.trim();
        if (answer) return { answer, snippets, model };
      }
    } catch {
      // fall through to OpenAI or fallback
    }
  }

  const openAiKey = process.env.OPENAI_API_KEY;
  if (openAiKey) {
    const model = process.env.OPENAI_CHAT_MODEL || "gpt-4o-mini";
    try {
      const response = await fetch(OPENAI_RESPONSES_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openAiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          instructions: systemPrompt,
          input: [
            {
              role: "user",
              content: [{ type: "input_text", text: userPrompt }],
            },
          ],
        }),
      });
      if (response.ok) {
        const payload = (await response.json()) as ResponsesPayload;
        const answer = getResponsesOutputText(payload);
        if (answer) return { answer, snippets, model };
      }
    } catch {
      // fall through
    }
  }

  const fallback = buildFallbackAnswer(question);
  return {
    answer: fallback.answer,
    snippets: fallback.snippets,
    model: null,
  };
}

export async function transcribeAudio(file: File) {
  const groqKey = process.env.GROQ_API_KEY;
  if (groqKey) {
    const model = process.env.GROQ_TRANSCRIBE_MODEL || "whisper-large-v3-turbo";
    const formData = new FormData();
    formData.set("file", file);
    formData.set("model", model);
    const response = await fetch(GROQ_TRANSCRIPTIONS_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${groqKey}` },
      body: formData,
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Groq transcription failed: ${errorText}`);
    }
    const payload = (await response.json()) as { text?: string };
    return { text: payload.text ?? "", model };
  }

  const openAiKey = process.env.OPENAI_API_KEY;
  if (openAiKey) {
    const model = process.env.OPENAI_TRANSCRIBE_MODEL || "gpt-4o-mini-transcribe";
    const formData = new FormData();
    formData.set("file", file);
    formData.set("model", model);
    const response = await fetch(OPENAI_TRANSCRIPTIONS_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${openAiKey}` },
      body: formData,
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Transcription failed: ${errorText}`);
    }
    const payload = (await response.json()) as { text?: string };
    return { text: payload.text ?? "", model };
  }

  throw new Error("No transcription provider configured (set GROQ_API_KEY or OPENAI_API_KEY).");
}
