"use client";

import { useEffect, useState } from "react";

type AssistantResponse = {
  answer: string;
  snippets: Array<{
    id: string;
    title: string;
  }>;
  model: string | null;
};

function getActorId() {
  const key = "coverlab-actor-id";
  const current = window.localStorage.getItem(key);
  if (current) {
    return current;
  }

  const created = crypto.randomUUID();
  window.localStorage.setItem(key, created);
  return created;
}

async function track(stage: string) {
  const actorId = getActorId();

  await fetch("/api/analytics", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      source: "web",
      actorId,
      stage,
    }),
  });
}

export function AssistantPanel() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<AssistantResponse | null>(null);
  const [transcription, setTranscription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    void track("landing_view");
  }, []);

  async function askAssistant() {
    if (!question.trim()) {
      setError("Сначала задай вопрос про бренд, цену или кастомизацию.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await track("assistant_started");

      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question,
        }),
      });

      if (!response.ok) {
        throw new Error("assistant_error");
      }

      const payload = (await response.json()) as AssistantResponse;
      setAnswer(payload);
    } catch {
      setError("Ассистент пока недоступен. Можно продолжить через конфигуратор.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAudioChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.set("audio", file);

      const response = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("transcription_error");
      }

      const payload = (await response.json()) as { text: string };
      setTranscription(payload.text);
      setQuestion(payload.text);
    } catch {
      setError(
        "Голосовой ввод подключён, но для него нужен OPENAI_API_KEY. Пока можешь задать вопрос текстом.",
      );
    } finally {
      setLoading(false);
      event.target.value = "";
    }
  }

  return (
    <section className="rounded-[2rem] border border-white/45 bg-white/72 p-6 shadow-[0_24px_70px_rgba(24,18,8,0.12)] backdrop-blur xl:p-8">
      <div className="flex flex-col gap-3">
        <p className="text-xs uppercase tracking-[0.34em] text-stone-500">
          RAG Assistant
        </p>
        <h2 className="max-w-xl text-2xl font-semibold text-stone-950">
          Спроси про бренд, сценарий кастомизации, цену или предзаказ.
        </h2>
        <p className="max-w-2xl text-sm leading-7 text-stone-600">
          Ассистент работает на базе локальной knowledge base и может использовать
          OpenAI для более живого ответа. Голосовой сценарий тоже подготовлен.
        </p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-[1.8rem] border border-black/8 bg-stone-950 p-5 text-stone-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
          <label className="text-xs uppercase tracking-[0.25em] text-stone-400">
            Вопрос
          </label>
          <textarea
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Например: чем отличается Duo Case от Travel Roll?"
            className="mt-3 h-40 w-full resize-none rounded-[1.4rem] border border-white/10 bg-white/6 px-4 py-4 text-sm outline-none placeholder:text-stone-500"
          />
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void askAssistant()}
              disabled={loading}
              className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-stone-950 transition hover:translate-y-[-1px] hover:shadow-[0_12px_28px_rgba(255,179,71,0.32)] disabled:opacity-60"
            >
              {loading ? "Думаю..." : "Спросить ассистента"}
            </button>
            <label className="rounded-full border border-white/12 px-5 py-3 text-sm font-medium text-stone-100 transition hover:border-white/24">
              Загрузить голосовое
              <input
                type="file"
                accept="audio/*"
                onChange={handleAudioChange}
                className="hidden"
              />
            </label>
          </div>
          {transcription ? (
            <p className="mt-4 text-sm text-stone-300">
              Распознано: <span className="text-white">{transcription}</span>
            </p>
          ) : null}
          {error ? <p className="mt-4 text-sm text-orange-300">{error}</p> : null}
        </div>

        <div className="rounded-[1.8rem] border border-black/8 bg-[linear-gradient(160deg,rgba(255,245,228,0.92),rgba(248,239,230,0.76))] p-5">
          <p className="text-xs uppercase tracking-[0.25em] text-stone-500">
            Ответ
          </p>
          <div className="mt-4 min-h-56 rounded-[1.4rem] bg-white/70 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]">
            {answer ? (
              <>
                <p className="whitespace-pre-line text-sm leading-7 text-stone-700">
                  {answer.answer}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {answer.snippets.map((snippet) => (
                    <span
                      key={snippet.id}
                      className="rounded-full bg-stone-950 px-3 py-1 text-xs font-medium text-stone-50"
                    >
                      {snippet.title}
                    </span>
                  ))}
                </div>
                <p className="mt-4 text-xs text-stone-500">
                  {answer.model
                    ? `LLM mode: ${answer.model}`
                    : "Fallback mode: локальная база знаний"}
                </p>
              </>
            ) : (
              <p className="text-sm leading-7 text-stone-500">
                Здесь появится ответ. Хорошие стартовые вопросы: «Какая логика
                цены?», «Что можно персонализировать?», «Как отправляется заявка
                менеджеру?».
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
