import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  MessageSquare,
  Network,
  Plus,
  Send,
  StickyNote,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getTopicGrade } from '../data/curriculum';
import type { GradeLevel, Lesson, MindmapNode, Topic, User } from '../types/edu';
import {
  apiRequest,
  GRADE_LABELS,
  type AppView,
  type ClassroomSession,
  type StudentDashboardResponse,
} from '../utils/api';
import { computeTopicMasteryStats } from '../utils/quiz';

interface StudentSpaceProps {
  topics: Topic[];
  pdfUrl: string;
  user: User | null;
  selectedGrade: GradeLevel;
  onSelectGrade: (grade: GradeLevel) => void;
  selectedTopicId: number;
  selectedLessonId: string | null;
  onSelectLesson: (topicId: number, lessonId: string) => void;
  onAskAiContext: (topicId: number, question: string) => void;
  onNavigate: (view: AppView) => void;
  onOpenAuth: () => void;
  dashboard: StudentDashboardResponse | null;
  onRefreshDashboard: () => Promise<void>;
}

type StudentSubTab = 'learn' | 'profile' | 'classroom';
type LessonInnerTab = 'content' | 'summary' | 'mindmap' | 'flashcards' | 'notes' | 'review';

function MindmapTree({ node, depth = 0 }: { node: MindmapNode; depth?: number }) {
  return (
    <div className={depth > 0 ? 'ml-5 mt-2 border-t border-slate-200 pt-2' : ''}>
      <div
        className={`rounded-xl px-3.5 py-2 text-sm ${
          depth === 0
            ? 'bg-[#0f2847] text-white font-display font-bold'
            : depth === 1
            ? 'bg-slate-100 text-[#0f2847] font-semibold border border-slate-200'
            : 'bg-white text-slate-700 border border-slate-200'
        }`}
      >
        {node.label}
      </div>
      {node.children && node.children.length > 0 && (
        <div className="space-y-1.5">
          {node.children.map((child) => (
            <MindmapTree key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function StudentSpace({
  topics,
  pdfUrl,
  user,
  selectedGrade,
  onSelectGrade,
  selectedTopicId,
  selectedLessonId,
  onSelectLesson,
  onAskAiContext,
  onNavigate,
  onOpenAuth,
  dashboard,
  onRefreshDashboard,
}: StudentSpaceProps) {
  const [subTab, setSubTab] = useState<StudentSubTab>('learn');
  const [innerTab, setInnerTab] = useState<LessonInnerTab>('content');
  const [profileGradeFilter, setProfileGradeFilter] = useState<GradeLevel | 'all'>('all');
  const [guestCompletedIds, setGuestCompletedIds] = useState<string[]>([]);
  const [noteInput, setNoteInput] = useState('');
  const [noteStatus, setNoteStatus] = useState<string | null>(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Classroom interaction state
  const [sessions, setSessions] = useState<ClassroomSession[]>([]);
  const [classCodeInput, setClassCodeInput] = useState('DN11A1');
  const [classReply, setClassReply] = useState('');
  const [classMsg, setClassMsg] = useState<string | null>(null);

  const visibleTopics = useMemo(
    () => topics.filter((t) => (t.grade ?? getTopicGrade(t.id)) === selectedGrade),
    [topics, selectedGrade]
  );

  const gradeLessons = useMemo(
    () => visibleTopics.flatMap((t) => t.lessons),
    [visibleTopics]
  );

  const allLessons = useMemo(
    () => topics.flatMap((t) => t.lessons),
    [topics]
  );

  const currentTopic = useMemo(
    () => visibleTopics.find((t) => t.id === selectedTopicId) ?? visibleTopics[0],
    [visibleTopics, selectedTopicId]
  );

  const currentLesson: Lesson | undefined = useMemo(() => {
    if (!currentTopic) return undefined;
    if (selectedLessonId) {
      const exact = currentTopic.lessons.find((l) => l.id === selectedLessonId)
        ?? gradeLessons.find((l) => l.id === selectedLessonId);
      if (exact && (exact.grade ?? getTopicGrade(exact.topicId)) === selectedGrade) {
        return exact;
      }
    }
    return currentTopic.lessons[0];
  }, [currentTopic, gradeLessons, selectedGrade, selectedLessonId]);

  const currentLessonIdx = currentLesson
    ? Math.max(0, gradeLessons.findIndex((l) => l.id === currentLesson.id))
    : 0;

  const completedIds = user && dashboard ? dashboard.completedLessonIds : guestCompletedIds;
  const completedSet = new Set(completedIds);

  const handleSwitchGrade = (grade: GradeLevel) => {
    onSelectGrade(grade);
    const firstTopic = topics.find((t) => (t.grade ?? getTopicGrade(t.id)) === grade);
    if (firstTopic) {
      onSelectLesson(firstTopic.id, firstTopic.lessons[0]?.id || '');
    }
  };

  useEffect(() => {
    setCardIndex(0);
    setCardFlipped(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [currentLesson?.id]);

  useEffect(() => {
    if (subTab === 'classroom') {
      apiRequest<{ sessions: ClassroomSession[] }>('/api/classroom/sessions')
        .then((data) => setSessions(data.sessions))
        .catch(() => {});
    }
  }, [subTab]);

  const handleToggleComplete = async (lesson: Lesson) => {
    if (!user) {
      setGuestCompletedIds((prev) =>
        prev.includes(lesson.id)
          ? prev.filter((id) => id !== lesson.id)
          : [...prev, lesson.id]
      );
      return;
    }
    try {
      await apiRequest('/api/student/progress/toggle', {
        method: 'POST',
        body: JSON.stringify({
          lessonId: lesson.id,
          topicId: lesson.topicId,
          studySeconds: 240,
        }),
      });
      await onRefreshDashboard();
    } catch {
      // handled silently if auth lapsed
    }
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentLesson || !noteInput.trim()) return;
    if (!user) {
      setNoteStatus('Vui lòng đăng nhập để lưu ghi chú vào hồ sơ cá nhân.');
      return;
    }
    try {
      await apiRequest('/api/student/notes', {
        method: 'POST',
        body: JSON.stringify({
          lessonId: currentLesson.id,
          topicId: currentLesson.topicId,
          content: noteInput.trim(),
        }),
      });
      setNoteInput('');
      setNoteStatus('Đã lưu ghi chú.');
      await onRefreshDashboard();
    } catch (err) {
      setNoteStatus(err instanceof Error ? err.message : 'Không thể lưu ghi chú.');
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    try {
      await apiRequest(`/api/student/notes/${noteId}`, { method: 'DELETE' });
      await onRefreshDashboard();
    } catch {
      // ignore
    }
  };

  const handleReadAloud = () => {
    if (!currentLesson || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const text = [
      currentLesson.title,
      currentLesson.summary,
      ...currentLesson.sections.map((s) => `${s.heading}. ${s.content.join(' ')}`),
    ].join('. ');
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'vi-VN';
    const voices = window.speechSynthesis.getVoices();
    const viVoice = voices.find((v) => v.lang.toLowerCase().includes('vi'));
    if (viVoice) utterance.voice = viVoice;
    utterance.rate = 0.96;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  const handleSubmitClassroom = async (e: React.FormEvent) => {
    e.preventDefault();
    setClassMsg(null);
    if (!user) {
      onOpenAuth();
      return;
    }
    if (!classReply.trim()) {
      setClassMsg('Vui lòng nhập nội dung phản hồi trước khi gửi.');
      return;
    }
    try {
      await apiRequest('/api/classroom/respond', {
        method: 'POST',
        body: JSON.stringify({
          code: classCodeInput.trim().toUpperCase(),
          responseText: classReply.trim(),
        }),
      });
      setClassReply('');
      setClassMsg('Đã gửi phản hồi lên lớp học.');
      const data = await apiRequest<{ sessions: ClassroomSession[] }>('/api/classroom/sessions');
      setSessions(data.sessions);
    } catch (err) {
      setClassMsg(err instanceof Error ? err.message : 'Không thể gửi phản hồi.');
    }
  };

  const lessonNotes = (dashboard?.notes ?? []).filter(
    (n) => n.lessonId === currentLesson?.id
  );

  const topicStats = useMemo(() => {
    const map: Record<number, string[]> = {};
    for (const t of topics) map[t.id] = t.lessons.map((l) => l.id);
    return computeTopicMasteryStats(dashboard?.attempts ?? [], completedIds, map);
  }, [topics, completedIds, dashboard?.attempts]);

  const gradeCompletedCount = gradeLessons.filter((l) => completedSet.has(l.id)).length;
  const progressPct =
    allLessons.length > 0
      ? Math.round((completedIds.length / allLessons.length) * 100)
      : 0;
  const isGrade11 = selectedGrade === 11;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Workspace Header Bar */}
      <div className="edu-panel rounded-2xl p-4 sm:p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Không gian Học tập · {GRADE_LABELS[selectedGrade]} Đà Nẵng
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5 tabular-nums">
            Tiến độ {GRADE_LABELS[selectedGrade]}: {gradeCompletedCount}/{gradeLessons.length} bài · Toàn THPT: {completedIds.length}/{allLessons.length} bài ({progressPct}%)
            {!user ? ' · Đăng nhập để lưu tiến độ và ghi chú lâu dài' : ''}
          </p>
        </div>

        <div className="flex flex-nowrap overflow-x-auto items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => setSubTab('learn')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'learn'
                ? 'bg-white text-[#0f2847] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Học liệu ({visibleTopics.length} CĐ)
          </button>
          <button
            type="button"
            onClick={() => setSubTab('profile')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'profile'
                ? 'bg-white text-[#0f2847] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Hồ sơ & Thành tích
          </button>
          <button
            type="button"
            onClick={() => setSubTab('classroom')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'classroom'
                ? 'bg-white text-[#0f2847] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Lớp học
          </button>
          <button
            type="button"
            onClick={() => onNavigate('games')}
            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#1d4ed8] hover:bg-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            8 Trò chơi
          </button>
          <button
            type="button"
            onClick={() => onNavigate('assessment')}
            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#1d4ed8] hover:bg-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Kiểm tra
          </button>
        </div>
      </div>

      {subTab === 'learn' && currentTopic && currentLesson && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left TOC across topics of selected grade */}
          <aside className="lg:col-span-4 space-y-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
              {/* Grade Switcher Tabs */}
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 border border-slate-200" role="tablist" aria-label="Chọn khối lớp học liệu">
                {([10, 11, 12] as GradeLevel[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    role="tab"
                    aria-selected={selectedGrade === g}
                    onClick={() => handleSwitchGrade(g)}
                    className={`rounded-lg py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                      selectedGrade === g
                        ? 'bg-[#0f2847] text-white shadow-xs'
                        : 'text-slate-600 hover:text-[#0f2847]'
                    }`}
                  >
                    Lớp {g}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Mục lục Lớp {selectedGrade} ({visibleTopics.length} chủ đề)
                </h2>
                {isGrade11 && (
                  <a
                    href={pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1d4ed8] hover:text-[#0f2847] shrink-0"
                  >
                    <span>PDF gốc L11</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              <div className="space-y-3 max-h-[680px] overflow-y-auto pr-1">
                {visibleTopics.map((topic, idx) => {
                  const isTopicSelected = topic.id === currentTopic.id;
                  const topicOrder = isGrade11 ? topic.id : idx + 1;
                  return (
                    <div
                      key={topic.id}
                      className={`rounded-xl border p-3 transition-colors ${
                        isTopicSelected
                          ? 'border-[#1d4ed8] bg-slate-50'
                          : 'border-slate-100 bg-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          onSelectLesson(topic.id, topic.lessons[0]?.id || '')
                        }
                        className="w-full text-left cursor-pointer"
                      >
                        <div className="text-xs font-semibold text-[#1d4ed8]">
                          Chủ đề {topicOrder} ({GRADE_LABELS[selectedGrade]}) · Trang {topic.docPageRange}
                        </div>
                        <div className="text-sm font-bold text-slate-900 mt-0.5 leading-snug">
                          {topic.title}
                        </div>
                      </button>

                      <div className="mt-2.5 space-y-1">
                        {topic.lessons.map((lesson) => {
                          const isCurrent = lesson.id === currentLesson.id;
                          const isDone = completedSet.has(lesson.id);
                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              onClick={() => onSelectLesson(topic.id, lesson.id)}
                              className={`w-full flex items-start gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                                isCurrent
                                  ? 'bg-[#0f2847] text-white font-semibold'
                                  : 'text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              <CheckCircle2
                                className={`h-3.5 w-3.5 mt-0.5 shrink-0 ${
                                  isCurrent
                                    ? 'text-blue-200'
                                    : isDone
                                    ? 'text-emerald-600'
                                    : 'text-slate-300'
                                }`}
                              />
                              <span className="flex-1 leading-snug">
                                {lesson.title}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Main Lesson Content Reader */}
          <main className="lg:col-span-8 space-y-5">
            <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 space-y-6 shadow-sm">
              {/* Lesson Header */}
              <div className="space-y-3 border-b border-slate-100 pb-5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-[#1d4ed8]">
                    {GRADE_LABELS[selectedGrade]} · {currentTopic.code}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{currentLesson.code}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {isGrade11
                      ? `Trang tài liệu ${currentLesson.docPageRange} (PDF ${currentLesson.pdfPageRange})`
                      : `Tài liệu Lớp ${selectedGrade} · Trang ${currentLesson.docPageRange}`}
                  </span>
                </div>

                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
                  {currentLesson.title}
                </h2>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => handleToggleComplete(currentLesson)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      completedSet.has(currentLesson.id)
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-[#0f2847] text-white hover:bg-[#1d4ed8]'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      {completedSet.has(currentLesson.id)
                        ? 'Đã hoàn thành bài học'
                        : 'Đánh dấu hoàn thành'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onAskAiContext(
                        currentTopic.id,
                        `Hãy giải thích trọng tâm bài "${currentLesson.title}" (${GRADE_LABELS[selectedGrade]}, trang ${currentLesson.docPageRange}) và liên hệ thực tiễn Đà Nẵng.`
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-[#0f2847] hover:bg-blue-50 cursor-pointer"
                  >
                    <MessageSquare className="h-4 w-4" />
                    <span>Hỏi LOCAL AI bài này</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleReadAloud}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    {isSpeaking ? (
                      <VolumeX className="h-4 w-4 text-red-600" />
                    ) : (
                      <Volume2 className="h-4 w-4 text-[#1d4ed8]" />
                    )}
                    <span>{isSpeaking ? 'Dừng đọc' : 'Đọc to bài học'}</span>
                  </button>
                </div>
              </div>

              {/* Objectives */}
              <div className="rounded-xl edu-callout-yellow p-4 space-y-2">
                <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#0f2847]">
                  Mục tiêu bài học
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                  {currentLesson.objectives.map((obj, idx) => (
                    <li key={idx}>{obj}</li>
                  ))}
                </ul>
              </div>

              {/* Inner Lesson Mode Tabs */}
              <div className="flex flex-nowrap overflow-x-auto gap-1.5 border-b border-slate-100 pb-3">
                {[
                  { id: 'content' as const, label: 'Nội dung', icon: BookOpen },
                  { id: 'summary' as const, label: 'Tóm tắt', icon: Layers },
                  { id: 'mindmap' as const, label: 'Sơ đồ tư duy', icon: Network },
                  { id: 'flashcards' as const, label: 'Flashcards', icon: Layers },
                  { id: 'notes' as const, label: 'Ghi chú', icon: StickyNote },
                  { id: 'review' as const, label: 'Củng cố', icon: CheckCircle2 },
                ].map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setInnerTab(t.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                        innerTab === t.id
                          ? 'bg-[#0f2847] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Inner Content */}
              {innerTab === 'content' && (
                <div className="space-y-6">
                  {currentLesson.sections.map((section) => (
                    <section
                      key={section.id}
                      className="rounded-xl border border-slate-200/80 bg-white p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
                          {section.heading}
                        </h3>
                        <span className="text-xs font-medium text-[#1d4ed8] tabular-nums">
                          {isGrade11
                            ? `Trang ${section.docPage} · PDF ${section.pdfPage}`
                            : `Lớp ${selectedGrade} · Trang ${section.docPage}`}
                        </span>
                      </div>

                      <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed text-slate-700">
                        {section.content.map((p, i) => (
                          <p key={i}>{p}</p>
                        ))}
                      </div>

                      {section.quote && (
                        <blockquote className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm italic text-slate-800">
                          “{section.quote}”
                        </blockquote>
                      )}

                      {(section.figures?.length || section.events?.length || section.concepts?.length) && (
                        <div className="pt-2 border-t border-slate-100 grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs text-slate-600">
                          {section.figures && section.figures.length > 0 && (
                            <div>
                              <strong className="text-slate-900">Nhân vật tiêu biểu: </strong>
                              <span>{section.figures.join(', ')}</span>
                            </div>
                          )}
                          {section.events && section.events.length > 0 && (
                            <div>
                              <strong className="text-slate-900">Sự kiện chính: </strong>
                              <span>{section.events.join('; ')}</span>
                            </div>
                          )}
                          {section.concepts && section.concepts.length > 0 && (
                            <div className="sm:col-span-2">
                              <strong className="text-slate-900">Khái niệm trọng tâm: </strong>
                              <span>{section.concepts.join(' · ')}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </section>
                  ))}
                </div>
              )}

              {innerTab === 'summary' && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-2">
                    <h3 className="font-display text-sm font-bold text-[#0f2847]">
                      Tóm tắt kiến thức cốt lõi
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-700">
                      {currentLesson.summary}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      Ý chính cần ghi nhớ
                    </h3>
                    <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
                      {currentLesson.keyTakeaways.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      Từ khoá trọng tâm
                    </h3>
                    <p className="text-sm text-slate-600">
                      {currentLesson.keywords.join(' · ')}
                    </p>
                  </div>
                </div>
              )}

              {innerTab === 'mindmap' && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-3">
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    Sơ đồ tư duy hệ thống hoá bài học
                  </h3>
                  <MindmapTree node={currentLesson.mindmap} />
                </div>
              )}

              {innerTab === 'flashcards' && (
                <div className="space-y-4">
                  {currentLesson.flashcards.length > 0 ? (
                    <>
                      <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
                        <span>
                          Thẻ {cardIndex + 1} / {currentLesson.flashcards.length}
                        </span>
                        <span>
                          Tham chiếu Trang {currentLesson.flashcards[cardIndex].docPage}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCardFlipped((prev) => !prev)}
                        className="w-full min-h-[190px] rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-6 text-center shadow-sm hover:border-[#1d4ed8] transition-all cursor-pointer flex flex-col items-center justify-center gap-3"
                      >
                        <span className="text-xs font-semibold text-[#1d4ed8]">
                          {cardFlipped ? 'Mặt sau · Đáp án / Giải thích' : 'Mặt trước · Nhấn để lật thẻ'}
                        </span>
                        <p className="font-display text-base sm:text-lg font-bold text-slate-900 max-w-lg">
                          {cardFlipped
                            ? currentLesson.flashcards[cardIndex].back
                            : currentLesson.flashcards[cardIndex].front}
                        </p>
                      </button>
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => {
                            setCardFlipped(false);
                            setCardIndex((i) =>
                              i === 0 ? currentLesson.flashcards.length - 1 : i - 1
                            );
                          }}
                          className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          ← Thẻ trước
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setCardFlipped(false);
                            setCardIndex((i) =>
                              (i + 1) % currentLesson.flashcards.length
                            );
                          }}
                          className="rounded-lg bg-[#1d4ed8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1e40af] cursor-pointer"
                        >
                          Thẻ tiếp theo →
                        </button>
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-slate-500">
                      Bài học này chưa có bộ thẻ ghi nhớ.
                    </p>
                  )}
                </div>
              )}

              {innerTab === 'notes' && (
                <div className="space-y-4">
                  <form onSubmit={handleSaveNote} className="space-y-3">
                    <label
                      htmlFor="student-lesson-note"
                      className="block text-sm font-semibold text-slate-900"
                    >
                      Ghi chú cá nhân cho bài học này
                    </label>
                    <textarea
                      id="student-lesson-note"
                      rows={3}
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="Ghi lại ý chính, mốc thời gian hoặc câu hỏi cần trao đổi trên lớp..."
                      className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                    <div className="flex items-center justify-between gap-3">
                      {noteStatus ? (
                        <span className="text-xs text-[#1d4ed8]">{noteStatus}</span>
                      ) : (
                        <span className="text-xs text-slate-500">
                          {user ? `Lưu cho ${user.fullName}` : 'Đăng nhập để lưu vào tài khoản'}
                        </span>
                      )}
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e40af] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Lưu ghi chú</span>
                      </button>
                    </div>
                  </form>

                  <div className="space-y-2.5 pt-2 border-t border-slate-100">
                    {lessonNotes.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        Chưa có ghi chú nào cho bài học này.
                      </p>
                    ) : (
                      lessonNotes.map((n) => (
                        <div
                          key={n.id}
                          className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5"
                        >
                          <div className="space-y-1">
                            <p className="text-sm text-slate-800 whitespace-pre-wrap">
                              {n.content}
                            </p>
                            <p className="text-xs text-slate-400">
                              {new Date(n.updatedAt).toLocaleString('vi-VN')}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteNote(n.id)}
                            aria-label="Xoá ghi chú"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {innerTab === 'review' && (
                <div className="space-y-3">
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    Câu hỏi củng cố theo sách giáo khoa
                  </h3>
                  <div className="space-y-2.5">
                    {currentLesson.reinforcementQuestions.map((q, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <p className="text-sm text-slate-800">
                          <strong>Câu {idx + 1}: </strong>
                          {q}
                        </p>
                        <button
                          type="button"
                          onClick={() => onAskAiContext(currentTopic.id, q)}
                          className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#1d4ed8] hover:bg-slate-100 cursor-pointer"
                        >
                          Gợi ý từ LOCAL AI
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Bottom Prev / Next */}
              <div className="flex items-center justify-between border-t border-slate-100 pt-5">
                <button
                  type="button"
                  disabled={currentLessonIdx <= 0}
                  onClick={() => {
                    const prev = gradeLessons[currentLessonIdx - 1];
                    if (prev) onSelectLesson(prev.topicId, prev.id);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Bài trước</span>
                </button>
                <span className="text-xs text-slate-500 tabular-nums">
                  {GRADE_LABELS[selectedGrade]} · Bài {currentLessonIdx + 1} / {gradeLessons.length}
                </span>
                <button
                  type="button"
                  disabled={currentLessonIdx >= gradeLessons.length - 1}
                  onClick={() => {
                    const next = gradeLessons[currentLessonIdx + 1];
                    if (next) onSelectLesson(next.topicId, next.id);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1d4ed8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1e40af] disabled:opacity-40 cursor-pointer"
                >
                  <span>Bài tiếp theo</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </article>
          </main>
        </div>
      )}

      {subTab === 'profile' && (
        <div className="space-y-6">
          {!user ? (
            <div className="edu-panel rounded-2xl p-8 text-center space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Đăng nhập để theo dõi hồ sơ học tập & thành tích
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Hệ thống lưu tiến độ từng chủ đề, điểm kiểm tra trực tuyến, lịch sử trò chơi và huy hiệu học tập theo tài khoản cá nhân.
              </p>
              <button
                type="button"
                onClick={onOpenAuth}
                className="rounded-xl bg-[#1d4ed8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1e40af] cursor-pointer"
              >
                Đăng nhập hoặc dùng tài khoản [DEMO]
              </button>
            </div>
          ) : (
            <>
              {/* Mastery per topic */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Mức độ hoàn thành theo {topics.length} chủ đề (Lớp 10 · 11 · 12)
                  </h2>
                  <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 border border-slate-200">
                    {(['all', 10, 11, 12] as const).map((g) => (
                      <button
                        key={String(g)}
                        type="button"
                        onClick={() => setProfileGradeFilter(g)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                          profileGradeFilter === g
                            ? 'bg-white text-[#0f2847] shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {g === 'all' ? 'Tất cả 3 khối' : `Lớp ${g}`}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {topicStats
                    .filter((st) =>
                      profileGradeFilter === 'all'
                        ? true
                        : getTopicGrade(st.topicId) === profileGradeFilter
                    )
                    .map((st) => {
                      const topic = topics.find((t) => t.id === st.topicId);
                      const tGrade = topic?.grade ?? getTopicGrade(st.topicId);
                      return (
                        <div
                          key={st.topicId}
                          className="rounded-xl border border-slate-200 p-4 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-slate-900">
                              Lớp {tGrade} · {topic?.code || `CĐ ${st.topicId}`}: {topic?.shortTitle}
                            </span>
                            <span className="font-mono-data text-xs font-semibold text-[#1d4ed8] tabular-nums shrink-0">
                              {st.completionPct}%
                            </span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#1d4ed8] transition-all"
                              style={{ width: `${st.completionPct}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                            <span>
                              {st.completedLessons}/{st.totalLessons} bài học
                            </span>
                            <span>
                              Tỉ lệ đúng câu hỏi:{' '}
                              {st.avgAccuracy !== null ? `${st.avgAccuracy}%` : 'Chưa làm'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Achievements & Exam History */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <Award className="h-5 w-5 text-[#1d4ed8]" />
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Thành tích học tập
                    </h2>
                  </div>
                  <div className="space-y-3">
                    {(dashboard?.achievements ?? []).map((ach) => (
                      <div
                        key={ach.id}
                        className={`rounded-xl border p-3.5 flex items-center justify-between gap-3 ${
                          ach.unlocked
                            ? 'border-emerald-200 bg-emerald-50/50'
                            : 'border-slate-200 bg-slate-50/50'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {ach.title}
                          </p>
                          <p className="text-xs text-slate-600">{ach.description}</p>
                        </div>
                        <span
                          className={`text-xs font-semibold tabular-nums shrink-0 ${
                            ach.unlocked ? 'text-emerald-700' : 'text-slate-500'
                          }`}
                        >
                          {ach.unlocked ? 'Đã đạt' : ach.progressText}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Lịch sử kiểm tra & Trò chơi
                  </h2>
                  {(dashboard?.attempts ?? []).length === 0 &&
                  (dashboard?.gameScores ?? []).length === 0 ? (
                    <p className="text-sm text-slate-500">
                      Chưa có lượt làm bài kiểm tra hoặc trò chơi nào được lưu.
                    </p>
                  ) : (
                    <div className="space-y-2.5 max-h-80 overflow-y-auto">
                      {(dashboard?.attempts ?? []).map((att) => (
                        <div
                          key={att.id}
                          className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-sm"
                        >
                          <div>
                            <p className="font-semibold text-slate-900">{att.title}</p>
                            <p className="text-xs text-slate-500">
                              {new Date(att.submittedAt).toLocaleString('vi-VN')}
                            </p>
                          </div>
                          <span className="font-mono-data font-bold text-[#1d4ed8] tabular-nums">
                            {att.score}/10
                          </span>
                        </div>
                      ))}
                      {(dashboard?.gameScores ?? []).map((gs) => (
                        <div
                          key={gs.id}
                          className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm"
                        >
                          <div>
                            <p className="font-semibold text-slate-900">{gs.gameName}</p>
                            <p className="text-xs text-slate-500">
                              Trò chơi · {new Date(gs.playedAt).toLocaleString('vi-VN')}
                            </p>
                          </div>
                          <span className="font-mono-data font-bold text-[#1d4ed8] tabular-nums">
                            {gs.score}/{gs.maxScore}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {subTab === 'classroom' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Tham gia tương tác lớp học
            </h2>
            <p className="text-xs text-slate-600">
              Nhập mã phiên tương tác do giáo viên cung cấp (ví dụ mã mẫu trên lớp: <strong>DN11A1</strong>) để gửi ý kiến hoặc bình chọn trực tiếp.
            </p>
            <form onSubmit={handleSubmitClassroom} className="space-y-3">
              <div>
                <label htmlFor="stu-class-code" className="block text-xs font-semibold text-slate-700 mb-1">
                  Mã lớp / Phiên học
                </label>
                <input
                  id="stu-class-code"
                  type="text"
                  value={classCodeInput}
                  onChange={(e) => setClassCodeInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm uppercase font-mono-data"
                />
              </div>
              <div>
                <label htmlFor="stu-class-reply" className="block text-xs font-semibold text-slate-700 mb-1">
                  Câu trả lời / Ý kiến của em
                </label>
                <textarea
                  id="stu-class-reply"
                  rows={3}
                  value={classReply}
                  onChange={(e) => setClassReply(e.target.value)}
                  placeholder="Nhập ý kiến thảo luận theo yêu cầu của giáo viên..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              {classMsg && (
                <p className="text-xs font-medium text-[#1d4ed8]">{classMsg}</p>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e40af] cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Gửi phản hồi</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Các phiên tương tác đang mở
            </h2>
            <div className="space-y-3">
              {sessions.map((s) => (
                <div key={s.id} className="rounded-xl border border-slate-200 p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-slate-900">
                      {s.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => setClassCodeInput(s.code)}
                      className="font-mono-data rounded-md bg-slate-100 px-2.5 py-1 text-xs font-bold text-[#1d4ed8] hover:bg-blue-50 cursor-pointer"
                    >
                      Mã: {s.code}
                    </button>
                  </div>
                  <p className="text-sm text-slate-700">{s.prompt}</p>
                  {s.options.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {s.options.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setClassCodeInput(s.code);
                            setClassReply(opt);
                          }}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-[#0f2847] hover:bg-slate-100 cursor-pointer"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="pt-2 border-t border-slate-100 text-xs text-slate-500">
                    {s.responses.length} phản hồi đã gửi
                    {s.responses.slice(0, 3).map((r) => (
                      <div key={r.id} className="mt-1 text-slate-700">
                        <strong>{r.studentName}:</strong> {r.responseText}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
