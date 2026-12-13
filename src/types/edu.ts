export type UserRole = 'student' | 'teacher' | 'admin';
export type GradeLevel = 10 | 11 | 12;

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  classId?: string;
  className?: string;
  isDemo?: boolean;
  createdAt: string;
}

export interface LessonSection {
  id: string;
  heading: string;
  content: string[];
  docPage: number;
  pdfPage: number;
  figures?: string[];
  events?: string[];
  concepts?: string[];
  quote?: string;
}

export interface FlashcardItem {
  id: string;
  front: string;
  back: string;
  docPage: number;
}

export interface MindmapNode {
  id: string;
  label: string;
  children?: MindmapNode[];
}

export interface Lesson {
  id: string;
  topicId: number;
  grade?: GradeLevel;
  code: string;
  title: string;
  docPageRange: string;
  pdfPageRange: string;
  objectives: string[];
  summary: string;
  keywords: string[];
  keyTakeaways: string[];
  sections: LessonSection[];
  reinforcementQuestions: string[];
  flashcards: FlashcardItem[];
  mindmap: MindmapNode;
  videoTitle?: string;
  videoDescription?: string;
}

export interface Topic {
  id: number;
  grade?: GradeLevel;
  code: string;
  title: string;
  shortTitle: string;
  description: string;
  docPageRange: string;
  pdfPageRange: string;
  imageUrl?: string;
  accentTheme: string;
  objectives: string[];
  lessons: Lesson[];
}

export interface SourcePageChunk {
  id: string;
  topicId: number;
  grade?: GradeLevel;
  topicTitle: string;
  lessonId: string;
  lessonTitle: string;
  docPage: number;
  pdfPage: number;
  title: string;
  content: string;
  keywords: string[];
}

export type QuestionType =
  | 'multiple_choice'
  | 'true_false'
  | 'fill_blank'
  | 'short_answer'
  | 'essay'
  | 'practical';

export type CognitiveLevel =
  | 'nhan_biet'
  | 'thong_hieu'
  | 'van_dung'
  | 'van_dung_cao';

export interface Question {
  id: string;
  topicId: number;
  grade?: GradeLevel;
  lessonId?: string;
  type: QuestionType;
  level: CognitiveLevel;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  docPage: number;
  pdfPage: number;
  status: 'approved' | 'pending';
  isAiGenerated?: boolean;
  createdBy?: string;
}

export interface ExamConfig {
  mode: 'topic' | 'random' | 'comprehensive' | 'timed' | 'assigned';
  grade?: GradeLevel | 'all';
  topicId?: number;
  level?: CognitiveLevel | 'all';
  questionCount: number;
  durationMinutes: number;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  title?: string;
}

export interface ExamAttemptResult {
  id: string;
  userId?: string;
  title: string;
  mode: string;
  topicId?: number;
  totalQuestions: number;
  autoGradedCount: number;
  correctCount: number;
  score: number;
  durationSeconds: number;
  submittedAt: string;
  details: Array<{
    questionId: string;
    prompt: string;
    type: QuestionType;
    userAnswer: string;
    correctAnswer: string;
    isCorrect: boolean | null;
    explanation: string;
    docPage: number;
    topicId: number;
  }>;
}

export interface Landmark {
  id: string;
  name: string;
  category: 'di_tich' | 'danh_thang' | 'van_hoa' | 'hien_dai';
  location: string;
  lat: number;
  lng: number;
  imageUrl?: string;
  imageCaption?: string;
  googleMapsUrl?: string;
  intro: string;
  historicalValue: string;
  culturalValue: string;
  curriculumConnection: string;
  relatedTopicIds: number[];
  grades?: GradeLevel[];
  referenceSource: string;
  isHeritageDiscoveryNote?: string;
}

export interface DigitalMaterial {
  id: string;
  title: string;
  type: 'image' | 'video' | 'pdf' | 'map' | 'diagram' | 'historical' | 'literary' | 'art' | 'policy';
  topicId: number;
  grade?: GradeLevel;
  description: string;
  source: string;
  provider: string;
  period: string;
  usageRights: string;
  docPage?: number;
  pdfPage?: number;
  url?: string;
  previewImage?: string;
  imageCaption?: string;
}

export interface StudentNote {
  id: string;
  lessonId: string;
  topicId: number;
  content: string;
  updatedAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  progressText: string;
}
