import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI, LiveServerMessage, Modality, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured. Please check Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('PERMISSION_DENIED') || raw.includes('403') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message:
        'API authentication error. Please verify your Gemini API key in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429') || raw.includes('billing')) {
    return {
      status: 429,
      message:
        'Quota limit reached or a billing-enabled paid API key is required for this model. Select a paid key in Settings > Secrets to continue.',
    };
  }
  if (raw.includes('NOT_FOUND') || raw.includes('404')) {
    return {
      status: 404,
      message: `Requested model or interaction was not found: ${raw}`,
    };
  }
  return { status: 500, message: raw || 'Unexpected server error.' };
}

// Strict file upload allowlists
const DOC_MIME_BY_EXT: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
};

const ALLOWED_DOC_MIMES = new Set(Object.values(DOC_MIME_BY_EXT));

const ALLOWED_MEDIA_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/mp4',
  'audio/webm',
  'audio/ogg',
]);

const ALLOWED_TARGET_LANGUAGES = new Set([
  'es',
  'fr',
  'de',
  'ja',
  'hi',
  'pt',
  'ko',
  'zh',
  'it',
  'ar',
  'en',
  'nl',
  'sv',
  'tr',
]);

const uploadDocs = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
});

const uploadMedia = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

function cosineSimilarity(a: number[], b: number[]): number {
  if (!a.length || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // =========================================================================
  // 1. ANALYZE DOCS & FILES (gemini-4-hydrogen)
  // =========================================================================
  app.post('/api/docs/analyze', uploadDocs.single('file'), async (req, res) => {
    let uploadedFileName: string | null = null;
    try {
      const file = req.file;
      if (!file) {
        return res.status(400).json({ error: 'Please upload a PDF, DOCX, XLSX, or PPTX file.' });
      }

      const ext = path.extname(file.originalname || '').toLowerCase();
      const resolvedMime = ALLOWED_DOC_MIMES.has(file.mimetype)
        ? file.mimetype
        : DOC_MIME_BY_EXT[ext];

      if (!resolvedMime || !ALLOWED_DOC_MIMES.has(resolvedMime)) {
        return res.status(400).json({
          error: 'Unsupported file format. Accepted formats: .pdf, .docx, .xlsx, .pptx.',
        });
      }

      const rawQuestion = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
      const question = rawQuestion.slice(0, 1000) ||
        'Summarize key points, extract structured data, and identify brand, audience, and campaign messaging signals.';

      const ai = getGeminiClient();

      // Use inlineData for files <= 15MB, Files API for larger files
      let filePart:
        | { inlineData: { mimeType: string; data: string } }
        | { fileData: { fileUri: string; mimeType: string } };

      if (file.size <= 15 * 1024 * 1024) {
        filePart = {
          inlineData: {
            mimeType: resolvedMime,
            data: file.buffer.toString('base64'),
          },
        };
      } else {
        const blob = new Blob([new Uint8Array(file.buffer)], { type: resolvedMime });
        const uploaded = await ai.files.upload({
          file: blob,
          config: { mimeType: resolvedMime, displayName: file.originalname.slice(0, 120) },
        });
        uploadedFileName = uploaded.name ?? null;
        if (!uploaded.uri) {
          throw new Error('Failed to obtain uploaded file URI from Files API.');
        }
        filePart = {
          fileData: {
            fileUri: uploaded.uri,
            mimeType: resolvedMime,
          },
        };
      }

      const promptPart = {
        text: `Analyze the attached document (${file.originalname}) thoroughly.
Answer the user's question grounded strictly in the document content, summarize key points, extract concrete structured facts/metrics, and suggest optional creative brief fields if brand/audience signals appear in the document.

User Question: ${question}`,
      };

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts: [filePart, promptPart] },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description: 'Concise executive summary grounded in the uploaded document.',
              },
              answer: {
                type: Type.STRING,
                description: 'Direct, evidence-backed answer to the user question.',
              },
              keyTakeaways: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 to 8 concrete takeaways extracted from the document.',
              },
              structuredData: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    value: { type: Type.STRING },
                    sourceContext: { type: Type.STRING },
                  },
                },
                description: 'Structured facts, numbers, dates, or deliverables found in the file.',
              },
              suggestedBriefImports: {
                type: Type.OBJECT,
                properties: {
                  brandName: { type: Type.STRING },
                  productCategory: { type: Type.STRING },
                  emotionalTension: { type: Type.STRING },
                  targetAudience: { type: Type.STRING },
                  taglineIdeas: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
              },
            },
            required: ['summary', 'answer', 'keyTakeaways', 'structuredData'],
          },
        },
      });

      const rawJson = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawJson);

      return res.json({
        fileName: file.originalname,
        mimeType: resolvedMime,
        fileSize: file.size,
        question,
        ...parsed,
      });
    } catch (err) {
      console.error('Document analysis error:', err);
      const { status, message } = formatApiError(err);
      return res.status(status).json({ error: message });
    } finally {
      if (uploadedFileName) {
        try {
          const ai = getGeminiClient();
          await ai.files.delete({ name: uploadedFileName });
        } catch {
          // Best-effort cleanup
        }
      }
    }
  });

  // =========================================================================
  // 2. RUN DEEP RESEARCH (deep-research-preview-04-2026 via Interactions API)
  //    + Fast Grounded Search (gemini-4-hydrogen + googleSearch)
  // =========================================================================
  app.post('/api/research/start', async (req, res) => {
    try {
      const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
      if (!prompt || prompt.length > 2000) {
        return res.status(400).json({ error: 'Please provide a research prompt (1–2000 chars).' });
      }
      const collaborativePlanning = Boolean(req.body?.collaborativePlanning);
      const previousInteractionId =
        typeof req.body?.previousInteractionId === 'string' &&
        /^[a-zA-Z0-9_\-\.]+$/.test(req.body.previousInteractionId)
          ? req.body.previousInteractionId
          : undefined;

      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        input: prompt,
        agent: 'deep-research-preview-04-2026',
        background: true,
        agent_config: {
          type: 'deep-research',
          thinking_summaries: 'auto',
          collaborative_planning: collaborativePlanning,
        },
        ...(previousInteractionId ? { previous_interaction_id: previousInteractionId } : {}),
      });

      return res.json({
        interactionId: interaction.id,
        status: interaction.status ?? 'in_progress',
      });
    } catch (err) {
      console.error('Deep Research start error:', err);
      const { status, message } = formatApiError(err);
      return res.status(status).json({ error: message });
    }
  });

  app.get('/api/research/:id', async (req, res) => {
    try {
      const interactionId = req.params.id;
      if (!interactionId || !/^[a-zA-Z0-9_\-\.]+$/.test(interactionId)) {
        return res.status(400).json({ error: 'Invalid interaction ID.' });
      }

      const ai = getGeminiClient();
      const result = (await ai.interactions.get(interactionId)) as {
        id: string;
        status?: string;
        error?: unknown;
        steps?: Array<{
          type?: string;
          summary?: Array<{ type?: string; text?: string }>;
          content?: Array<{ type?: string; text?: string }>;
          arguments?: { queries?: string[]; urls?: string[] };
          result?: unknown;
        }>;
      };

      let fullOutput = '';
      const progressSteps: Array<{ kind: string; detail: string }> = [];
      const sourceMap = new Map<string, { title: string; uri: string }>();

      for (const step of result.steps ?? []) {
        if (step.type === 'thought') {
          const summaryText = Array.isArray(step.summary)
            ? step.summary
                .map((part) => (typeof part?.text === 'string' ? part.text : ''))
                .join('')
                .trim()
            : '';
          if (summaryText) {
            progressSteps.push({ kind: 'Reasoning', detail: summaryText });
          }
        } else if (step.type === 'google_search_call') {
          const queries = step.arguments?.queries ?? [];
          if (queries.length > 0) {
            progressSteps.push({ kind: 'Web Search', detail: queries.join(' · ') });
          }
        } else if (step.type === 'url_context_call') {
          const urls = step.arguments?.urls ?? [];
          if (urls.length > 0) {
            progressSteps.push({ kind: 'Reading Source', detail: urls.join(', ') });
          }
        } else if (step.type === 'google_search_result' || step.type === 'url_context_result') {
          const rawResults = Array.isArray(step.result) ? step.result : [];
          for (const item of rawResults) {
            if (item && typeof item === 'object') {
              const rec = item as { url?: string; uri?: string; title?: string };
              const uri = rec.url || rec.uri || '';
              if (uri && isSafeHttpUrl(uri)) {
                sourceMap.set(uri, { title: rec.title || uri, uri });
              }
            }
          }
        } else if (step.type === 'model_output') {
          for (const part of step.content ?? []) {
            if (part?.type === 'text' && typeof part.text === 'string') {
              fullOutput += part.text;
            }
          }
        }
      }

      return res.json({
        interactionId: result.id,
        status: result.status ?? 'in_progress',
        steps: progressSteps.slice(-24),
        reportText: fullOutput,
        sources: Array.from(sourceMap.values()).slice(0, 40),
        error: result.error ? String(result.error) : null,
      });
    } catch (err) {
      console.error('Deep Research poll error:', err);
      const { status, message } = formatApiError(err);
      return res.status(status).json({ error: message });
    }
  });

  app.post('/api/research/quick', async (req, res) => {
    try {
      const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
      if (!prompt || prompt.length > 2000) {
        return res.status(400).json({ error: 'Please provide a research topic (1–2000 chars).' });
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `You are a senior brand strategy researcher. Conduct concise, cited market and cultural research for this creative brief question. Organize your findings with clear headings: Cultural Context, Competitor Tropes to Avoid, Audience Insights, and Creative Angles.\n\nResearch Topic: ${prompt}`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const sourceMap = new Map<string, { title: string; uri: string }>();
      for (const chunk of chunks) {
        const uri = chunk.web?.uri;
        if (uri && isSafeHttpUrl(uri)) {
          sourceMap.set(uri, { title: chunk.web?.title || uri, uri });
        }
      }

      return res.json({
        reportText: response.text ?? '',
        sources: Array.from(sourceMap.values()).slice(0, 30),
      });
    } catch (err) {
      console.error('Grounded web research error:', err);
      const { status, message } = formatApiError(err);
      return res.status(status).json({ error: message });
    }
  });

  // =========================================================================
  // 3. SMART SEARCH & MATCH (gemini-embedding-2 cosine similarity)
  // =========================================================================
  app.post('/api/match', uploadMedia.single('media'), async (req, res) => {
    try {
      const queryText = typeof req.body?.queryText === 'string' ? req.body.queryText.trim() : '';
      const rawItems = typeof req.body?.items === 'string' ? req.body.items : '[]';
      const mediaFile = req.file;

      if (!queryText && !mediaFile) {
        return res
          .status(400)
          .json({ error: 'Provide a search phrase, an image, or an audio clip to match.' });
      }

      if (mediaFile && !ALLOWED_MEDIA_MIMES.has(mediaFile.mimetype)) {
        return res.status(400).json({
          error:
            'Unsupported media type for multimodal matching. Use PNG, JPEG, WebP, MP3, WAV, MP4, WebM, or OGG.',
        });
      }

      let parsedItems: Array<{ id: string; title: string; category: string; text: string }> = [];
      try {
        const arr = JSON.parse(rawItems);
        if (Array.isArray(arr)) {
          parsedItems = arr
            .filter(
              (x) =>
                x &&
                typeof x.id === 'string' &&
                typeof x.text === 'string' &&
                x.text.trim().length > 0
            )
            .slice(0, 40)
            .map((x) => ({
              id: x.id.slice(0, 120),
              title: typeof x.title === 'string' ? x.title.slice(0, 200) : 'Untitled',
              category: typeof x.category === 'string' ? x.category.slice(0, 80) : 'Item',
              text: x.text.slice(0, 2000),
            }));
        }
      } catch {
        return res.status(400).json({ error: 'Invalid candidate items payload.' });
      }

      if (parsedItems.length === 0) {
        return res.status(400).json({ error: 'No searchable campaign items available.' });
      }

      const ai = getGeminiClient();

      // Build unified multimodal query parts for gemini-embedding-2
      const queryParts: Array<
        { text: string } | { inlineData: { data: string; mimeType: string } }
      > = [];
      if (queryText) {
        queryParts.push({ text: queryText.slice(0, 1500) });
      }
      if (mediaFile) {
        queryParts.push({
          inlineData: {
            data: mediaFile.buffer.toString('base64'),
            mimeType: mediaFile.mimetype,
          },
        });
      }

      const queryEmbeddingRes = await ai.models.embedContent({
        model: 'gemini-embedding-2',
        contents: [{ parts: queryParts }],
      });

      const queryVector = queryEmbeddingRes.embeddings?.[0]?.values;
      if (!queryVector || queryVector.length === 0) {
        throw new Error('Failed to compute query embedding from gemini-embedding-2.');
      }

      const itemEmbeddingRes = await ai.models.embedContent({
        model: 'gemini-embedding-2',
        contents: parsedItems.map((it) => `${it.category} — ${it.title}: ${it.text}`),
      });

      const itemEmbeddings = itemEmbeddingRes.embeddings ?? [];
      const ranked = parsedItems
        .map((item, idx) => {
          const vec = itemEmbeddings[idx]?.values ?? [];
          const score = cosineSimilarity(queryVector, vec);
          return {
            ...item,
            similarity: Math.round(score * 1000) / 1000,
          };
        })
        .sort((a, b) => b.similarity - a.similarity);

      return res.json({
        model: 'gemini-embedding-2',
        dimensions: queryVector.length,
        queryModalities: [
          ...(queryText ? ['text'] : []),
          ...(mediaFile ? [mediaFile.mimetype.startsWith('image/') ? 'image' : 'audio'] : []),
        ],
        matches: ranked,
      });
    } catch (err) {
      console.error('Semantic match error:', err);
      const { status, message } = formatApiError(err);
      return res.status(status).json({ error: message });
    }
  });

  // =========================================================================
  // 4. AUTO TAG GENERATOR (gemini-4-hydrogen structured JSON taxonomy)
  // =========================================================================
  const ALLOWED_TAG_STYLES = new Set([
    'balanced',
    'social-hashtags',
    'editorial-keywords',
    'audience-positioning',
  ]);

  app.post('/api/tags/generate', async (req, res) => {
    try {
      const briefContext =
        typeof req.body?.briefContext === 'string' ? req.body.briefContext.trim().slice(0, 5000) : '';
      const customText =
        typeof req.body?.customText === 'string' ? req.body.customText.trim().slice(0, 4000) : '';
      const rawStyle = typeof req.body?.style === 'string' ? req.body.style.trim() : 'balanced';
      const style = ALLOWED_TAG_STYLES.has(rawStyle) ? rawStyle : 'balanced';

      const sourceContent = [briefContext, customText].filter(Boolean).join('\n\n');
      if (!sourceContent) {
        return res.status(400).json({
          error: 'Provide campaign brief details or custom copy text to generate tags.',
        });
      }

      const styleInstruction =
        style === 'social-hashtags'
          ? 'Focus heavily on memorable, high-signal campaign hashtags and social discovery tags (prefixed with # where appropriate in social groups, concise camelCase or lowercase).'
          : style === 'editorial-keywords'
          ? 'Focus on evocative editorial taxonomy, tactile sensory descriptors, moodboard art-direction keywords, and literary storytelling motifs.'
          : style === 'audience-positioning'
          ? 'Focus on psychographic audience signals, cultural tension labels, strategic brand positioning keywords, and category differentiation tags.'
          : 'Provide a balanced campaign taxonomy covering story themes, audience & cultural signals, sensory/aesthetic keywords, and campaign hashtags.';

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `You are a senior creative strategist and brand taxonomist. Analyze the following creative campaign brief or copy excerpt and generate sharp, non-generic tags tailored specifically to its brand world, emotional tension, and voice.

Style Focus: ${styleInstruction}

Rules:
- Generate exactly 4 distinct tag groups with 4 to 6 tags per group.
- Keep each tag concise (1 to 3 words, max 36 characters). Avoid generic filler like "marketing", "brand", "advertising", or "creative".
- Make tags directly useful for organizing a creative portfolio brief, tagging moodboards, indexing campaign assets, and social launch distribution.
- Also provide 6 top recommended tags as a flat list.

Source Content:
${sourceContent}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              groups: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    category: {
                      type: Type.STRING,
                      description: 'Short editorial group title (e.g. Story Themes, Sensory & Mood).',
                    },
                    description: {
                      type: Type.STRING,
                      description: 'One short sentence explaining how to use this tag group.',
                    },
                    tags: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                  required: ['category', 'description', 'tags'],
                },
              },
              recommendedTopTags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '6 strongest signature tags for the campaign brief.',
              },
            },
            required: ['groups', 'recommendedTopTags'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        groups?: Array<{ category: string; description: string; tags: string[] }>;
        recommendedTopTags?: string[];
      };

      const cleanTag = (t: unknown) =>
        typeof t === 'string' ? t.trim().slice(0, 60) : '';

      const groups = (Array.isArray(parsed.groups) ? parsed.groups : [])
        .slice(0, 6)
        .map((g) => ({
          category: typeof g.category === 'string' ? g.category.trim().slice(0, 80) : 'Tags',
          description:
            typeof g.description === 'string' ? g.description.trim().slice(0, 220) : '',
          tags: Array.from(
            new Set((Array.isArray(g.tags) ? g.tags : []).map(cleanTag).filter(Boolean))
          ).slice(0, 10),
        }))
        .filter((g) => g.tags.length > 0);

      const recommendedTopTags = Array.from(
        new Set(
          (Array.isArray(parsed.recommendedTopTags) ? parsed.recommendedTopTags : [])
            .map(cleanTag)
            .filter(Boolean)
        )
      ).slice(0, 10);

      return res.json({
        style,
        groups,
        recommendedTopTags,
      });
    } catch (err) {
      console.error('Auto tag generation error:', err);
      const { status, message } = formatApiError(err);
      return res.status(status).json({ error: message });
    }
  });

  // =========================================================================
  // 5. FRONTEND SERVING (Vite middleware in dev, static dist in prod)
  // =========================================================================
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      return res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // =========================================================================
  // 5. LIVE SPEECH-TO-SPEECH TRANSLATION WEBSOCKET BRIDGE
  //    (gemini-3.5-live-translate-preview via ai.live.connect)
  // =========================================================================
  const httpServer = http.createServer(app);
  const liveWss = new WebSocketServer({ noServer: true });

  httpServer.on('upgrade', (request, socket, head) => {
    const host = request.headers.host || 'localhost:3000';
    const parsedUrl = new URL(request.url || '/', `http://${host}`);
    if (parsedUrl.pathname === '/ws/live-translate') {
      liveWss.handleUpgrade(request, socket, head, (ws) => {
        liveWss.emit('connection', ws, request);
      });
    }
  });

  liveWss.on('connection', async (clientWs: WebSocket, request) => {
    const host = request.headers.host || 'localhost:3000';
    const parsedUrl = new URL(request.url || '/', `http://${host}`);
    const requestedLang = (parsedUrl.searchParams.get('targetLanguageCode') || 'es').trim();
    const targetLanguageCode = ALLOWED_TARGET_LANGUAGES.has(requestedLang) ? requestedLang : 'es';

    let closed = false;
    const sendJson = (payload: Record<string, unknown>) => {
      if (!closed && clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    let sessionPromise: ReturnType<GoogleGenAI['live']['connect']>;
    try {
      const ai = getGeminiClient();
      // Dedicated interpreter pipeline: NO systemInstruction, NO tools, 16kHz PCM audio input only
      sessionPromise = ai.live.connect({
        model: 'gemini-3.5-live-translate-preview',
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          translationConfig: {
            targetLanguageCode,
            echoTargetLanguage: false,
          },
        },
        callbacks: {
          onopen: () => {
            sendJson({ type: 'ready', targetLanguageCode });
          },
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              sendJson({
                type: 'inputTranscript',
                text: content.inputTranscription.text,
              });
            }
            if (content?.outputTranscription?.text) {
              sendJson({
                type: 'outputTranscript',
                text: content.outputTranscription.text,
              });
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                sendJson({
                  type: 'audio',
                  audio: part.inlineData.data,
                });
              }
            }
            if (content?.interrupted) {
              sendJson({ type: 'interrupted' });
            }
            if (content?.turnComplete) {
              sendJson({ type: 'turnComplete' });
            }
          },
          onerror: (err: unknown) => {
            const msg = err instanceof Error ? err.message : 'Live translation session error.';
            sendJson({ type: 'error', message: msg });
          },
          onclose: () => {
            sendJson({ type: 'closed' });
          },
        },
      });

      // Handle initial connection rejections cleanly
      sessionPromise.catch((err) => {
        const { message } = formatApiError(err);
        sendJson({ type: 'error', message });
        if (!closed) {
          clientWs.close();
        }
      });
    } catch (err) {
      const { message } = formatApiError(err);
      sendJson({ type: 'error', message });
      clientWs.close();
      return;
    }

    clientWs.on('message', (raw) => {
      try {
        const parsed = JSON.parse(raw.toString()) as { audio?: string };
        if (typeof parsed.audio === 'string' && parsed.audio.length > 0) {
          sessionPromise
            .then((session) => {
              if (!closed) {
                session.sendRealtimeInput({
                  audio: {
                    data: parsed.audio!,
                    mimeType: 'audio/pcm;rate=16000',
                  },
                });
              }
            })
            .catch(() => {
              // Handled in connection catch above
            });
        }
      } catch {
        // Ignore malformed client frames
      }
    });

    clientWs.on('close', () => {
      closed = true;
      sessionPromise
        .then((session) => {
          session.close();
        })
        .catch(() => {
          // Ignore close errors if never opened
        });
    });
  });

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Folio & Spine server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
