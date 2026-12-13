import { GoogleGenAI, ThinkingLevel, Type, type GenerateContentParameters } from '@google/genai';
import { SOURCE_PAGE_CHUNKS, findTopicById, getTopicGrade } from '../src/data/curriculum';
import { retrieveRelevantChunks, type RagMatch } from '../src/utils/rag';
import type { CognitiveLevel, GradeLevel, QuestionType } from '../src/types/edu';
import { db, getSetting } from './db';
import {
  extractGeminiErrorText,
  formatLessonPlanMarkdown,
  isTransientGeminiError,
  mapGeminiError,
  normalizeSlideDrafts,
  shouldTryNextModel,
} from './geminiHelpers';

export { mapGeminiError };

const FALLBACK_MODEL_CHAIN = ['gemini-3.1-flash-lite'];

const MODEL_COOLDOWN_MS = 60_000;
const RATE_LIMIT_COOLDOWN_MS = 180_000;
const modelCooldownUntil = new Map<string, number>();

function isModelInCooldown(model: string): boolean {
  const until = modelCooldownUntil.get(model);
  if (!until) return false;
  if (Date.now() >= until) {
    modelCooldownUntil.delete(model);
    return false;
  }
  return true;
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng thiết lập trong Settings > Secrets.'
    );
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

function logAiUsage(
  userId: string | undefined,
  endpoint: string,
  model: string,
  status: string,
  startedAt: number
) {
  try {
    db.prepare(
      'INSERT INTO ai_usage (id, user_id, endpoint, model, status, latency_ms, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(
      `AIU-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      userId ?? null,
      endpoint,
      model,
      status,
      Date.now() - startedAt,
      new Date().toISOString()
    );
  } catch {
    // ignore logging failure
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timeout (${ms}ms)`)), ms);
  });
  promise.catch(() => {});
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function generateWithResilience(params: {
  primaryModel: string;
  contents: GenerateContentParameters['contents'];
  config?: GenerateContentParameters['config'];
  timeoutMs?: number;
}): Promise<{ text: string; modelUsed: string }> {
  const ai = getAiClient();
  const perAttemptTimeoutMs = params.timeoutMs ?? 15_000;
  const secondaryModel =
    FALLBACK_MODEL_CHAIN.find((m) => m !== params.primaryModel) ?? 'gemini-3.1-flash-lite';

  const primaryCooled = isModelInCooldown(params.primaryModel);
  const secondaryCooled = isModelInCooldown(secondaryModel);

  const attempts: Array<{ model: string; stripThinking: boolean; delayBeforeMs: number; transientOnly?: boolean }> =
    primaryCooled && !secondaryCooled
      ? [
          { model: secondaryModel, stripThinking: true, delayBeforeMs: 0 },
          { model: params.primaryModel, stripThinking: false, delayBeforeMs: 400 },
          { model: secondaryModel, stripThinking: true, delayBeforeMs: 1400, transientOnly: true },
        ]
      : secondaryModel !== params.primaryModel
      ? [
          { model: params.primaryModel, stripThinking: false, delayBeforeMs: 0 },
          { model: secondaryModel, stripThinking: true, delayBeforeMs: 350 },
          { model: secondaryModel, stripThinking: true, delayBeforeMs: 1400, transientOnly: true },
        ]
      : [
          { model: params.primaryModel, stripThinking: false, delayBeforeMs: 0 },
          { model: params.primaryModel, stripThinking: false, delayBeforeMs: 1200, transientOnly: true },
        ];

  let lastErr: unknown;
  const trace: string[] = [];

  for (let i = 0; i < attempts.length; i++) {
    const attempt = attempts[i];
    if (attempt.transientOnly && lastErr && !isTransientGeminiError(lastErr)) {
      break;
    }
    if (attempt.delayBeforeMs > 0) {
      await sleep(attempt.delayBeforeMs);
    }

    let config = params.config;
    if (attempt.stripThinking && config && 'thinkingConfig' in config) {
      const rest = { ...config };
      delete rest.thinkingConfig;
      config = rest;
    }

    const attemptStart = Date.now();
    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model: attempt.model,
          contents: params.contents,
          config,
        }),
        perAttemptTimeoutMs,
        attempt.model
      );
      const text = response.text?.trim() ?? '';
      if (!text) {
        throw new Error('Mô hình AI không trả về nội dung.');
      }
      modelCooldownUntil.delete(attempt.model);
      return { text, modelUsed: attempt.model };
    } catch (err) {
      lastErr = err;
      const errSnippet = extractGeminiErrorText(err).slice(0, 90);
      trace.push(`${attempt.model}(${Date.now() - attemptStart}ms):${errSnippet}`);
      console.warn(`[Gemini fallback ${i + 1}/${attempts.length}] ${attempt.model} failed:`, errSnippet);
      if (!shouldTryNextModel(err)) {
        throw err;
      }
      const lowerErr = errSnippet.toLowerCase();
      const cooldownMs =
        lowerErr.includes('429') || lowerErr.includes('resource_exhausted') || lowerErr.includes('quota')
          ? RATE_LIMIT_COOLDOWN_MS
          : MODEL_COOLDOWN_MS;
      modelCooldownUntil.set(attempt.model, Date.now() + cooldownMs);
    }
  }

  console.error('[Gemini all attempts exhausted]', trace.join(' | '));
  throw lastErr;
}

