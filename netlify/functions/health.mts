export default async (): Promise<Response> =>
  new Response(JSON.stringify({ status: 'ok', service: 'KareBEAR' }), {
    headers: { 'Content-Type': 'application/json' },
  });

export const config = { path: '/api/health' };
