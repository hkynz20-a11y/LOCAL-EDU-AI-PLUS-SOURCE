import type {
  Achievement,
  CognitiveLevel,
  DigitalMaterial,
  ExamAttemptResult,
  GradeLevel,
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
  topicsByGrade?: Record<GradeLevel, Topic[]>;
  metadata: {
    title: string;
    issuer: string;
    year: string;
    totalPdfPages: number;
    totalTopics: number;
    grade11Topics?: number;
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
  grade?: GradeLevel;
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
  classes: Array<{ id: string; code: string; name: string; school_name: string; grade?: GradeLevel }>;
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
    approvalStatus?: 'active' | 'pending';
    createdAt: string;
  }>;
  classes: Array<{
    id: string;
    code: string;
    name: string;
    school_name: string;
    grade?: GradeLevel;
    created_at: string;
  }>;
  aiLogs: Array<{
    id: string;
    feature: string;
    model: string;
    status: string;
    latency_ms: number;
    error_message?: string | null;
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
    teacherInviteCode?: string;
    envTeacherCodeConfigured?: boolean;
  };
}

export interface AuthResult {
  token: string;
  user: User;
}

export interface TeacherRegisterResult {
  pendingApproval: boolean;
  message?: string;
  token?: string;
  user?: User;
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

export const GRADE_LABELS: Record<GradeLevel, string> = {
  10: 'Lớp 10',
  11: 'Lớp 11',
  12: 'Lớp 12',
};

export const TOPIC_LABELS_SHORT: Record<number, string> = {
  101: 'Chủ đề 1 (Lớp 10): Vị trí địa lí & phát triển KT',
  102: 'Chủ đề 2 (Lớp 10): Tín ngưỡng & tôn giáo Đà Nẵng',
  103: 'Chủ đề 3 (Lớp 10): Giá trị văn hoá truyền thống',
  104: 'Chủ đề 4 (Lớp 10): Ngành nghề phổ biến ở Đà Nẵng',
  105: 'Chủ đề 5 (Lớp 10): Đa dạng sinh học Đà Nẵng',
  1: 'Chủ đề 1 (Lớp 11): Truyền thống yêu nước & cách mạng',
  2: 'Chủ đề 2 (Lớp 11): Truyền thống hiếu học đất Quảng',
  3: 'Chủ đề 3 (Lớp 11): Văn học viết đầu TK XX – 1945',
  4: 'Chủ đề 4 (Lớp 11): Nghệ thuật Tuồng đất Quảng',
  5: 'Chủ đề 5 (Lớp 11): Chính sách an sinh xã hội Đà Nẵng',
  6: 'Chủ đề 6 (Lớp 11): Định hướng phát triển KT – XH',
  121: 'Chủ đề 1 (Lớp 12): Danh nhân lịch sử Đất Quảng',
  122: 'Chủ đề 2 (Lớp 12): Văn học viết từ 1945 đến nay',
  123: 'Chủ đề 3 (Lớp 12): Văn nghệ sĩ tiêu biểu Đất Quảng',
  124: 'Chủ đề 4 (Lớp 12): Đô thị hoá ở Đà Nẵng',
  125: 'Chủ đề 5 (Lớp 12): Lao động, việc làm & hướng nghiệp',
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
