import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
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

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/summarize-note', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown> | undefined;
      const rawText = typeof body?.documentText === 'string' ? body.documentText.trim() : '';
      const subjectHint = typeof body?.subject === 'string' ? body.subject.trim().slice(0, 80) : '';
      const categoryHint = typeof body?.category === 'string' ? body.category.trim().slice(0, 20) : '';

      if (rawText.length < 15) {
        res.status(400).json({
          error: '요약할 문서 내용이 너무 짧습니다. 최소 15자 이상 입력해 주세요.',
        });
        return;
      }

      if (rawText.length > 50000) {
        res.status(400).json({
          error: '문서 길이가 50,000자를 초과했습니다. 내용을 나누어 입력해 주세요.',
        });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'GEMINI_API_KEY가 설정되지 않았습니다. Settings > Secrets 패널에서 API 키를 설정해 주세요.',
        });
        return;
      }

      const contextHints = [
        subjectHint ? `과목명 참고: ${subjectHint}` : '',
        categoryHint ? `과목 구분 참고: ${categoryHint}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `${contextHints ? `${contextHints}\n\n` : ''}다음은 대학생이 수업 중 정리한 강의 문서입니다. 학습 복습에 최적화되도록 핵심 내용을 요약하고 정리해 주세요.\n\n[학생 문서 원문]\n${rawText}`,
        config: {
          systemInstruction:
            '당신은 대학생을 돕는 학술 노트 정리 어시스턴트입니다. 주어진 강의 문서를 정확히 분석하여 한국어로 깔끔하게 요약하세요. 원문에 없는 사실을 지어내지 마세요. summaryLines(정확히 3문장)와 structuredNote 내의 핵심 용어나 암기해야 할 중요 개념은 반드시 [[핵심단어]] 형식으로 감싸서 학습자가 암기 모드에서 가리고 복습할 수 있게 작성하세요.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestedTitle: {
                type: Type.STRING,
                description: '강의 노트의 내용을 잘 나타내는 간결한 제목',
              },
              suggestedSubject: {
                type: Type.STRING,
                description: '문서 내용에 어울리는 과목명 (과목명 참고가 있으면 우선 반영)',
              },
              summaryLines: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '핵심 내용을 압축한 정확히 3개의 요약 문장 (중요 키워드는 [[단어]]로 감싸기)',
              },
              keyConcepts: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    term: { type: Type.STRING, description: '핵심 용어 또는 개념명' },
                    description: { type: Type.STRING, description: '해당 개념에 대한 1~2문장의 명료한 설명' },
                  },
                  required: ['term', 'description'],
                },
                description: '반드시 숙지해야 할 핵심 개념 3~6개',
              },
              structuredNote: {
                type: Type.STRING,
                description: '번호 매기기(1., 2.)와 불릿(-)을 사용해 구조화한 복습용 상세 노트 본문 (중요 키워드는 [[단어]]로 감싸기)',
              },
            },
            required: ['suggestedTitle', 'suggestedSubject', 'summaryLines', 'keyConcepts', 'structuredNote'],
          },
        },
      });

      const rawJson = (response.text ?? '').trim();
      if (!rawJson) {
        res.status(502).json({ error: 'AI 응답이 비어 있습니다. 다시 시도해 주세요.' });
        return;
      }

      const parsed = JSON.parse(rawJson) as {
        suggestedTitle?: unknown;
        suggestedSubject?: unknown;
        summaryLines?: unknown;
        keyConcepts?: unknown;
        structuredNote?: unknown;
      };

      const rawSummary = Array.isArray(parsed.summaryLines)
        ? parsed.summaryLines.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        : [];

      const summaryLines: [string, string, string] = [
        rawSummary[0] ?? '핵심 내용을 요약했습니다.',
        rawSummary[1] ?? '',
        rawSummary[2] ?? '',
      ];

      const keyConcepts = Array.isArray(parsed.keyConcepts)
        ? parsed.keyConcepts
            .filter(
              (c): c is { term: string; description: string } =>
                Boolean(c) &&
                typeof (c as { term?: unknown }).term === 'string' &&
                typeof (c as { description?: unknown }).description === 'string'
            )
            .slice(0, 8)
        : [];

      res.json({
        suggestedTitle:
          typeof parsed.suggestedTitle === 'string' && parsed.suggestedTitle.trim()
            ? parsed.suggestedTitle.trim()
            : 'AI 요약 강의 노트',
        suggestedSubject:
          subjectHint ||
          (typeof parsed.suggestedSubject === 'string' && parsed.suggestedSubject.trim()
            ? parsed.suggestedSubject.trim()
            : '전공 노트'),
        summaryLines,
        keyConcepts,
        structuredNote:
          typeof parsed.structuredNote === 'string' && parsed.structuredNote.trim()
            ? parsed.structuredNote.trim()
            : rawText,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (message.includes('403') || message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
        res.status(403).json({
          error: 'API 키가 유효하지 않거나 권한이 없습니다. Settings > Secrets 패널에서 GEMINI_API_KEY를 확인해 주세요.',
        });
        return;
      }
      if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: '요청 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.',
        });
        return;
      }
      console.error('Gemini summarize error:', err);
      res.status(500).json({
        error: '문서 요약 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
      });
    }
  });

  const ALLOWED_AUDIO_MIME_MAP: Record<string, string> = {
    'audio/mp3': 'audio/mp3',
    'audio/mpeg': 'audio/mp3',
    'audio/wav': 'audio/wav',
    'audio/wave': 'audio/wav',
    'audio/x-wav': 'audio/wav',
    'audio/webm': 'audio/webm',
    'audio/ogg': 'audio/ogg',
    'audio/mp4': 'audio/mp4',
    'audio/m4a': 'audio/mp4',
    'audio/x-m4a': 'audio/mp4',
    'audio/aac': 'audio/aac',
    'audio/flac': 'audio/flac',
    'audio/x-flac': 'audio/flac',
  };
  const MAX_AUDIO_BYTES = 15 * 1024 * 1024;

  app.post('/api/transcribe-audio', express.json({ limit: '25mb' }), async (req, res) => {
    try {
      const body = req.body as Record<string, unknown> | undefined;
      const rawBase64 = typeof body?.audioBase64 === 'string' ? body.audioBase64.trim() : '';
      const rawMime = typeof body?.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';

      const normalizedMime = ALLOWED_AUDIO_MIME_MAP[rawMime];
      if (!normalizedMime) {
        res.status(400).json({
          error: '지원하지 않는 오디오 형식입니다. (mp3, m4a, wav, webm, ogg, aac, flac 지원)',
        });
        return;
      }

      if (!rawBase64 || !/^[A-Za-z0-9+/=]+$/.test(rawBase64)) {
        res.status(400).json({
          error: '유효한 오디오 파일 데이터가 아닙니다.',
        });
        return;
      }

      const decodedSize = Buffer.byteLength(rawBase64, 'base64');
      if (decodedSize === 0 || decodedSize > MAX_AUDIO_BYTES) {
        res.status(400).json({
          error: '오디오 파일은 15MB 이하만 업로드할 수 있습니다.',
        });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'GEMINI_API_KEY가 설정되지 않았습니다. Settings > Secrets 패널에서 API 키를 설정해 주세요.',
        });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: normalizedMime,
                data: rawBase64,
              },
            },
            {
              text: '이 대학 강의 녹음 파일의 음성을 듣고 말한 내용을 빠짐없이 정확하게 전사(받아쓰기)해 주세요. 한국어와 강의 중 등장하는 영문 전공 용어를 자연스럽게 문단으로 구분해 출력하고, 들리지 않는 내용을 지어내지 마세요.',
            },
          ],
        },
      });

      const transcript = (response.text ?? '').trim();
      if (!transcript) {
        res.status(422).json({
          error: '녹음 파일에서 음성을 인식하지 못했습니다. 음성 품질이나 녹음 구간을 확인해 주세요.',
        });
        return;
      }

      res.json({ transcript });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (message.includes('403') || message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
        res.status(403).json({
          error: 'API 키가 유효하지 않거나 권한이 없습니다. Settings > Secrets 패널에서 GEMINI_API_KEY를 확인해 주세요.',
        });
        return;
      }
      if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: '요청 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.',
        });
        return;
      }
      console.error('Gemini transcribe error:', err);
      res.status(500).json({
        error: '강의 녹음 음성 인식 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
      });
    }
  });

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
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Schola server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
