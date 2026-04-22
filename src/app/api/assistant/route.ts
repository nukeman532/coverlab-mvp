export const runtime = "nodejs";

import { z } from "zod";

import { generateAssistantAnswer } from "@/lib/openai";

const assistantSchema = z.object({
  question: z.string().min(2),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = assistantSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json({ error: "invalid_question" }, { status: 400 });
  }

  const result = await generateAssistantAnswer(parsed.data.question);
  return Response.json(result);
}
