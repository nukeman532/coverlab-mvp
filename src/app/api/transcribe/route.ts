export const runtime = "nodejs";

import { transcribeAudio } from "@/lib/openai";

export async function POST(request: Request) {
  const formData = await request.formData();
  const audio = formData.get("audio");

  if (!(audio instanceof File)) {
    return Response.json({ error: "audio_required" }, { status: 400 });
  }

  try {
    const result = await transcribeAudio(audio);
    return Response.json(result);
  } catch (error) {
    return Response.json(
      {
        error: error instanceof Error ? error.message : "transcription_failed",
      },
      { status: 500 },
    );
  }
}
