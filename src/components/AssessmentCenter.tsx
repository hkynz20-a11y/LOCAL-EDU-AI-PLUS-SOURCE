import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  Flag,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { getTopicGrade } from '../data/curriculum';
import type {
  CognitiveLevel,
  ExamAttemptResult,
  GradeLevel,
  Question,
  QuestionType,
  Topic,
  User,
} from '../types/edu';
import {
  apiRequest,
  COGNITIVE_LEVEL_LABELS,
  GRADE_LABELS,
  QUESTION_TYPE_LABELS,
  TOPIC_LABELS_SHORT,
  type StudentDashboardResponse,
} from '../utils/api';

interface AssessmentCenterProps {
  topics: Topic[];
  questions: Question[];
  user: User | null;
  dashboard: StudentDashboardResponse | null;
  onRefreshDashboard: () => Promise<void>;
  onOpenAuth: () => void;
}

export function AssessmentCenter({
  topics,
  questions,
  user,
  dashboard,
  onRefreshDashboard,
  onOpenAuth,
}: AssessmentCenterProps) {
  const [tab, setTab] = useState<'exam' | 'bank'>('exam');

  // Question Bank filters
  const [bankGrade, setBankGrade] = useState<GradeLevel | 'all'>('all');
  const [bankTopic, setBankTopic] = useState<number | 'all'>('all');
  const [bankType, setBankType] = useState<QuestionType | 'all'>('all');
  const [bankLevel, setBankLevel] = useState<CognitiveLevel | 'all'>('all');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  // Exam builder config
  const [examGrade, setExamGrade] = useState<GradeLevel | 'all'>('all');
  const [examTopic, setExamTopic] = useState<number | 'all'>('all');
  const [examLevel, setExamLevel] = useState<CognitiveLevel | 'all'>('all');
  const [questionCount, setQuestionCount] = useState(8);
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [shuffleOptions, setShuffleOptions] = useState(true);

  // Active exam state
  const [activeTitle, setActiveTitle] = useState('');
  const [activeQuestions, setActiveQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [startTimeMs, setStartTimeMs] = useState(0);
  const [examError, setExamError] = useState<string | null>(null);
  const [loadingExam, setLoadingExam] = useState(false);

  // Result state
  const [result, setResult] = useState<ExamAttemptResult | null>(null);
  const [onlyWrong, setOnlyWrong] = useState(false);
  const [aiFeedbackByQ, setAiFeedbackByQ] = useState<Record<string, string>>({});
  const [aiLoadingQ, setAiLoadingQ] = useState<string | null>(null);
  const autoSubmittedRef = useRef(false);

  const visibleBankTopics = useMemo(
    () =>
      bankGrade === 'all'
        ? topics
        : topics.filter((t) => (t.grade ?? getTopicGrade(t.id)) === bankGrade),
    [topics, bankGrade]
  );

  const visibleExamTopics = useMemo(
    () =>
      examGrade === 'all'
        ? topics
        : topics.filter((t) => (t.grade ?? getTopicGrade(t.id)) === examGrade),
    [topics, examGrade]
  );

  const filteredBank = useMemo(() => {
    return questions.filter((q) => {
      if (q.status !== 'approved') return false;
      const qGrade = q.grade ?? getTopicGrade(q.topicId);
      if (bankGrade !== 'all' && qGrade !== bankGrade) return false;
      if (bankTopic !== 'all' && q.topicId !== bankTopic) return false;
      if (bankType !== 'all' && q.type !== bankType) return false;
      if (bankLevel !== 'all' && q.level !== bankLevel) return false;
      return true;
    });
  }, [questions, bankGrade, bankTopic, bankType, bankLevel]);

  const handleSubmitExam = useCallback(async () => {
    if (activeQuestions.length === 0) return;
    setLoadingExam(true);
    setExamError(null);
    try {
      const durationSeconds = Math.max(1, Math.round((Date.now() - startTimeMs) / 1000));
      const data = await apiRequest<{ result: ExamAttemptResult; saved: boolean }>(
        '/api/exams/submit',
        {
          method: 'POST',
          body: JSON.stringify({
            questionIds: activeQuestions.map((q) => q.id),
            answers,
            title: activeTitle,
            mode: examTopic === 'all' ? 'comprehensive' : 'topic',
            topicId: examTopic === 'all' ? undefined : examTopic,
            durationSeconds,
          }),
        }
      );
      setResult(data.result);
      if (data.saved) {
        await onRefreshDashboard();
      }
    } catch (err) {
      setExamError(err instanceof Error ? err.message : 'Nộp bài thất bại.');
    } finally {
      setLoadingExam(false);
    }
  }, [activeQuestions, startTimeMs, answers, activeTitle, examTopic, onRefreshDashboard]);

  useEffect(() => {
    if (activeQuestions.length === 0 || result) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeQuestions.length, result]);

  useEffect(() => {
    if (
      activeQuestions.length > 0 &&
      !result &&
      startTimeMs > 0 &&
      secondsLeft === 0 &&
      !autoSubmittedRef.current &&
      !loadingExam
    ) {
      autoSubmittedRef.current = true;
      void handleSubmitExam();
    }
  }, [activeQuestions.length, result, startTimeMs, secondsLeft, loadingExam, handleSubmitExam]);

  const startExam = async (assignedExamId?: string) => {
    setExamError(null);
    setLoadingExam(true);
    setResult(null);
    setAiFeedbackByQ({});
    autoSubmittedRef.current = false;
    try {
      const data = await apiRequest<{
        examTitle: string;
        durationMinutes: number;
        questions: Question[];
      }>('/api/exams/build', {
        method: 'POST',
        body: JSON.stringify(
          assignedExamId
            ? { assignedExamId }
            : {
                grade: examGrade,
                topicId: examTopic === 'all' ? undefined : examTopic,
                level: examLevel,
                questionCount,
                durationMinutes,
                shuffleQuestions,
                shuffleOptions,
              }
        ),
      });

      if (data.questions.length === 0) {
        setExamError('Không tìm thấy câu hỏi phù hợp bộ lọc đã chọn. Hãy mở rộng phạm vi.');
        return;
      }

      setActiveTitle(data.examTitle);
      setActiveQuestions(data.questions);
      setCurrentIdx(0);
      setAnswers({});
      setFlagged({});
      setSecondsLeft(data.durationMinutes * 60);
      setStartTimeMs(Date.now());
    } catch (err) {
      setExamError(err instanceof Error ? err.message : 'Không thể tạo đề kiểm tra.');
    } finally {
      setLoadingExam(false);
    }
  };

  const handleAskEssayFeedback = async (
    questionId: string,
    prompt: string,
    correctAnswer: string,
    userAnswer: string,
    docPage: number
  ) => {
    if (!user) {
      onOpenAuth();
      return;
    }
    setAiLoadingQ(questionId);
    try {
      const data = await apiRequest<{ feedback: string }>('/api/ai/essay-feedback', {
        method: 'POST',
        body: JSON.stringify({
          prompt,
          referenceAnswer: correctAnswer,
          studentAnswer: userAnswer,
          docPage,
        }),
      });
      setAiFeedbackByQ((prev) => ({ ...prev, [questionId]: data.feedback }));
    } catch (err) {
      setAiFeedbackByQ((prev) => ({
        ...prev,
        [questionId]:
          err instanceof Error ? err.message : 'Không thể lấy nhận xét AI lúc này.',
      }));
    } finally {
      setAiLoadingQ(null);
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const currentQ = activeQuestions[currentIdx];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Header Bar */}
      <div className="edu-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Ngân hàng câu hỏi & Kiểm tra trực tuyến
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {questions.filter((q) => q.status === 'approved').length} câu hỏi chuẩn hoá theo {topics.length} chủ đề (Lớp 10 · 11 · 12) và 4 mức độ nhận thức.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setTab('exam')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
              tab === 'exam' ? 'bg-white text-[#0f2847] shadow-sm' : 'text-slate-600'
            }`}
          >
            Kiểm tra trực tuyến
          </button>
          <button
            type="button"
            onClick={() => setTab('bank')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
              tab === 'bank' ? 'bg-white text-[#0f2847] shadow-sm' : 'text-slate-600'
            }`}
          >
            Ngân hàng câu hỏi
          </button>
        </div>
      </div>

      {tab === 'bank' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="bank-grade" className="block text-xs font-semibold text-slate-700 mb-1">
                Khối lớp
              </label>
              <select
                id="bank-grade"
                value={bankGrade}
                onChange={(e) => {
                  const val = e.target.value;
                  setBankGrade(val === 'all' ? 'all' : (Number(val) as GradeLevel));
                  setBankTopic('all');
                }}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="all">Tất cả 3 khối (10 · 11 · 12)</option>
                <option value="10">Lớp 10</option>
                <option value="11">Lớp 11</option>
                <option value="12">Lớp 12</option>
              </select>
            </div>
            <div>
              <label htmlFor="bank-topic" className="block text-xs font-semibold text-slate-700 mb-1">
                Lọc theo chủ đề
              </label>
              <select
                id="bank-topic"
                value={bankTopic}
                onChange={(e) =>
                  setBankTopic(e.target.value === 'all' ? 'all' : Number(e.target.value))
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="all">Tất cả {visibleBankTopics.length} chủ đề</option>
                {visibleBankTopics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {TOPIC_LABELS_SHORT[t.id] || `Chủ đề ${t.id}: ${t.shortTitle}`}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="bank-type" className="block text-xs font-semibold text-slate-700 mb-1">
                Dạng câu hỏi
              </label>
              <select
                id="bank-type"
                value={bankType}
                onChange={(e) => setBankType(e.target.value as QuestionType | 'all')}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="all">Tất cả 6 dạng</option>
                {Object.entries(QUESTION_TYPE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="bank-level" className="block text-xs font-semibold text-slate-700 mb-1">
                Mức độ nhận thức
              </label>
              <select
                id="bank-level"
                value={bankLevel}
                onChange={(e) => setBankLevel(e.target.value as CognitiveLevel | 'all')}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="all">Tất cả mức độ</option>
                {Object.entries(COGNITIVE_LEVEL_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold text-slate-600 tabular-nums">
              Hiển thị {filteredBank.length} câu hỏi
            </p>
            {filteredBank.map((q, idx) => {
              const show = Boolean(revealedIds[q.id]);
              const qGrade = q.grade ?? getTopicGrade(q.topicId);
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-[#1d4ed8]">
                      Câu {idx + 1} · {GRADE_LABELS[qGrade]} · {TOPIC_LABELS_SHORT[q.topicId] || `Chủ đề ${q.topicId}`} · {QUESTION_TYPE_LABELS[q.type]} ·{' '}
                      {COGNITIVE_LEVEL_LABELS[q.level]}
                    </span>
                    <span className="tabular-nums">
                      {qGrade === 11
                        ? `Trang ${q.docPage} (PDF ${q.pdfPage})`
                        : `Lớp ${qGrade} · Trang ${q.docPage}`}
                    </span>
                  </div>
                  <p className="font-display text-base font-bold text-slate-900">
                    {q.prompt}
                  </p>
                  {q.options && q.options.length > 0 && (
                    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-sm text-slate-700">
                      {q.options.map((opt, i) => (
                        <li
                          key={opt}
                          className="rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2"
                        >
                          {String.fromCharCode(65 + i)}. {opt}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedIds((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1d4ed8] hover:text-[#0f2847] cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{show ? 'Ẩn đáp án & giải thích' : 'Xem đáp án & giải thích'}</span>
                    </button>
                  </div>
                  {show && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-sm space-y-1">
                      <p className="font-semibold text-emerald-900">
                        Đáp án chuẩn: {q.correctAnswer}
                      </p>
                      <p className="text-slate-700">{q.explanation}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'exam' && (
        <>
          {/* Mode 1: Exam Builder */}
          {activeQuestions.length === 0 && !result && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Thiết lập bài kiểm tra mới
                </h2>
                {examError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                    {examError}
                  </div>
                )}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="ex-grade" className="block text-xs font-semibold text-slate-700 mb-1">
                      Khối lớp
                    </label>
                    <select
                      id="ex-grade"
                      value={examGrade}
                      onChange={(e) => {
                        const val = e.target.value;
                        setExamGrade(val === 'all' ? 'all' : (Number(val) as GradeLevel));
                        setExamTopic('all');
                      }}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    >
                      <option value="all">Tất cả 3 khối (10 · 11 · 12)</option>
                      <option value="10">Lớp 10</option>
                      <option value="11">Lớp 11</option>
                      <option value="12">Lớp 12</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="ex-topic" className="block text-xs font-semibold text-slate-700 mb-1">
                      Phạm vi chủ đề
                    </label>
                    <select
                      id="ex-topic"
                      value={examTopic}
                      onChange={(e) =>
                        setExamTopic(e.target.value === 'all' ? 'all' : Number(e.target.value))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    >
                      <option value="all">
                        Tổng hợp {visibleExamTopics.length} chủ đề ({examGrade === 'all' ? 'L10–12' : GRADE_LABELS[examGrade]})
                      </option>
                      {visibleExamTopics.map((t) => (
                        <option key={t.id} value={t.id}>
                          {TOPIC_LABELS_SHORT[t.id] || `Chủ đề ${t.id}: ${t.shortTitle}`}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="ex-level" className="block text-xs font-semibold text-slate-700 mb-1">
                      Mức độ nhận thức
                    </label>
                    <select
                      id="ex-level"
                      value={examLevel}
                      onChange={(e) =>
                        setExamLevel(e.target.value as CognitiveLevel | 'all')
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    >
                      <option value="all">Đầy đủ 4 mức độ</option>
                      {Object.entries(COGNITIVE_LEVEL_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="ex-count" className="block text-xs font-semibold text-slate-700 mb-1">
                      Số lượng câu hỏi ({questionCount} câu)
                    </label>
                    <input
                      id="ex-count"
                      type="range"
                      min={3}
                      max={20}
                      value={questionCount}
                      onChange={(e) => setQuestionCount(Number(e.target.value))}
                      className="w-full accent-[#1d4ed8]"
                    />
                  </div>
                  <div>
                    <label htmlFor="ex-dur" className="block text-xs font-semibold text-slate-700 mb-1">
                      Thời gian làm bài ({durationMinutes} phút)
                    </label>
                    <input
                      id="ex-dur"
                      type="range"
                      min={5}
                      max={45}
                      step={5}
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(Number(e.target.value))}
                      className="w-full accent-[#1d4ed8]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-5 text-sm text-slate-700">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shuffleQuestions}
                      onChange={(e) => setShuffleQuestions(e.target.checked)}
                      className="accent-[#1d4ed8]"
                    />
                    <span>Trộn thứ tự câu hỏi</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shuffleOptions}
                      onChange={(e) => setShuffleOptions(e.target.checked)}
                      className="accent-[#1d4ed8]"
                    />
                    <span>Trộn đáp án trắc nghiệm</span>
                  </label>
                </div>

                <button
                  type="button"
                  disabled={loadingExam}
                  onClick={() => startExam()}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1d4ed8] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1e40af] disabled:opacity-60 cursor-pointer"
                >
                  <Play className="h-4 w-4" />
                  <span>{loadingExam ? 'Đang khởi tạo đề...' : 'Bắt đầu làm bài'}</span>
                </button>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Bài kiểm tra do Giáo viên giao
                </h2>
                {!user ? (
                  <p className="text-sm text-slate-600">
                    Đăng nhập bằng tài khoản học sinh để xem danh sách bài kiểm tra lớp và lưu bảng điểm vào hồ sơ.
                  </p>
                ) : (dashboard?.assignedExams ?? []).length === 0 ? (
                  <p className="text-sm text-slate-500">
                    Hiện chưa có bài kiểm tra riêng nào được giao cho lớp của bạn.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {dashboard!.assignedExams.map((ex) => (
                      <div
                        key={ex.id}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-sm font-bold text-slate-900">{ex.title}</p>
                          <p className="text-xs text-slate-600 tabular-nums">
                            Thời gian: {ex.durationMinutes} phút
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => startExam(ex.id)}
                          className="rounded-lg bg-[#1d4ed8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1e40af] cursor-pointer"
                        >
                          Làm ngay
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Mode 2: Active Exam */}
          {activeQuestions.length > 0 && !result && currentQ && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
                      {activeTitle}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Câu {currentIdx + 1}/{activeQuestions.length} · {TOPIC_LABELS_SHORT[currentQ.topicId] || `Chủ đề ${currentQ.topicId}`} ·{' '}
                      {QUESTION_TYPE_LABELS[currentQ.type]}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 font-mono-data text-sm font-bold text-[#0f2847] tabular-nums">
                    <Clock className="h-4 w-4 text-[#1d4ed8]" />
                    <span>{formatTimer(secondsLeft)}</span>
                  </div>
                </div>

                <p className="font-display text-base sm:text-lg font-bold text-slate-900 leading-snug">
                  {currentQ.prompt}
                </p>

                {currentQ.type === 'multiple_choice' && currentQ.options && (
                  <div className="space-y-2.5">
                    {currentQ.options.map((opt, idx) => {
                      const picked = answers[currentQ.id] === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [currentQ.id]: opt }))
                          }
                          className={`w-full rounded-xl border p-4 text-left text-sm transition-colors cursor-pointer ${
                            picked
                              ? 'border-[#0f2847] bg-slate-100 font-semibold text-[#0f2847]'
                              : 'border-slate-200 bg-white hover:border-[#1d4ed8]'
                          }`}
                        >
                          {String.fromCharCode(65 + idx)}. {opt}
                        </button>
                      );
                    })}
                  </div>
                )}

                {currentQ.type === 'true_false' && (
                  <div className="grid grid-cols-2 gap-3 max-w-sm">
                    {['Đúng', 'Sai'].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [currentQ.id]: opt }))
                        }
                        className={`rounded-xl border p-4 text-center text-sm font-bold cursor-pointer ${
                          answers[currentQ.id] === opt
                            ? 'border-[#0f2847] bg-slate-100 text-[#0f2847]'
                            : 'border-slate-200 bg-white hover:border-[#1d4ed8]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}

                {(currentQ.type === 'fill_blank' ||
                  currentQ.type === 'short_answer' ||
                  currentQ.type === 'essay' ||
                  currentQ.type === 'practical') && (
                  <div>
                    <label htmlFor="exam-open-answer" className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Câu trả lời của em:
                    </label>
                    {currentQ.type === 'fill_blank' || currentQ.type === 'short_answer' ? (
                      <input
                        id="exam-open-answer"
                        type="text"
                        value={answers[currentQ.id] ?? ''}
                        onChange={(e) =>
                          setAnswers((prev) => ({ ...prev, [currentQ.id]: e.target.value }))
                        }
                        placeholder="Nhập đáp án ngắn gọn, chính xác..."
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                      />
                    ) : (
                      <textarea
                        id="exam-open-answer"
                        rows={5}
                        value={answers[currentQ.id] ?? ''}
                        onChange={(e) =>
                          setAnswers((prev) => ({ ...prev, [currentQ.id]: e.target.value }))
                        }
                        placeholder="Trình bày lập luận và dẫn chứng từ tài liệu..."
                        className="w-full rounded-xl border border-slate-200 p-4 text-sm"
                      />
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      setFlagged((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }))
                    }
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
                      flagged[currentQ.id]
                        ? 'border-amber-400 bg-[#fefce8] text-amber-900'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Flag className="h-3.5 w-3.5" />
                    <span>{flagged[currentQ.id] ? 'Đã đánh dấu xem lại' : 'Đánh dấu xem lại'}</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={currentIdx === 0}
                      onClick={() => setCurrentIdx((i) => i - 1)}
                      className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
                    >
                      ← Trước
                    </button>
                    {currentIdx + 1 < activeQuestions.length ? (
                      <button
                        type="button"
                        onClick={() => setCurrentIdx((i) => i + 1)}
                        className="rounded-lg bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e40af] cursor-pointer"
                      >
                        Tiếp theo →
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSubmitExam}
                        disabled={loadingExam}
                        className="rounded-lg bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        {loadingExam ? 'Đang chấm...' : 'Nộp bài kiểm tra'}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Navigator Sidebar */}
              <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 space-y-4 h-fit">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Bảng điều hướng câu hỏi
                </h3>
                <div className="grid grid-cols-5 gap-2">
                  {activeQuestions.map((q, i) => {
                    const isCurrent = i === currentIdx;
                    const hasAns = Boolean((answers[q.id] || '').trim());
                    const isFlag = Boolean(flagged[q.id]);
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setCurrentIdx(i)}
                        className={`relative rounded-lg py-2 font-mono-data text-xs font-bold tabular-nums cursor-pointer ${
                          isCurrent
                            ? 'bg-[#0f2847] text-white'
                            : hasAns
                            ? 'bg-blue-50 text-[#0f2847]'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {i + 1}
                        {isFlag && (
                          <span className="block text-[9px] text-amber-700 leading-none">
                            ★
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={handleSubmitExam}
                  disabled={loadingExam}
                  className="w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  Nộp bài ngay ({Object.values(answers).filter((v) => v.trim().length > 0).length}/{activeQuestions.length} đã trả lời)
                </button>
              </div>
            </div>
          )}

          {/* Mode 3: Graded Result */}
          {result && (
            <div className="space-y-6">
              <div className="edu-panel rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#1d4ed8]">
                    Kết quả bài kiểm tra · {result.title}
                  </p>
                  <h2 className="font-display text-3xl font-extrabold text-slate-900 tabular-nums">
                    Điểm số: {result.score} / 10
                  </h2>
                  <p className="text-sm text-slate-600 tabular-nums">
                    Trả lời đúng: {result.correctCount}/{result.autoGradedCount} câu chấm tự động · Thời gian: {result.durationSeconds} giây
                    {!user ? ' · Đăng nhập để lưu lịch sử làm bài' : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setOnlyWrong((prev) => !prev)}
                    className={`rounded-xl border px-4 py-2 text-xs font-semibold cursor-pointer ${
                      onlyWrong
                        ? 'border-amber-500 bg-[#fefce8] text-amber-900'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {onlyWrong ? 'Hiện tất cả câu' : 'Chỉ xem câu sai'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveQuestions([]);
                      setResult(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e40af] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Tạo đề khác</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {result.details
                  .filter((d) => (!onlyWrong ? true : d.isCorrect === false))
                  .map((d, idx) => (
                    <div
                      key={d.questionId}
                      className={`rounded-2xl border p-5 space-y-2.5 bg-white ${
                        d.isCorrect === true
                          ? 'border-emerald-200'
                          : d.isCorrect === false
                          ? 'border-red-200'
                          : 'border-slate-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-slate-900">
                          Câu {idx + 1} · Chủ đề {d.topicId} · Trang {d.docPage}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            d.isCorrect === true
                              ? 'text-emerald-700'
                              : d.isCorrect === false
                              ? 'text-red-700'
                              : 'text-[#1d4ed8]'
                          }`}
                        >
                          {d.isCorrect === true ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Chính xác</span>
                            </>
                          ) : d.isCorrect === false ? (
                            <>
                              <AlertCircle className="h-3.5 w-3.5" />
                              <span>Chưa chính xác</span>
                            </>
                          ) : (
                            <span>Tự luận / Thực tiễn (đối chiếu gợi ý)</span>
                          )}
                        </span>
                      </div>
                      <p className="font-display text-base font-bold text-slate-900">
                        {d.prompt}
                      </p>
                      <p className="text-sm text-slate-700">
                        <strong>Bài làm của em:</strong>{' '}
                        {d.userAnswer || <em className="text-slate-400">(Bỏ trống)</em>}
                      </p>
                      <p className="text-sm text-emerald-900">
                        <strong>Đáp án chuẩn / Gợi ý:</strong> {d.correctAnswer}
                      </p>
                      <p className="text-xs leading-relaxed text-slate-600 bg-slate-50 rounded-xl p-3">
                        <strong>Giải thích: </strong>
                        {d.explanation}
                      </p>

                      {(d.type === 'essay' || d.type === 'practical') && d.userAnswer.trim() && (
                        <div className="pt-1 space-y-2">
                          <button
                            type="button"
                            disabled={aiLoadingQ === d.questionId}
                            onClick={() =>
                              handleAskEssayFeedback(
                                d.questionId,
                                d.prompt,
                                d.correctAnswer,
                                d.userAnswer,
                                d.docPage
                              )
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#0f2847] hover:bg-blue-50 cursor-pointer"
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>
                              {aiLoadingQ === d.questionId
                                ? 'Đang nhận xét...'
                                : 'Xin gợi ý nhận xét từ LOCAL AI'}
                            </span>
                          </button>
                          {aiFeedbackByQ[d.questionId] && (
                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-800 whitespace-pre-wrap">
                              {aiFeedbackByQ[d.questionId]}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