export interface LocalAiCitation {
  chunkId: string;
  topicId: number;
  grade: GradeLevel;
  topicTitle: string;
  lessonTitle: string;
  docPage: number;
  pdfPage: number;
  heading: string;
  title: string;
  score: number;
}

export async function runLocalAiChat(params: {
  userId?: string;
  question: string;
  topicId?: number;
  grade?: GradeLevel | 'all';
  history?: Array<{ role: 'user' | 'assistant'; message: string }>;
}) {
  const startedAt = Date.now();
  const primaryModel = getSetting('ai_model', 'gemini-4-hydrogen');
  const effectiveGrade: GradeLevel | 'all' | undefined = params.topicId
    ? getTopicGrade(params.topicId)
    : params.grade;
  const matches: RagMatch[] = retrieveRelevantChunks(
    params.question,
    SOURCE_PAGE_CHUNKS,
    params.topicId,
    5,
    effectiveGrade
  );

  const citations: LocalAiCitation[] = matches.map((m) => {
    const grade = m.chunk.grade ?? getTopicGrade(m.chunk.topicId);
    return {
      chunkId: m.chunk.id,
      topicId: m.chunk.topicId,
      grade,
      topicTitle: m.chunk.topicTitle,
      lessonTitle: m.chunk.lessonTitle,
      docPage: m.chunk.docPage,
      pdfPage: m.chunk.pdfPage,
      heading: m.chunk.title,
      title: m.chunk.title,
      score: Math.round(m.score * 10) / 10,
    };
  });

  const contextBlock =
    matches.length > 0
      ? matches
          .map((m, i) => {
            const grade = m.chunk.grade ?? getTopicGrade(m.chunk.topicId);
            const pageLabel =
              grade === 11
                ? `Lớp 11 | Trang tài liệu ${m.chunk.docPage} (PDF trang ${m.chunk.pdfPage})`
                : `Lớp ${grade} | Trang tài liệu ${m.chunk.docPage}`;
            return `[Nguồn ${i + 1}] ${m.chunk.topicTitle} | ${m.chunk.lessonTitle} | ${pageLabel}\nTiêu đề mục: ${m.chunk.title}\nNội dung: ${m.chunk.content}`;
          })
          .join('\n\n---\n\n')
      : 'KHÔNG TÌM THẤY ĐOẠN HỌC LIỆU PHÙ HỢP TRONG KHO HỌC LIỆU GDĐP TP ĐÀ NẴNG (LỚP 10–11–12).';

  const historyText = (params.history ?? [])
    .slice(-6)
    .map((h) => `${h.role === 'user' ? 'Người dùng' : 'LOCAL AI'}: ${h.message}`)
    .join('\n');

  const systemInstruction = `Bạn là LOCAL AI — trợ lý trí tuệ nhân tạo chuyên biệt hỗ trợ giảng dạy và học tập môn Giáo dục địa phương thành phố Đà Nẵng cấp THPT (Lớp 10, Lớp 11 và Lớp 12).
QUY TẮC BẮT BUỘC:
1. Chỉ dựa trên nguồn học liệu chuẩn được cung cấp trong phần NGỮ CẢNH TÀI LIỆU (gồm 5 chủ đề Lớp 10, 6 chủ đề PDF chính thức Lớp 11, và 5 chủ đề Lớp 12). Tuyệt đối KHÔNG tự bịa dữ kiện lịch sử, nhân vật, tác phẩm, số liệu, chính sách hay số trang.
2. Phân biệt rõ 3 phần trong câu trả lời khi trả lời câu hỏi kiến thức:
   - **A. Kiến thức chính thức từ tài liệu**: Trình bày chính xác theo ngữ cảnh được truy xuất và ghi rõ khối lớp, trang tham chiếu (ví dụ Lớp 11 ghi Trang X / PDF trang Y; Lớp 10 hoặc Lớp 12 ghi Lớp 10/12 · Trang X).
   - **B. Kiến thức mở rộng tham khảo**: Chỉ bổ sung ngắn gọn nếu liên quan trực tiếp đến ngữ cảnh đã xác thực, ghi rõ là thông tin tham khảo bổ trợ.
   - **C. Liên hệ thực tiễn địa phương / Đề xuất học tập**: Gợi ý cách vận dụng cho học sinh hoặc gợi ý tổ chức dạy học cho giáo viên tại Đà Nẵng.
3. Nếu NGỮ CẢNH TÀI LIỆU ghi "KHÔNG TÌM THẤY ĐOẠN HỌC LIỆU PHÙ HỢP", bạn PHẢI thông báo rõ: "Thông tin này chưa có trong Kho học liệu Giáo dục địa phương thành phố Đà Nẵng (Lớp 10, 11, 12)" và không tự suy diễn dữ kiện.
4. Trình bày bằng tiếng Việt chuẩn mực, sư phạm, mạch lạc, phù hợp học sinh và giáo viên THPT.`;

  const prompt = `${historyText ? `LỊCH SỬ HỘI THOẠI GẦN ĐÂY:\n${historyText}\n\n` : ''}NGỮ CẢNH TÀI LIỆU TRÍCH XUẤT:\n${contextBlock}\n\nCÂU HỎI HIỆN TẠI:\n${params.question}`;

  try {
    const { text, modelUsed } = await generateWithResilience({
      primaryModel,
      contents: prompt,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });
    logAiUsage(params.userId, '/api/ai/chat', modelUsed, 'success', startedAt);
    return {
      answer: text,
      citations,
      hasOfficialSupport: matches.length > 0,
      model: modelUsed,
      latencyMs: Date.now() - startedAt,
    };
  } catch (err) {
    logAiUsage(params.userId, '/api/ai/chat', primaryModel, 'error', startedAt);
    throw err;
  }
}

