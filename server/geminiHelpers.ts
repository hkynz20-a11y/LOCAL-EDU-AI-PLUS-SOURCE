export interface LessonPlanStructured {
  title?: string;
  objectives?: string[];
  keyPoints?: string[];
  activities?: {
    warmUp?: string;
    exploration?: string;
    practice?: string;
    application?: string;
  };
  assessmentQuestions?: string[];
  sourcePages?: string;
}

export interface RawSlideItem {
  slideNumber?: number;
  title?: string;
  bullets?: string[];
  speakerNotes?: string;
  suggestedVisual?: string;
  visualSuggestion?: string;
  docPageRef?: string;
}

export interface NormalizedSlideDraft {
  slideNumber: number;
  title: string;
  bullets: string[];
  visualSuggestion: string;
  speakerNotes: string;
  docPageRef?: string;
}

export function extractGeminiErrorText(err: unknown): string {
  if (err instanceof Error) {
    return err.message || String(err);
  }
  if (typeof err === 'string') return err;
  try {
    return JSON.stringify(err);
  } catch {
    return String(err);
  }
}

export function isTransientGeminiError(err: unknown): boolean {
  const msg = extractGeminiErrorText(err).toLowerCase();
  return (
    msg.includes('503') ||
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('overloaded') ||
    msg.includes('502') ||
    msg.includes('504') ||
    msg.includes('timeout') ||
    msg.includes('timed out') ||
    msg.includes('etimedout') ||
    msg.includes('econnreset') ||
    msg.includes('fetch failed')
  );
}

export function shouldTryNextModel(err: unknown): boolean {
  if (isTransientGeminiError(err)) return true;
  const msg = extractGeminiErrorText(err).toLowerCase();
  if (
    msg.includes('gemini_api_key') ||
    msg.includes('api_key_invalid') ||
    msg.includes('permission_denied') ||
    msg.includes('403') ||
    msg.includes('401')
  ) {
    return false;
  }
  return (
    msg.includes('404') ||
    msg.includes('not_found') ||
    msg.includes('429') ||
    msg.includes('resource_exhausted') ||
    msg.includes('quota')
  );
}

export function mapGeminiError(err: unknown): { status: number; message: string } {
  const msg = extractGeminiErrorText(err);
  const lower = msg.toLowerCase();

  if (msg.includes('GEMINI_API_KEY')) {
    return { status: 503, message: msg };
  }

  if (
    lower.includes('503') ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('timeout') ||
    lower.includes('timed out')
  ) {
    return {
      status: 503,
      message:
        'Dịch vụ Gemini AI đang có lưu lượng truy cập cao tạm thời (503). Hệ thống đã tự động thử lại và chuyển mô hình dự phòng nhưng máy chủ AI vẫn đang bận, vui lòng thử lại sau ít giây.',
    };
  }

  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      message:
        'Hạn mức gọi Gemini API tạm thời đã đạt giới hạn (429). Vui lòng đợi ít giây rồi nhấn Thử lại, hoặc sử dụng khoá API có bật thanh toán trong Settings > Secrets để tăng hạn mức.',
    };
  }

  if (
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied') ||
    lower.includes('403') ||
    lower.includes('401')
  ) {
    return {
      status: 502,
      message:
        'Khoá Gemini API không hợp lệ hoặc bị từ chối quyền truy cập. Vui lòng kiểm tra Settings > Secrets.',
    };
  }

  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 502,
      message:
        'Mô hình Gemini được cấu hình không còn khả dụng (404). Quản trị viên có thể đổi sang gemini-4-hydrogen hoặc gemini-3.1-flash-lite.',
    };
  }

  return {
    status: 500,
    message:
      'Không thể kết nối dịch vụ Gemini AI do sự cố tạm thời. Vui lòng thử lại sau ít giây.',
  };
}

export function formatLessonPlanMarkdown(
  raw: unknown,
  fallbackTitle: string,
  durationMinutes: number
): string {
  if (typeof raw === 'string') return raw;
  const plan = (raw ?? {}) as LessonPlanStructured;
  const lines: string[] = [];

  lines.push(`# ${plan.title?.trim() || fallbackTitle}`);
  lines.push(`**Thời lượng dự kiến:** ${durationMinutes} phút`);
  if (plan.sourcePages) {
    lines.push(`**Tham chiếu tài liệu gốc:** ${plan.sourcePages}`);
  }
  lines.push('');

  if (Array.isArray(plan.objectives) && plan.objectives.length > 0) {
    lines.push('## I. Mục tiêu bài học');
    plan.objectives.forEach((o) => lines.push(`- ${o}`));
    lines.push('');
  }

  if (Array.isArray(plan.keyPoints) && plan.keyPoints.length > 0) {
    lines.push('## II. Kiến thức trọng tâm (theo Tài liệu lớp 11)');
    plan.keyPoints.forEach((k) => lines.push(`- ${k}`));
    lines.push('');
  }

  const acts = plan.activities;
  if (acts && (acts.warmUp || acts.exploration || acts.practice || acts.application)) {
    lines.push('## III. Tiến trình tổ chức dạy học (Công văn 5512)');
    if (acts.warmUp) {
      lines.push('### 1. Hoạt động Khởi động');
      lines.push(acts.warmUp);
      lines.push('');
    }
    if (acts.exploration) {
      lines.push('### 2. Hoạt động Hình thành kiến thức');
      lines.push(acts.exploration);
      lines.push('');
    }
    if (acts.practice) {
      lines.push('### 3. Hoạt động Luyện tập');
      lines.push(acts.practice);
      lines.push('');
    }
    if (acts.application) {
      lines.push('### 4. Hoạt động Vận dụng');
      lines.push(acts.application);
      lines.push('');
    }
  }

  if (Array.isArray(plan.assessmentQuestions) && plan.assessmentQuestions.length > 0) {
    lines.push('## IV. Câu hỏi kiểm tra – đánh giá nhanh');
    plan.assessmentQuestions.forEach((q, idx) => lines.push(`${idx + 1}. ${q}`));
  }

  return lines.join('\n').trim();
}

export function normalizeSlideDrafts(raw: unknown): NormalizedSlideDraft[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item, idx) => {
    const s = (item ?? {}) as RawSlideItem;
    const visualBase = s.visualSuggestion || s.suggestedVisual || '';
    const visual =
      s.docPageRef && visualBase && !visualBase.includes(s.docPageRef)
        ? `${visualBase} (Nguồn: ${s.docPageRef})`
        : visualBase || (s.docPageRef ? `Minh hoạ theo ${s.docPageRef}` : 'Sơ đồ/tư liệu minh hoạ địa phương Đà Nẵng');
    return {
      slideNumber: Number(s.slideNumber ?? idx + 1),
      title: String(s.title ?? `Slide ${idx + 1}`),
      bullets: Array.isArray(s.bullets) ? s.bullets.map(String) : [],
      visualSuggestion: visual,
      speakerNotes: String(s.speakerNotes ?? ''),
      docPageRef: s.docPageRef ? String(s.docPageRef) : undefined,
    };
  });
}
