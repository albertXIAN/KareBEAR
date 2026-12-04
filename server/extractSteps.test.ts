import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractSteps, geminiEnabled, MAX_TRANSCRIPT_CHARS } from './extractSteps.ts';
import handler from '../netlify/functions/extract-steps.mts';

const transcript = 'Give 5 mL of pain medicine at 8:00 AM. Offer small cold sips of water every hour.';

test('Gemini stays off unless USE_GEMINI=true and a real key are both set', () => {
  assert.equal(geminiEnabled({}), false);
  assert.equal(geminiEnabled({ GEMINI_API_KEY: 'real-key' }), false);
  assert.equal(geminiEnabled({ USE_GEMINI: 'true' }), false);
  assert.equal(geminiEnabled({ USE_GEMINI: 'true', GEMINI_API_KEY: 'MY_GEMINI_API_KEY' }), false);
  assert.equal(geminiEnabled({ USE_GEMINI: 'TRUE', GEMINI_API_KEY: 'real-key' }), true);
});

test('with a key but no switch, the local parser runs and no API is called', async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = () => { throw new Error('network call attempted'); };
  try {
    const result = await extractSteps({ transcript }, { GEMINI_API_KEY: 'real-key' });
    assert.equal(result.status, 200);
    assert.ok('source' in result.body && result.body.source === 'local');
    assert.ok('steps' in result.body && result.body.steps.length > 0);
  } finally {
    globalThis.fetch = realFetch;
  }
});

test('rejects empty and oversized transcripts', async () => {
  assert.equal((await extractSteps({ transcript: '  ' }, {})).status, 400);
  assert.equal((await extractSteps({ transcript: 'a'.repeat(MAX_TRANSCRIPT_CHARS + 1) }, {})).status, 413);
});

test('Netlify function returns steps with no-store and rejects GET', async () => {
  const ok = await handler(new Request('http://x/api/extract-steps', { method: 'POST', body: JSON.stringify({ transcript }) }));
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get('cache-control'), 'no-store');
  const data = await ok.json();
  assert.equal(data.source, 'local');
  assert.ok(data.steps.length > 0);

  assert.equal((await handler(new Request('http://x/api/extract-steps'))).status, 405);
  assert.equal((await handler(new Request('http://x/api/extract-steps', { method: 'POST', body: '{bad' }))).status, 400);
});