export async function generateLessonPlanAi(params: {
  userId?: string;
  topicId: number;
  lessonTitle: string;
  durationMinutes: number;
  focusNotes?: string;
}) {
  const startedAt = Date.now();
  const primaryModel = getSetting('ai_model', 'gemini-4-hydrogen');
  const topic = findTopicById(params.topicId);
  const grade = topic?.grade ?? getTopicGrade(params.topicId);
  const chunks = retrieveRelevantChunks(
    `${topic?.title ?? ''} ${params.lessonTitle} ${params.focusNotes ?? ''}`,
    SOURCE_PAGE_CHUNKS,
    params.topicId,
    4,
    grade
  );
  const context = chunks
    .map(
      (c) =>
        `[Lớp ${grade} · Trang ${c.chunk.docPage}${grade === 11 ? `/PDF ${c.chunk.pdfPage}` : ''}] ${c.chunk.title}: ${c.chunk.content}`
    )
    .join('\n\n');

  try {
    const { text, modelUsed } = await generateWithResilience({
      primaryModel,
      contents: `Hãy thiết kế kế hoạch bài dạy (giáo án) theo Công văn 5512 cho môn Giáo dục địa phương TP Đà Nẵng lớp ${grade}.
Chủ đề (${topic?.code ?? params.topicId}): ${topic?.title ?? ''}
Tên bài dạy: ${params.lessonTitle}
Thời lượng: ${params.durationMinutes} phút
Ghi chú giáo viên: ${params.focusNotes || 'Không có'}
Ngữ liệu gốc:\n${context}`,
      config: {
        systemInstruction:
          `Bạn là chuyên gia sư phạm môn Giáo dục địa phương TP Đà Nẵng lớp ${grade}. Chỉ sử dụng kiến thức, số liệu, nhân vật có trong ngữ liệu cung cấp. Trả về JSON đúng schema.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            objectives: { type: Type.ARRAY, items: { type: Type.STRING } },
            keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
            activities: {
              type: Type.OBJECT,
              properties: {
                warmUp: { type: Type.STRING },
                exploration: { type: Type.STRING },
                practice: { type: Type.STRING },
                application: { type: Type.STRING },
              },
            },
            assessmentQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            sourcePages: { type: Type.STRING },
          },
        },
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });
    const data = JSON.parse(text);
    logAiUsage(params.userId, '/api/ai/lesson-plan', modelUsed, 'success', startedAt);
    return formatLessonPlanMarkdown(data, params.lessonTitle, params.durationMinutes);
  } catch (err) {
    logAiUsage(params.userId, '/api/ai/lesson-plan', primaryModel, 'error', startedAt);
    throw err;
  }
}

export async function generateSlidesAi(params: {
  userId?: string;
  topicId: number;
  title: string;
  slideCount: number;
  style: string;
}) {
  const startedAt = Date.now();
  const primaryModel = getSetting('ai_model', 'gemini-4-hydrogen');
  const topic = findTopicById(params.topicId);
  const grade = topic?.grade ?? getTopicGrade(params.topicId);
  const chunks = retrieveRelevantChunks(
    `${topic?.title ?? ''} ${params.title}`,
    SOURCE_PAGE_CHUNKS,
    params.topicId,
    5,
    grade
  );
  const context = chunks
    .map(
      (c) =>
        `[Lớp ${grade} · Trang ${c.chunk.docPage}${grade === 11 ? `/PDF ${c.chunk.pdfPage}` : ''}] ${c.chunk.title}: ${c.chunk.content}`
    )
    .join('\n\n');

  try {
    const { text, modelUsed } = await generateWithResilience({
      primaryModel,
      contents: `Tạo dàn ý bài trình chiếu gồm đúng ${params.slideCount} slide theo phong cách "${params.style}" cho môn GDĐP TP Đà Nẵng lớp ${grade}.
Chủ đề (${topic?.code ?? params.topicId}): ${topic?.title ?? ''}
Nhan đề bài giảng: ${params.title}
Dữ liệu gốc:\n${context}`,
      config: {
        systemInstruction:
          'Chỉ sử dụng thông tin chính xác từ ngữ liệu cung cấp. Mỗi slide cần có tiêu đề, 3-4 gạch đầu dòng súc tích, ghi chú thuyết trình và gợi ý hình ảnh/trang tham chiếu.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              slideNumber: { type: Type.INTEGER },
              title: { type: Type.STRING },
              bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
              speakerNotes: { type: Type.STRING },
              visualSuggestion: { type: Type.STRING },
              docPageRef: { type: Type.STRING },
            },
          },
        },
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });
    const slides = normalizeSlideDrafts(JSON.parse(text));
    logAiUsage(params.userId, '/api/ai/slides', modelUsed, 'success', startedAt);
    return slides;
  } catch (err) {
    logAiUsage(params.userId, '/api/ai/slides', primaryModel, 'error', startedAt);
    throw err;
  }
}

export async function generateQuestionsAi(params: {
  userId?: string;
  topicId: number;
  type: QuestionType;
  level: CognitiveLevel;
  count: number;
}) {
  const startedAt = Date.now();
  const primaryModel = getSetting('ai_model', 'gemini-4-hydrogen');
  const topic = findTopicById(params.topicId);
  const grade = topic?.grade ?? getTopicGrade(params.topicId);
  const chunks = SOURCE_PAGE_CHUNKS.filter((c) => c.topicId === params.topicId).slice(0, 6);
  const context = chunks
    .map(
      (c) =>
        `[Lớp ${grade} · Trang ${c.docPage}${grade === 11 ? `/PDF ${c.pdfPage}` : ''}] ${c.title}: ${c.content}`
    )
    .join('\n\n');

  try {
    const { text, modelUsed } = await generateWithResilience({
      primaryModel,
      contents: `Tạo ${params.count} câu hỏi GDĐP TP Đà Nẵng lớp ${grade} cho Chủ đề (${topic?.code ?? params.topicId}): ${topic?.title ?? ''}.
Dạng câu hỏi: ${params.type}.
Mức độ nhận thức: ${params.level}.
Ngữ liệu gốc:\n${context}`,
      config: {
        systemInstruction:
          'Tạo câu hỏi bám sát 100% tài liệu cung cấp. Nếu là multiple_choice phải có đúng 4 phương án trong options và correctAnswer khớp chính xác một phương án. Nếu là true_false, options là ["Đúng", "Sai"]. Ghi rõ docPage (số trang tài liệu) và explanation.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              prompt: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctAnswer: { type: Type.STRING },
              explanation: { type: Type.STRING },
              docPage: { type: Type.INTEGER },
            },
          },
        },
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });
    const items = JSON.parse(text);
    logAiUsage(params.userId, '/api/ai/generate-questions', modelUsed, 'success', startedAt);
    return items;
  } catch (err) {
    logAiUsage(params.userId, '/api/ai/generate-questions', primaryModel, 'error', startedAt);
    throw err;
  }
}

export async function gradeEssayDraftAi(params: {
  userId?: string;
  prompt: string;
  referenceAnswer: string;
  studentAnswer: string;
  docPage: number;
}) {
  const startedAt = Date.now();
  const primaryModel = getSetting('ai_model', 'gemini-4-hydrogen');
  try {
    const { text, modelUsed } = await generateWithResilience({
      primaryModel,
      contents: `Câu hỏi (Trang tài liệu ${params.docPage}): ${params.prompt}
Đáp án tham khảo từ tài liệu: ${params.referenceAnswer}
Bài làm của học sinh: ${params.studentAnswer}

Hãy nhận xét ngắn gọn theo 3 tiêu chí: (1) Độ chính xác kiến thức địa phương, (2) Lập luận & liên hệ thực tiễn, (3) Điểm gợi ý tham khảo trên thang 10. Lưu ý ghi rõ đây là nhận xét gợi ý của AI, giáo viên giữ quyền đánh giá cuối cùng.`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });
    logAiUsage(params.userId, '/api/ai/grade-essay', modelUsed, 'success', startedAt);
    return text;
  } catch (err) {
    logAiUsage(params.userId, '/api/ai/grade-essay', primaryModel, 'error', startedAt);
    throw err;
  }
}
