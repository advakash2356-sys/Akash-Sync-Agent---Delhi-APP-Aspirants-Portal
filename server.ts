/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Full-Stack Express Server for AppiX
 * - Serves Gemini Neural TTS (gemini-3.8-flash-lite-tts) & Audio Transcription (gemini-3.5-transcribe)
 *   strictly server-side using process.env.GEMINI_API_KEY
 * - Mounts Vite dev middleware in development and serves dist/ in production on port 3000
 */

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_VOICES = new Set(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr']);
const ALLOWED_AUDIO_MIME_PREFIXES = [
  'audio/webm',
  'audio/mp4',
  'audio/mpeg',
  'audio/mp3',
  'audio/ogg',
  'audio/wav',
  'audio/x-wav',
  'audio/aac',
];

let cachedAi: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets or use Instant Browser Voice.');
  }
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedAi;
}

function getReadableErrorMessage(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY is not configured')) {
    return { status: 503, message: raw };
  }
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message: 'AI Voice API key was rejected. Check your Gemini API key in Settings > Secrets, or switch to Instant Browser Voice.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'AI Voice rate limit reached. Try again shortly or switch to Instant Browser Voice.',
    };
  }
  return {
    status: 502,
    message: raw || 'AI Voice service encountered an unexpected error.',
  };
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '14mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, aiVoiceConfigured: Boolean(process.env.GEMINI_API_KEY) });
  });

  // Server-side Gemini Neural TTS (gemini-3.8-flash-lite-tts) -> returns base64 WAV
  app.post('/api/voice/tts', async (req, res) => {
    try {
      const body = req.body as {
        text?: unknown;
        voiceName?: unknown;
        style?: unknown;
      };

      const rawText = typeof body?.text === 'string' ? body.text.trim() : '';
      if (!rawText) {
        res.status(400).json({ error: 'Text to speak is required.' });
        return;
      }

      const clippedText = rawText.slice(0, 3500);
      const requestedVoice = typeof body?.voiceName === 'string' ? body.voiceName : 'Kore';
      const voiceName = ALLOWED_VOICES.has(requestedVoice) ? requestedVoice : 'Kore';
      const style =
        typeof body?.style === 'string' && body.style.trim().length > 0
          ? body.style.trim().slice(0, 140)
          : 'Clear, articulate Indian legal educator reading exam questions and statutory rules at a steady pace';

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: clippedText,
                speechMetadata: {
                  style,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({ error: 'AI Voice returned no audio data. Please retry or use Browser Voice.' });
        return;
      }

      res.json({
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
        voiceName,
      });
    } catch (err) {
      const parsed = getReadableErrorMessage(err);
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  // Server-side Gemini Audio Transcription (gemini-3.5-transcribe)
  app.post('/api/voice/transcribe', async (req, res) => {
    try {
      const body = req.body as {
        audioBase64?: unknown;
        mimeType?: unknown;
        mode?: unknown;
      };

      const audioBase64 = typeof body?.audioBase64 === 'string' ? body.audioBase64.trim() : '';
      const rawMime = typeof body?.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : 'audio/webm';
      const baseMime = rawMime.split(';')[0].trim();

      if (!audioBase64) {
        res.status(400).json({ error: 'Audio recording payload is required.' });
        return;
      }

      const validMime = ALLOWED_AUDIO_MIME_PREFIXES.some((prefix) => baseMime.startsWith(prefix))
        ? baseMime
        : 'audio/webm';

      const isCommandMode = body?.mode === 'command';
      const instruction = isCommandMode
        ? 'Transcribe this short voice command accurately. The speaker is answering a multiple-choice Indian law quiz and may say Option A, Option B, Option C, Option D, Next, Repeat, Play Answer, Old versus New, Flip, Hint, Skip, Fold, Knew It, or Practice. Return only the spoken words.'
        : 'Transcribe this Indian criminal law oral study answer accurately. Preserve Indian legal statutes and terms such as BNSS, BNS, BSA, CrPC, IPC, IEA, NDPS, POCSO, PCA, PMLA, Section, Proviso, Cognizable, Non-bailable, Magistrate, DySP, FIR, and Supreme Court case names. Return only the clean verbatim transcript.';

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: validMime,
                data: audioBase64,
              },
            },
            { text: instruction },
          ],
        },
      });

      const transcript = (response.text ?? '').trim();
      res.json({ transcript });
    } catch (err) {
      const parsed = getReadableErrorMessage(err);
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get(/^(?!\/api).*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`AppiX server running at http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start AppiX server:', err);
  process.exit(1);
});
