/**
 * Optional Vercel Serverless Proxy for MattStrat.
 * Keeps GEMINI_API_KEY strictly server-side instead of exposing it in client JS.
 *
 * Set GEMINI_API_KEY in Vercel → Project Settings → Environment Variables,
 * then paste https://<your-app>.vercel.app/api/strat into MattStrat Settings
 * → Optional Proxy Endpoint.
 */

interface ReqLike {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
}

interface ResLike {
  status: (code: number) => ResLike;
  setHeader: (key: string, value: string) => void;
  json: (payload: unknown) => void;
  end: () => void;
}

const ALLOWED_MODELS = new Set([
  'gemini-2.0-flash',
  'gemini-2.5-flash',
  'gemini-2.5-pro',
]);

function getEnv(key: string): string | undefined {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return proc?.env?.[key];
}

export default async function handler(req: ReqLike, res: ResLike): Promise<void> {
  const allowedOrigin = getEnv('ALLOWED_ORIGIN') || '*';
  res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed. Use POST.' });
    return;
  }

  const apiKey = getEnv('GEMINI_API_KEY')?.trim();
  if (!apiKey) {
    res.status(500).json({
      error: 'Missing GEMINI_API_KEY environment variable on Vercel.',
    });
    return;
  }

  const rawBody =
    typeof req.body === 'string'
      ? safeParseJson(req.body)
      : (req.body as Record<string, unknown> | undefined) ?? {};

  const prompt = typeof rawBody.prompt === 'string' ? rawBody.prompt.trim() : '';
  const mode = typeof rawBody.mode === 'string' ? rawBody.mode : 'stress_test';
  const requestedModel =
    typeof rawBody.model === 'string' ? rawBody.model.trim() : 'gemini-2.0-flash';
  const model = ALLOWED_MODELS.has(requestedModel) ? requestedModel : 'gemini-2.0-flash';

  if (!prompt) {
    res.status(400).json({ error: 'Request body must include a non-empty prompt string.' });
    return;
  }

  if (prompt.length > 60_000) {
    res.status(413).json({ error: 'Prompt payload exceeds 60,000 character limit.' });
    return;
  }

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: mode === 'stress_test' ? 0.6 : 0.45,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!upstream.ok) {
      const errText = await upstream.text();
      res.status(upstream.status).json({
        error: `Gemini upstream error (${upstream.status})`,
        detail: errText.slice(0, 300),
      });
      return;
    }

    const data = (await upstream.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    if (!text) {
      res.status(502).json({ error: 'Gemini returned an empty response.' });
      return;
    }

    res.status(200).json({ text });
  } catch (err) {
    res.status(500).json({
      error: 'Proxy request failed.',
      detail: err instanceof Error ? err.message : 'Unknown error',
    });
  }
}

function safeParseJson(str: string): Record<string, unknown> {
  try {
    return JSON.parse(str) as Record<string, unknown>;
  } catch {
    return {};
  }
}
