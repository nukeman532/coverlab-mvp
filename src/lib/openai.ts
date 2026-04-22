import "server-only";

import { buildFallbackAnswer, retrieveKnowledge } from "@/lib/knowledge";
import type { AssistantResult } from "@/lib/types";

const RESPONSES_URL = "https://api.openai.com/v1/responses";
const TRANSCRIPTIONS_URL = "https://api.openai.com/v1/audio/transcriptions";

type ResponseTextContent = {
  type?: string;
  text?: string;
};

type ResponsesPayload = {
  output_text?: string;
  output?: Array<{
    content?: ResponseTextContent[];
  }>;
};

function getOutputText(payload: ResponsesPayload) {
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
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    const fallback = buildFallbackAnswer(question);
    return {
      answer: fallback.answer,
      snippets: fallback.snippets,
      model: null,
    };
  }

  const model = process.env.OPENAI_CHAT_MODEL || "gpt-5-mini";
  const context = (snippets.length > 0 ? snippets : buildFallbackAnswer(question).snippets)
    .map((snippet) => `# ${snippet.title}\n${snippet.content}`)
    .join("\n\n");

  const response = await fetch(RESPONSES_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      instructions:
        "Ты бренд-ассистент по кастомным спортивным чехлам. Отвечай кратко, дружелюбно и только на основе контекста. Если данных не хватает, честно скажи это и предложи оставить заявку.",
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: `Контекст:\n${context}\n\nВопрос пользователя:\n${question}`,
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const fallback = buildFallbackAnswer(question);
    return {
      answer: fallback.answer,
      snippets: fallback.snippets,
      model: null,
    };
  }

  const payload = (await response.json()) as ResponsesPayload;
  const answer = getOutputText(payload) || buildFallbackAnswer(question).answer;

  return {
    answer,
    snippets,
    model,
  };
}

export async function transcribeAudio(file: File) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured.");
  }

  const model = process.env.OPENAI_TRANSCRIBE_MODEL || "gpt-4o-mini-transcribe";
  const formData = new FormData();
  formData.set("file", file);
  formData.set("model", model);

  const response = await fetch(TRANSCRIPTIONS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Transcription failed: ${errorText}`);
  }

  const payload = (await response.json()) as { text?: string };
  return {
    text: payload.text ?? "",
    model,
  };
}
