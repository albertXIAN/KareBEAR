// Care step extraction shared by the local Express server (server.ts) and the
// Netlify Function (netlify/functions/extract-steps.mts).
//
// Privacy: the transcript lives only for the length of one call. It is never
// written to disk, a database or the logs.
//
// Cost: Gemini is OFF unless USE_GEMINI=true *and* GEMINI_API_KEY is set.
// With it off, the free built-in parser runs and no external API is called.

import { extractLocalStepsFromTranscript } from '../src/utils/careStoreLogic.ts';

export const MAX_TRANSCRIPT_CHARS = 20_000;

export interface ExtractEnv {
  USE_GEMINI?: string;
  GEMINI_API_KEY?: string;
}

export interface ExtractResult {
  status: number;
  body:
    | { steps: Array<{ title: string; detail: string }>; source: 'gemini' | 'local' }
    | { error: string };
}

export function geminiEnabled(env: ExtractEnv): boolean {
  const key = env.GEMINI_API_KEY?.trim();
  return env.USE_GEMINI?.trim().toLowerCase() === 'true' && !!key && key !== 'MY_GEMINI_API_KEY';
}

export async function extractSteps(rawBody: unknown, env: ExtractEnv): Promise<ExtractResult> {
  const body = (rawBody && typeof rawBody === 'object' ? rawBody : {}) as Record<string, unknown>;
  const transcript = typeof body.transcript === 'string' ? body.transcript.trim() : '';
  const recoveryFocus =
    typeof body.recoveryFocus === 'string' && body.recoveryFocus.trim()
      ? body.recoveryFocus.trim().slice(0, 100)
      : 'recovery';

  if (!transcript) {
    return { status: 400, body: { error: 'Transcript is required' } };
  }
  if (transcript.length > MAX_TRANSCRIPT_CHARS) {
    return { status: 413, body: { error: 'Transcript is too long' } };
  }

  if (geminiEnabled(env)) {
    try {
      const steps = await extractWithGemini(transcript, recoveryFocus, env.GEMINI_API_KEY!.trim());
      if (steps.length > 0) return { status: 200, body: { steps, source: 'gemini' } };
    } catch (err) {
      // Log only the error type: provider errors can echo the request, which holds the transcript.
      const name = err instanceof Error ? err.name : 'UnknownError';
      console.warn(`Gemini extraction failed (${name}); using the local parser.`);
    }
  }

  return { status: 200, body: { steps: extractLocalStepsFromTranscript(transcript), source: 'local' } };
}

async function extractWithGemini(transcript: string, recoveryFocus: string, apiKey: string) {
  // Loaded only when Gemini is switched on.
  const { GoogleGenAI, Type } = await import('@google/genai');
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `You extract parent-facing home-care steps from a care conversation transcript for a child recovering from ${recoveryFocus}.
Return ONLY a JSON array of 1 to 6 short, actionable care steps that were explicitly stated in the transcript.
Do NOT invent doses, medicines, or instructions not present in the transcript.
Each item must have:
- "title": short action title (2 to 5 words, e.g. "Cold sips", "Pain medicine", "Quiet rest")
- "detail": clear 1-sentence instruction including any stated amount (e.g. "5 mL") or clock time (e.g. "8:00 AM") so a parent can review and approve it.

Transcript:
"""
${transcript}
"""`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            detail: { type: Type.STRING },
          },
          required: ['title', 'detail'],
        },
      },
    },
  });

  const parsed = JSON.parse(response.text?.trim() || '[]');
  if (!Array.isArray(parsed)) return [];
  return parsed
    .filter((item) => item && typeof item.title === 'string' && typeof item.detail === 'string')
    .map((item) => ({ title: item.title.trim(), detail: item.detail.trim() }))
    .filter((item) => item.title.length > 0 || item.detail.length > 0);
}
