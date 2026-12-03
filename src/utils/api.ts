import type {
  Achievement,
  CognitiveLevel,
  DigitalMaterial,
  ExamAttemptResult,
  Landmark,
  Question,
  QuestionType,
  StudentNote,
  Topic,
  User,
  UserRole,
} from '../types/edu';

// In-memory auth token only (never persisted to localStorage/sessionStorage per security policy)
let memoryAuthToken: string | null = null;

export function setAuthToken(token: string | null): void {
  memoryAuthToken = token;
}

export function getAuthToken(): string | null {
  return memoryAuthToken;
}

export async function apiRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body && typeof options.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }
  if (memoryAuthToken) {
    headers.set('Authorization', `Bearer ${memoryAuthToken}`);
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const text = await res.text();
  let data: Record<string, unknown> = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { error: text || `Lỗi máy chủ (${res.status})` };
  }

  if (!res.ok) {
    const errMsg =
      typeof data.error === 'string'
        ? data.error
        : `Yêu cầu thất bại (mã ${res.status})`;
    throw new Error(errMsg);
  }

  return data as T;
}

export interface CurriculumResponse {
  topics: Topic[];
  metadata: {
    title: string;
    issuer: string;
    year: string;
    totalPdfPages: number;
    totalTopics: number;
  };
  pdfUrl: string;
}

export interface DiscoveryResponse {
  landmarks: Landmark[];
  materials: DigitalMaterial[];
}

export interface StudentDashboardResponse {
  completedLessonIds: string[];
  totalStudySeconds: number;
  notes: StudentNote[];
  attempts: ExamAttemptResult[];
  gameScores: Array<{
    id: string;
    gameId: string;
    gameName: string;
    score: number;
    maxScore: number;
    playedAt: string;
  }>;
  assignedExams: Array<{
    id: string;
    title: string;
    topicId: number | null;
    durationMinutes: number;
    questionIdsJson: string;
    createdAt: string;
  }>;
  achievements: Achievement[];
  lessonsByTopic: Record<number, string[]>;
}

export interface AiCitation {
  topicId: number;
  topicTitle: string;
  lessonTitle: string;
  docPage: number;
  pdfPage: number;
  heading: string;
}

export interface AiChatResponse {
  answer: string;
  citations: AiCitation[];
  hasOfficialSupport: boolean;
  model: string;
  latencyMs: number;
}

export interface ClassroomSession {
  id: string;
  code: string;
  title: string;
  prompt: string;
  mode: string;
  options: string[];
  isActive: number;
  createdAt: string;
  responses: Array<{
    id: string;
    studentName: string;
    responseText: string;
    createdAt: string;
  }>;
}

export interface TeacherOverviewResponse {
  classes: Array<{ id: string; code: string; name: string; school_name: string }>;
  students: Array<{
    id: string;
    email: string;
    fullName: string;
    classId: string | null;
    className: string | null;
    isDemo: number;
    completedLessons: number;
    totalLessons: number;
    completionPct: number;
    avgScore: number | null;
    examCount: number;
  }>;
  commonMistakes: Array<{
    questionId: string;
    prompt: string;
    topicId: number;
    count: number;
  }>;
  activities: Array<{
    id: string;
    activityType: string;
    topicId: number;
    title: string;
    contentJson: string;
    classId: string | null;
    createdAt: string;
    updatedAt: string;
  }>;
  exams: Array<{
    id: string;
    title: string;
    topicId: number | null;
    classId: string | null;
    durationMinutes: number;
    questionIdsJson: string;
    createdAt: string;
  }>;
  pendingQuestions: Question[];
}

export interface AdminOverviewResponse {
  users: Array<{
    id: string;
    email: string;
    fullName: string;
    role: UserRole;
    classId: string | null;
    className: string | null;
    isDemo: number;
    createdAt: string;
  }>;
  classes: Array<{
    id: string;
    code: string;
    name: string;
    school_name: string;
    created_at: string;
  }>;
  aiLogs: Array<{
    id: string;
    feature: string;
    model: string;
    status: string;
    latency_ms: number;
    error_message: string | null;
    created_at: string;
  }>;
  aiStats: {
    totalCalls: number;
    successCalls: number | null;
    avgLatencyMs: number | null;
  };
  geminiConfigured: boolean;
  questions: Question[];
  settings: {
    aiModel: string;
    aiRateLimitPerMin: string;
    footerContact: string;
    dataPolicy: string;
  };
}

export interface AuthResult {
  token: string;
  user: User;
}

export type AppView =
  | 'home'
  | 'student'
  | 'games'
  | 'assessment'
  | 'ai'
  | 'discovery'
  | 'teacher'
  | 'admin';

export const TOPIC_LABELS_SHORT: Record<number, string> = {
  1: 'Chủ đề 1: Truyền thống yêu nước & cách mạng',
  2: 'Chủ đề 2: Truyền thống hiếu học đất Quảng',
  3: 'Chủ đề 3: Văn học viết đầu TK XX – 1945',
  4: 'Chủ đề 4: Nghệ thuật Tuồng đất Quảng',
  5: 'Chủ đề 5: Chính sách an sinh xã hội Đà Nẵng',
  6: 'Chủ đề 6: Định hướng phát triển KT – XH',
};

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  multiple_choice: 'Trắc nghiệm 4 lựa chọn',
  true_false: 'Đúng / Sai',
  fill_blank: 'Điền khuyết',
  short_answer: 'Trả lời ngắn',
  essay: 'Tự luận ngắn',
  practical: 'Tình huống thực tiễn',
};

export const COGNITIVE_LEVEL_LABELS: Record<CognitiveLevel, string> = {
  nhan_biet: 'Nhận biết',
  thong_hieu: 'Thông hiểu',
  van_dung: 'Vận dụng',
  van_dung_cao: 'Vận dụng cao',
};
