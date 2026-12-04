// Netlify Function for POST /api/extract-steps. Same logic as the local Express server.
// Gemini stays off (no API credits used) unless USE_GEMINI=true is set in Netlify's environment variables.
import { extractSteps } from '../../server/extractSteps.ts';

export default async (req: Request): Promise<Response> => {
  const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: { ...headers, Allow: 'POST' } });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), { status: 400, headers });
  }

  const result = await extractSteps(body, {
    USE_GEMINI: process.env.USE_GEMINI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  });
  return new Response(JSON.stringify(result.body), { status: result.status, headers });
};

export const config = { path: '/api/extract-steps' };
