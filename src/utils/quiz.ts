import type {
  Achievement,
  ExamAttemptResult,
  ExamConfig,
  GradeLevel,
  Question,
} from '../types/edu';
import { normalizeVietnamese } from './rag';

function inferQuestionGrade(q: Question): GradeLevel {
  if (q.grade) return q.grade;
  if (q.topicId >= 100 && q.topicId < 120) return 10;
  if (q.topicId >= 120) return 12;
  return 11;
}

export function shuffleArray<T>(items: T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildExamQuestions(
  bank: Question[],
  config: ExamConfig,
  rng: () => number = Math.random
): Question[] {
  let pool = bank.filter((q) => q.status === 'approved');

  if (config.grade && config.grade !== 'all') {
    pool = pool.filter((q) => inferQuestionGrade(q) === config.grade);
  }
  if (config.topicId && config.topicId > 0) {
    pool = pool.filter((q) => q.topicId === config.topicId);
  }
  if (config.level && config.level !== 'all') {
    pool = pool.filter((q) => q.level === config.level);
  }

  if (config.shuffleQuestions) {
    pool = shuffleArray(pool, rng);
  }

  const selected = pool.slice(0, Math.min(config.questionCount, pool.length));

  return selected.map((q) => {
    if (
      config.shuffleOptions &&
      q.type === 'multiple_choice' &&
      Array.isArray(q.options) &&
      q.options.length > 1
    ) {
      return {
        ...q,
        options: shuffleArray(q.options, rng),
      };
    }
    return q;
  });
}

export function isObjectiveAnswerCorrect(
  question: Question,
  userAnswer: string
): boolean | null {
  const trimmed = (userAnswer ?? '').trim();
  if (!trimmed) {
    if (question.type === 'essay' || question.type === 'practical') {
      return null;
    }
    return false;
  }

  if (question.type === 'essay' || question.type === 'practical') {
    return null; // Essay/practical answers require teacher/AI rubric review
  }

  const normUser = normalizeVietnamese(trimmed);
  const normExpected = normalizeVietnamese(question.correctAnswer);

  if (question.type === 'multiple_choice' || question.type === 'true_false') {
    return normUser === normExpected;
  }

  if (question.type === 'fill_blank' || question.type === 'short_answer') {
    const alternatives = question.correctAnswer
      .split('|')
      .map((alt) => normalizeVietnamese(alt.trim()))
      .filter(Boolean);
    return alternatives.some(
      (alt) => normUser === alt || (alt.length >= 4 && normUser.includes(alt))
    );
  }

  return false;
}

export function gradeExamSubmission(
  questions: Question[],
  answersByQuestionId: Record<string, string>,
  meta: {
    id: string;
    userId?: string;
    title: string;
    mode: string;
    topicId?: number;
    durationSeconds: number;
  }
): ExamAttemptResult {
  let autoGradedCount = 0;
  let correctCount = 0;

  const details = questions.map((q) => {
    const userAnswer = answersByQuestionId[q.id] ?? '';
    const verdict = isObjectiveAnswerCorrect(q, userAnswer);
    if (verdict !== null) {
      autoGradedCount += 1;
      if (verdict) correctCount += 1;
    }
    return {
      questionId: q.id,
      prompt: q.prompt,
      type: q.type,
      userAnswer,
      correctAnswer: q.correctAnswer.split('|')[0].trim(),
      isCorrect: verdict,
      explanation: q.explanation,
      docPage: q.docPage,
      topicId: q.topicId,
    };
  });

  const score =
    autoGradedCount > 0
      ? Math.round((correctCount / autoGradedCount) * 100) / 10
      : 0;

  return {
    id: meta.id,
    userId: meta.userId,
    title: meta.title,
    mode: meta.mode,
    topicId: meta.topicId,
    totalQuestions: questions.length,
    autoGradedCount,
    correctCount,
    score,
    durationSeconds: meta.durationSeconds,
    submittedAt: new Date().toISOString(),
    details,
  };
}

export function computeTopicMasteryStats(
  attempts: ExamAttemptResult[],
  completedLessonIds: string[],
  lessonsByTopic: Record<number, string[]>
) {
  const topicIds = Object.keys(lessonsByTopic)
    .map(Number)
    .filter((id) => !Number.isNaN(id))
    .sort((a, b) => a - b);
  const targetTopicIds = topicIds.length > 0 ? topicIds : [1, 2, 3, 4, 5, 6];

  const topicStats = targetTopicIds.map((topicId) => {
    const topicLessons = lessonsByTopic[topicId] ?? [];
    const doneCount = topicLessons.filter((id) =>
      completedLessonIds.includes(id)
    ).length;
    const completionPct =
      topicLessons.length > 0
        ? Math.round((doneCount / topicLessons.length) * 100)
        : 0;

    let answered = 0;
    let correct = 0;
    const weakTopics: string[] = [];

    for (const attempt of attempts) {
      for (const d of attempt.details) {
        if (d.topicId === topicId && d.isCorrect !== null) {
          answered += 1;
          if (d.isCorrect) {
            correct += 1;
          } else {
            weakTopics.push(d.prompt);
          }
        }
      }
    }

    const avgAccuracy =
      answered > 0 ? Math.round((correct / answered) * 100) : null;

    return {
      topicId,
      completedLessons: doneCount,
      totalLessons: topicLessons.length,
      completionPct,
      answeredQuestions: answered,
      correctQuestions: correct,
      avgAccuracy,
      weakPrompts: Array.from(new Set(weakTopics)).slice(0, 3),
    };
  });

  return topicStats;
}

export function evaluateAchievements(params: {
  completedLessonsCount: number;
  totalLessonsCount: number;
  examAttempts: ExamAttemptResult[];
  notesCount: number;
  gamesPlayedCount: number;
}): Achievement[] {
  const highScore = params.examAttempts.some((a) => a.score >= 8.0);
  return [
    {
      id: 'ach-first-lesson',
      title: 'Khởi hành Đất Quảng',
      description: 'Hoàn thành bài học đầu tiên trong chương trình THPT Đà Nẵng.',
      unlocked: params.completedLessonsCount >= 1,
      progressText: `${Math.min(params.completedLessonsCount, 1)}/1 bài`,
    },
    {
      id: 'ach-all-lessons',
      title: 'Thông tuệ Đất Quảng',
      description: 'Hoàn thành toàn bộ bài học trong chương trình GDĐP TP Đà Nẵng.',
      unlocked:
        params.totalLessonsCount > 0 &&
        params.completedLessonsCount >= params.totalLessonsCount,
      progressText: `${params.completedLessonsCount}/${params.totalLessonsCount} bài`,
    },
    {
      id: 'ach-high-score',
      title: 'Bảng vàng Hiếu học',
      description: 'Đạt từ 8.0/10 điểm trở lên trong một bài kiểm tra.',
      unlocked: highScore,
      progressText: highScore ? 'Đã đạt ≥ 8.0' : 'Chưa đạt 8.0',
    },
    {
      id: 'ach-notes',
      title: 'Người chép sử trẻ',
      description: 'Lưu ít nhất 3 ghi chú cá nhân khi đọc học liệu.',
      unlocked: params.notesCount >= 3,
      progressText: `${Math.min(params.notesCount, 3)}/3 ghi chú`,
    },
    {
      id: 'ach-games',
      title: 'Chinh phục Trò chơi Tri thức',
      description: 'Tham gia và hoàn thành ít nhất 2 trò chơi học tập.',
      unlocked: params.gamesPlayedCount >= 2,
      progressText: `${Math.min(params.gamesPlayedCount, 2)}/2 lượt`,
    },
  ];
}
