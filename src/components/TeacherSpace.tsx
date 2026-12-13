import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  Layers,
  Maximize2,
  Plus,
  Presentation,
  Printer,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { getTopicGrade } from '../data/curriculum';
import type {
  CognitiveLevel,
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
  type ClassroomSession,
  type TeacherOverviewResponse,
} from '../utils/api';

interface TeacherSpaceProps {
  topics: Topic[];
  user: User | null;
  onOpenAuth: () => void;
  onQuestionsChanged: () => Promise<void>;
}

interface SlideDraft {
  slideNumber: number;
  title: string;
  bullets: string[];
  visualSuggestion: string;
  speakerNotes: string;
}

export function TeacherSpace({
  topics,
  user,
  onOpenAuth,
  onQuestionsChanged,
}: TeacherSpaceProps) {
  const [tab, setTab] = useState<'lesson' | 'slides' | 'questions' | 'classroom' | 'analytics'>('lesson');
  const [overview, setOverview] = useState<TeacherOverviewResponse | null>(null);
  const [sessions, setSessions] = useState<ClassroomSession[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Lesson planner state
  const [lpTopic, setLpTopic] = useState(1);
  const [lpTitle, setLpTitle] = useState('Truyền thống yêu nước và cách mạng đất Quảng (1858–1945)');
  const [lpDuration, setLpDuration] = useState(45);
  const [lpNotes, setLpNotes] = useState('Tích hợp hoạt động nhóm đọc tư liệu và trả lời nhanh.');
  const [lpDraft, setLpDraft] = useState('');
  const [lpLoading, setLpLoading] = useState(false);

  // Slides state
  const [slTopic, setSlTopic] = useState(4);
  const [slTitle, setSlTitle] = useState('Nghệ thuật Tuồng đất Quảng – Di sản văn hoá phi vật thể');
  const [slCount, setSlCount] = useState(6);
  const [slStyle, setSlStyle] = useState('Sư phạm hiện đại – Blue Sky');
  const [slides, setSlides] = useState<SlideDraft[]>([]);
  const [slLoading, setSlLoading] = useState(false);
  const [presentIdx, setPresentIdx] = useState<number | null>(null);

  // AI Question generator state
  const [qTopic, setQTopic] = useState(1);
  const [qType, setQType] = useState<QuestionType>('multiple_choice');
  const [qLevel, setQLevel] = useState<CognitiveLevel>('thong_hieu');
  const [qCount, setQCount] = useState(3);
  const [qLoading, setQLoading] = useState(false);
  const [editedPending, setEditedPending] = useState<
    Record<string, { prompt: string; correctAnswer: string; explanation: string }>
  >({});

  // Classroom session & exam creator state
  const [csTitle, setCsTitle] = useState('Thảo luận nhanh trên lớp');
  const [csPrompt, setCsPrompt] = useState('Vì sao Nguyễn Tri Phương chọn chiến thuật “vườn không nhà trống” tại mặt trận Đà Nẵng 1858?');
  const [csCode, setCsCode] = useState('');
  const [csOptions, setCsOptions] = useState('Cô lập địch và bảo toàn lực lượng, Phục kích đường biển, Cả hai ý trên');

  const [exTitle, setExTitle] = useState('Kiểm tra 15 phút – Chủ đề 1');
  const [exClassId, setExClassId] = useState('CLS-11A1');
  const [exTopic, setExTopic] = useState<number | 'all'>(1);
  const [exCount, setExCount] = useState(8);
  const [exDuration, setExDuration] = useState(15);

  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';

  const loadTeacherData = useCallback(async () => {
    if (!isTeacher) return;
    try {
      const [ov, cls] = await Promise.all([
        apiRequest<TeacherOverviewResponse>('/api/teacher/overview'),
        apiRequest<{ sessions: ClassroomSession[] }>('/api/classroom/sessions'),
      ]);
      setOverview(ov);
      setSessions(cls.sessions);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể tải dữ liệu giáo viên.');
    }
  }, [isTeacher]);

  useEffect(() => {
    loadTeacherData();
  }, [loadTeacherData]);

  if (!isTeacher) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="edu-panel rounded-2xl p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Không gian Giáo viên THPT
          </h1>
          <p className="text-sm text-slate-600">
            Khu vực này dành cho Giáo viên và Quản trị viên để soạn giáo án AI, tạo slide trình chiếu, duyệt câu hỏi kiểm tra, tổ chức tương tác lớp học và xem báo cáo kết quả học sinh. Thầy/cô có thể đăng nhập hoặc chọn thẻ <strong>Đăng ký Giáo viên</strong> ngay trong cửa sổ tài khoản.
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="rounded-xl bg-[#1d4ed8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1e40af] cursor-pointer"
          >
            Đăng nhập / Đăng ký Giáo viên (hoặc [DEMO] Giáo viên)
          </button>
        </div>
      </div>
    );
  }

  const handleGenerateLessonPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    setLpLoading(true);
    try {
      const res = await apiRequest<{ plan: string }>('/api/teacher/ai/lesson-plan', {
        method: 'POST',
        body: JSON.stringify({
          topicId: lpTopic,
          lessonTitle: lpTitle,
          durationMinutes: lpDuration,
          focusNotes: lpNotes,
        }),
      });
      setLpDraft(res.plan);
      setStatusMsg('Đã tạo bản nháp kế hoạch bài dạy. Thầy/cô có thể chỉnh sửa trực tiếp trước khi lưu.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể tạo giáo án AI.');
    } finally {
      setLpLoading(false);
    }
  };

  const handleSaveActivity = async (activityType: string, topicId: number, title: string, content: unknown) => {
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await apiRequest('/api/teacher/activities', {
        method: 'POST',
        body: JSON.stringify({ activityType, topicId, title, content }),
      });
      setStatusMsg(`Đã lưu "${title}" vào kho học liệu giảng dạy.`);
      await loadTeacherData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể lưu nội dung.');
    }
  };

  const handleGenerateSlides = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    setSlLoading(true);
    try {
      const res = await apiRequest<{ slides: SlideDraft[] }>('/api/teacher/ai/slides', {
        method: 'POST',
        body: JSON.stringify({
          topicId: slTopic,
          title: slTitle,
          slideCount: slCount,
          style: slStyle,
        }),
      });
      setSlides(res.slides);
      setStatusMsg('Đã tạo dàn ý slide. Thầy/cô có thể chỉnh sửa nội dung từng slide trước khi trình chiếu.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể tạo slide AI.');
    } finally {
      setSlLoading(false);
    }
  };

  const handleGenerateQuestions = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    setQLoading(true);
    try {
      const res = await apiRequest<{ questions: Question[] }>('/api/teacher/ai/questions', {
        method: 'POST',
        body: JSON.stringify({
          topicId: qTopic,
          type: qType,
          level: qLevel,
          count: qCount,
        }),
      });
      setStatusMsg(`Đã sinh ${res.questions.length} câu hỏi nháp. Vui lòng kiểm tra, chỉnh sửa và duyệt trước khi đưa vào ngân hàng chính thức.`);
      await loadTeacherData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể sinh câu hỏi AI.');
    } finally {
      setQLoading(false);
    }
  };

  const handleApproveQuestion = async (q: Question) => {
    setErrorMsg(null);
    setStatusMsg(null);
    const edited = editedPending[q.id];
    try {
      await apiRequest(`/api/teacher/questions/${q.id}/approve`, {
        method: 'POST',
        body: JSON.stringify({
          prompt: edited?.prompt ?? q.prompt,
          correctAnswer: edited?.correctAnswer ?? q.correctAnswer,
          explanation: edited?.explanation ?? q.explanation,
        }),
      });
      setStatusMsg('Đã duyệt câu hỏi vào ngân hàng chính thức.');
      await Promise.all([loadTeacherData(), onQuestionsChanged()]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể phê duyệt câu hỏi.');
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await apiRequest(`/api/teacher/questions/${id}`, { method: 'DELETE' });
      setStatusMsg('Đã xoá câu hỏi khỏi hàng chờ.');
      await Promise.all([loadTeacherData(), onQuestionsChanged()]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể xoá câu hỏi.');
    }
  };

  const handleCreateClassroom = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      const opts = csOptions
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await apiRequest<{ code: string }>('/api/teacher/classroom', {
        method: 'POST',
        body: JSON.stringify({
          title: csTitle,
          prompt: csPrompt,
          mode: opts.length > 0 ? 'poll' : 'live_question',
          options: opts,
          code: csCode || undefined,
        }),
      });
      setStatusMsg(`Đã mở phiên tương tác lớp học với mã: ${res.code}`);
      await loadTeacherData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể tạo phiên lớp học.');
    }
  };

  const handleAssignExam = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      const res = await apiRequest<{ title: string; questionCount: number }>(
        '/api/teacher/exams',
        {
          method: 'POST',
          body: JSON.stringify({
            title: exTitle,
            classId: exClassId,
            topicId: exTopic === 'all' ? null : exTopic,
            durationMinutes: exDuration,
            questionCount: exCount,
          }),
        }
      );
      setStatusMsg(`Đã giao bài kiểm tra "${res.title}" (${res.questionCount} câu).`);
      await loadTeacherData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể giao bài kiểm tra.');
    }
  };

  const downloadTextFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportReportCsv = () => {
    if (!overview) return;
    const header = 'HoTen,Email,Lop,BaiDaHoc,TongBai,TiLeHoanThanh%,DiemTB,SoLuotKiemTra\n';
    const rows = overview.students
      .map(
        (s) =>
          `"${s.fullName}","${s.email}","${s.className || ''}",${s.completedLessons},${s.totalLessons},${s.completionPct},${s.avgScore ?? ''},${s.examCount}`
      )
      .join('\n');
    downloadTextFile('bao-cao-gddp-danang-thpt.csv', '\uFEFF' + header + rows);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="edu-panel rounded-2xl p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between no-print">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Không gian Giáo viên · LOCAL EDU AI+
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Soạn giáo án, tạo slide trình chiếu, kiểm duyệt câu hỏi AI và quản lý lớp học.
          </p>
        </div>

        <div className="flex flex-nowrap overflow-x-auto gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
          {[
            { id: 'lesson' as const, label: 'Giáo án AI', icon: FileText },
            { id: 'slides' as const, label: 'Slide & Trình chiếu', icon: Presentation },
            { id: 'questions' as const, label: 'Câu hỏi AI', icon: Sparkles },
            { id: 'classroom' as const, label: 'Lớp học', icon: Users },
            { id: 'analytics' as const, label: 'Thống kê', icon: Layers },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === t.id
                    ? 'bg-white text-[#0f2847] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 no-print">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 no-print">
          {errorMsg}
        </div>
      )}

      {/* TAB 1: AI LESSON PLANNER */}
      {tab === 'lesson' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleGenerateLessonPlan}
            className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 space-y-4 h-fit no-print"
          >
            <h2 className="font-display text-lg font-bold text-slate-900">
              Thông số Kế hoạch bài dạy
            </h2>
            <div>
              <label htmlFor="lp-topic" className="block text-xs font-semibold text-slate-700 mb-1">
                Chủ đề (Lớp 10 · 11 · 12)
              </label>
              <select
                id="lp-topic"
                value={lpTopic}
                onChange={(e) => {
                  const id = Number(e.target.value);
                  setLpTopic(id);
                  const found = topics.find((t) => t.id === id);
                  if (found) setLpTitle(found.title);
                }}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                {topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {TOPIC_LABELS_SHORT[t.id] || `Lớp ${t.grade ?? getTopicGrade(t.id)} · CĐ ${t.id}: ${t.shortTitle}`}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="lp-title" className="block text-xs font-semibold text-slate-700 mb-1">
                Tên bài dạy
              </label>
              <input
                id="lp-title"
                type="text"
                required
                value={lpTitle}
                onChange={(e) => setLpTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="lp-dur" className="block text-xs font-semibold text-slate-700 mb-1">
                Thời lượng (phút)
              </label>
              <input
                id="lp-dur"
                type="number"
                min={15}
                max={180}
                value={lpDuration}
                onChange={(e) => setLpDuration(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="lp-notes" className="block text-xs font-semibold text-slate-700 mb-1">
                Trọng tâm phương pháp
              </label>
              <textarea
                id="lp-notes"
                rows={3}
                value={lpNotes}
                onChange={(e) => setLpNotes(e.target.value)}
                className="w-full rounded-lg border border-slate-200 p-3 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={lpLoading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1d4ed8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1e40af] disabled:opacity-60 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>{lpLoading ? 'Đang soạn giáo án...' : 'Soạn giáo án bằng AI'}</span>
            </button>
          </form>

          <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 no-print">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Xem trước & Chỉnh sửa giáo án
              </h2>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!lpDraft}
                  onClick={() => handleSaveActivity('lesson_plan', lpTopic, lpTitle, { markdown: lpDraft })}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
                >
                  Lưu giáo án
                </button>
                <button
                  type="button"
                  disabled={!lpDraft}
                  onClick={() => downloadTextFile(`giao-an-cd${lpTopic}.md`, lpDraft)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Xuất Markdown</span>
                </button>
                <button
                  type="button"
                  disabled={!lpDraft}
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>In / PDF</span>
                </button>
              </div>
            </div>
            <textarea
              rows={18}
              value={lpDraft}
              onChange={(e) => setLpDraft(e.target.value)}
              placeholder="Nội dung giáo án AI tạo theo Công văn 5512 sẽ hiển thị tại đây để thầy/cô chỉnh sửa trước khi sử dụng..."
              className="w-full rounded-xl border border-slate-200 p-4 text-sm leading-relaxed font-sans"
            />
          </div>
        </div>
      )}

      {/* TAB 2: SLIDE CREATOR & PRESENTER */}
      {tab === 'slides' && (
        <div className="space-y-6">
          <form
            onSubmit={handleGenerateSlides}
            className="rounded-2xl border border-slate-200 bg-white p-5 grid grid-cols-1 gap-4 md:grid-cols-12 items-end"
          >
            <div className="md:col-span-3">
              <label htmlFor="sl-topic" className="block text-xs font-semibold text-slate-700 mb-1">
                Chủ đề (Lớp 10 · 11 · 12)
              </label>
              <select
                id="sl-topic"
                value={slTopic}
                onChange={(e) => {
                  const id = Number(e.target.value);
                  setSlTopic(id);
                  const found = topics.find((t) => t.id === id);
                  if (found) setSlTitle(found.title);
                }}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                {topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {TOPIC_LABELS_SHORT[t.id] || `Lớp ${t.grade ?? getTopicGrade(t.id)} · CĐ ${t.id}: ${t.shortTitle}`}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-4">
              <label htmlFor="sl-title" className="block text-xs font-semibold text-slate-700 mb-1">
                Tiêu đề bộ slide
              </label>
              <input
                id="sl-title"
                type="text"
                required
                value={slTitle}
                onChange={(e) => setSlTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="sl-count" className="block text-xs font-semibold text-slate-700 mb-1">
                Số slide (4–15)
              </label>
              <input
                id="sl-count"
                type="number"
                min={4}
                max={15}
                value={slCount}
                onChange={(e) => setSlCount(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="md:col-span-3 flex gap-2">
              <button
                type="submit"
                disabled={slLoading}
                className="flex-1 rounded-xl bg-[#1d4ed8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1e40af] disabled:opacity-60 cursor-pointer"
              >
                {slLoading ? 'Đang tạo...' : 'Tạo Slide AI'}
              </button>
              {slides.length > 0 && (
                <button
                  type="button"
                  onClick={() => setPresentIdx(0)}
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  <Maximize2 className="h-4 w-4" />
                  <span>Trình chiếu</span>
                </button>
              )}
            </div>
          </form>

          {slides.length > 0 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600">
                  {slides.length} slide (có thể sửa trực tiếp tiêu đề, nội dung và ghi chú diễn giảng)
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleSaveActivity('slide_deck', slTopic, slTitle, slides)}
                    className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    Lưu bộ slide
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadTextFile(
                        `slides-cd${slTopic}.md`,
                        slides
                          .map(
                            (s) =>
                              `# Slide ${s.slideNumber}: ${s.title}\n${s.bullets.map((b) => `- ${b}`).join('\n')}\n> Hình ảnh gợi ý: ${s.visualSuggestion}\n> Lời giảng: ${s.speakerNotes}\n`
                          )
                          .join('\n---\n')
                      )
                    }
                    className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Tải kịch bản Slide
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {slides.map((s, idx) => (
                  <div
                    key={s.slideNumber}
                    className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#1d4ed8]">
                        Slide {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => setPresentIdx(idx)}
                        className="text-xs font-semibold text-[#1d4ed8] hover:underline cursor-pointer"
                      >
                        Trình chiếu từ đây
                      </button>
                    </div>
                    <input
                      type="text"
                      value={s.title}
                      onChange={(e) => {
                        const next = [...slides];
                        next[idx] = { ...s, title: e.target.value };
                        setSlides(next);
                      }}
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 font-display text-sm font-bold"
                    />
                    <textarea
                      rows={4}
                      value={s.bullets.join('\n')}
                      onChange={(e) => {
                        const next = [...slides];
                        next[idx] = {
                          ...s,
                          bullets: e.target.value.split('\n'),
                        };
                        setSlides(next);
                      }}
                      className="w-full rounded-lg border border-slate-200 p-2.5 text-xs"
                    />
                    <p className="text-[11px] text-slate-500">
                      <strong>Gợi ý trực quan:</strong> {s.visualSuggestion}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Fullscreen Presenter Modal */}
      {presentIdx !== null && slides[presentIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-gradient-to-br from-[#0f2847] via-[#13315c] to-[#091b33] p-8 sm:p-14 text-white"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-200">
              {slTitle} · Slide {presentIdx + 1}/{slides.length}
            </span>
            <button
              type="button"
              onClick={() => setPresentIdx(null)}
              className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/20 cursor-pointer"
            >
              <X className="h-4 w-4" />
              <span>Thoát trình chiếu</span>
            </button>
          </div>

          <div className="mx-auto max-w-4xl w-full space-y-6">
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold leading-tight">
              {slides[presentIdx].title}
            </h2>
            <ul className="space-y-3 text-lg sm:text-2xl text-slate-100 list-disc pl-6">
              {slides[presentIdx].bullets.filter(Boolean).map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
            <p className="text-sm text-blue-200 pt-4 border-t border-white/15">
              Ghi chú giáo viên: {slides[presentIdx].speakerNotes}
            </p>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              disabled={presentIdx === 0}
              onClick={() => setPresentIdx((i) => (i !== null && i > 0 ? i - 1 : 0))}
              className="rounded-xl bg-white/15 px-5 py-2.5 text-sm font-semibold disabled:opacity-40 cursor-pointer"
            >
              ← Slide trước
            </button>
            <button
              type="button"
              disabled={presentIdx >= slides.length - 1}
              onClick={() =>
                setPresentIdx((i) =>
                  i !== null && i < slides.length - 1 ? i + 1 : i
                )
              }
              className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-[#0f2847] disabled:opacity-40 cursor-pointer"
            >
              Slide tiếp theo →
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: AI QUESTION GENERATOR & MODERATION */}
      {tab === 'questions' && (
        <div className="space-y-6">
          <form
            onSubmit={handleGenerateQuestions}
            className="rounded-2xl border border-slate-200 bg-white p-5 grid grid-cols-1 gap-4 sm:grid-cols-5 items-end"
          >
            <div>
              <label htmlFor="qg-topic" className="block text-xs font-semibold text-slate-700 mb-1">
                Chủ đề (L10–12)
              </label>
              <select
                id="qg-topic"
                value={qTopic}
                onChange={(e) => setQTopic(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                {topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {TOPIC_LABELS_SHORT[t.id] || `Lớp ${t.grade ?? getTopicGrade(t.id)} · Chủ đề ${t.id}`}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="qg-type" className="block text-xs font-semibold text-slate-700 mb-1">
                Dạng câu hỏi
              </label>
              <select
                id="qg-type"
                value={qType}
                onChange={(e) => setQType(e.target.value as QuestionType)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                {Object.entries(QUESTION_TYPE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="qg-level" className="block text-xs font-semibold text-slate-700 mb-1">
                Mức độ
              </label>
              <select
                id="qg-level"
                value={qLevel}
                onChange={(e) => setQLevel(e.target.value as CognitiveLevel)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                {Object.entries(COGNITIVE_LEVEL_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="qg-count" className="block text-xs font-semibold text-slate-700 mb-1">
                Số lượng (1–8)
              </label>
              <input
                id="qg-count"
                type="number"
                min={1}
                max={8}
                value={qCount}
                onChange={(e) => setQCount(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={qLoading}
              className="rounded-xl bg-[#1d4ed8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1e40af] disabled:opacity-60 cursor-pointer"
            >
              {qLoading ? 'Đang sinh...' : 'Sinh câu hỏi AI'}
            </button>
          </form>

          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Câu hỏi AI chờ xem trước, chỉnh sửa & phê duyệt ({overview?.pendingQuestions.length ?? 0})
            </h2>
            {(overview?.pendingQuestions ?? []).length === 0 ? (
              <p className="text-sm text-slate-500">
                Hiện chưa có câu hỏi nháp chờ duyệt. Thầy/cô hãy nhấn “Sinh câu hỏi AI” để tạo câu hỏi mới.
              </p>
            ) : (
              overview!.pendingQuestions.map((q) => {
                const edit = editedPending[q.id] ?? {
                  prompt: q.prompt,
                  correctAnswer: q.correctAnswer,
                  explanation: q.explanation,
                };
                return (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-amber-200 bg-white p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>
                        {GRADE_LABELS[q.grade ?? getTopicGrade(q.topicId)]} · {TOPIC_LABELS_SHORT[q.topicId] || `Chủ đề ${q.topicId}`} · {QUESTION_TYPE_LABELS[q.type]} · Trang {q.docPage}
                      </span>
                      <span className="font-semibold text-amber-700">Chờ duyệt</span>
                    </div>
                    <input
                      type="text"
                      value={edit.prompt}
                      onChange={(e) =>
                        setEditedPending((prev) => ({
                          ...prev,
                          [q.id]: { ...edit, prompt: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold"
                    />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={edit.correctAnswer}
                        onChange={(e) =>
                          setEditedPending((prev) => ({
                            ...prev,
                            [q.id]: { ...edit, correctAnswer: e.target.value },
                          }))
                        }
                        placeholder="Đáp án đúng"
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={edit.explanation}
                        onChange={(e) =>
                          setEditedPending((prev) => ({
                            ...prev,
                            [q.id]: { ...edit, explanation: e.target.value },
                          }))
                        }
                        placeholder="Giải thích theo PDF"
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleApproveQuestion(q)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Duyệt vào ngân hàng đề</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteQuestion(q.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Xoá</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 4: CLASSROOM INTERACTION & ASSIGN EXAM */}
      {tab === 'classroom' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-6">
            <form
              onSubmit={handleCreateClassroom}
              className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3.5"
            >
              <h2 className="font-display text-lg font-bold text-slate-900">
                Mở phiên tương tác lớp học (Bình chọn / Hỏi đáp)
              </h2>
              <input
                type="text"
                required
                value={csTitle}
                onChange={(e) => setCsTitle(e.target.value)}
                placeholder="Tiêu đề hoạt động"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                required
                value={csPrompt}
                onChange={(e) => setCsPrompt(e.target.value)}
                placeholder="Câu hỏi giao cho học sinh..."
                className="w-full rounded-lg border border-slate-200 p-3 text-sm"
              />
              <input
                type="text"
                value={csOptions}
                onChange={(e) => setCsOptions(e.target.value)}
                placeholder="Lựa chọn bình chọn (ngăn cách bằng dấu phẩy, có thể để trống)"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={csCode}
                onChange={(e) => setCsCode(e.target.value)}
                placeholder="Mã phiên tuỳ chọn (để trống để tự sinh mã)"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs uppercase"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Tạo phiên tương tác</span>
              </button>
            </form>

            <form
              onSubmit={handleAssignExam}
              className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3.5"
            >
              <h2 className="font-display text-lg font-bold text-slate-900">
                Giao đề kiểm tra trực tuyến theo lớp
              </h2>
              <input
                type="text"
                required
                value={exTitle}
                onChange={(e) => setExTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ex-assign-class" className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Lớp nhận đề
                  </label>
                  <select
                    id="ex-assign-class"
                    value={exClassId}
                    onChange={(e) => setExClassId(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
                  >
                    {(overview?.classes?.length
                      ? overview.classes
                      : [
                          { id: 'CLS-10A1', name: 'Lớp 10A1', code: 'GD10-A1' },
                          { id: 'CLS-11A1', name: 'Lớp 11A1', code: 'GD11-A1' },
                          { id: 'CLS-12A1', name: 'Lớp 12A1', code: 'GD12-A1' },
                        ]
                    ).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="ex-assign-topic" className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Chủ đề kiểm tra
                  </label>
                  <select
                    id="ex-assign-topic"
                    value={exTopic}
                    onChange={(e) =>
                      setExTopic(e.target.value === 'all' ? 'all' : Number(e.target.value))
                    }
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
                  >
                    <option value="all">Tổng hợp</option>
                    {topics.map((t) => (
                      <option key={t.id} value={t.id}>
                        {TOPIC_LABELS_SHORT[t.id] || `Chủ đề ${t.id}`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ex-assign-count" className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Số câu hỏi
                  </label>
                  <input
                    id="ex-assign-count"
                    type="number"
                    min={3}
                    max={30}
                    value={exCount}
                    onChange={(e) => setExCount(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="ex-assign-dur" className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Thời gian (phút)
                  </label>
                  <input
                    id="ex-assign-dur"
                    type="number"
                    min={5}
                    max={90}
                    value={exDuration}
                    onChange={(e) => setExDuration(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Giao đề kiểm tra
              </button>
            </form>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Phiên tương tác & Phản hồi học sinh
            </h2>
            <div className="space-y-3 max-h-[540px] overflow-y-auto">
              {sessions.map((s) => (
                <div key={s.id} className="rounded-xl border border-slate-200 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">{s.title}</span>
                    <span className="font-mono-data text-xs font-bold text-[#1d4ed8]">
                      Mã: {s.code}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700">{s.prompt}</p>
                  <div className="pt-2 border-t border-slate-100 space-y-1 text-xs">
                    <p className="font-semibold text-slate-600">
                      Phản hồi ({s.responses.length}):
                    </p>
                    {s.responses.map((r) => (
                      <div key={r.id} className="text-slate-700">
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

      {/* TAB 5: ANALYTICS & EXPORT */}
      {tab === 'analytics' && overview && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Bảng theo dõi tiến độ & Điểm số học sinh
              </h2>
              <button
                type="button"
                onClick={handleExportReportCsv}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e40af] cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>Xuất báo cáo CSV</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs text-slate-500">
                  <tr>
                    <th className="py-2.5 pr-4">Học sinh</th>
                    <th className="py-2.5 pr-4">Lớp</th>
                    <th className="py-2.5 pr-4">Bài hoàn thành</th>
                    <th className="py-2.5 pr-4">Điểm TB</th>
                    <th className="py-2.5">Số bài kiểm tra</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {overview.students.map((stu) => (
                    <tr key={stu.id}>
                      <td className="py-3 pr-4 font-semibold text-slate-900">
                        {stu.fullName} {stu.isDemo ? '[DEMO]' : ''}
                      </td>
                      <td className="py-3 pr-4 text-slate-600">{stu.className || '—'}</td>
                      <td className="py-3 pr-4 text-[#0f2847] font-medium">
                        {stu.completedLessons}/{stu.totalLessons} ({stu.completionPct}%)
                      </td>
                      <td className="py-3 pr-4 font-mono-data">
                        {stu.avgScore !== null ? `${stu.avgScore}/10` : 'Chưa có'}
                      </td>
                      <td className="py-3 font-mono-data">{stu.examCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                Câu hỏi học sinh hay trả lời sai
              </h3>
              {overview.commonMistakes.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Chưa có dữ liệu thống kê lỗi sai từ bài kiểm tra.
                </p>
              ) : (
                overview.commonMistakes.map((m) => (
                  <div key={m.questionId} className="rounded-xl border border-slate-200 p-3 text-xs space-y-1">
                    <div className="font-semibold text-red-700 tabular-nums">
                      {TOPIC_LABELS_SHORT[m.topicId] || `Chủ đề ${m.topicId}`} · {m.count} lượt sai
                    </div>
                    <p className="text-slate-800">{m.prompt}</p>
                  </div>
                ))
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                Học liệu giảng dạy đã lưu ({overview.activities.length})
              </h3>
              {overview.activities.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Thầy/cô chưa lưu giáo án hoặc bộ slide nào.
                </p>
              ) : (
                overview.activities.map((act) => (
                  <div key={act.id} className="rounded-xl border border-slate-200 p-3 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{act.title}</p>
                      <p className="text-slate-500">
                        {TOPIC_LABELS_SHORT[act.topicId] || `Chủ đề ${act.topicId}`} · {act.activityType}
                      </p>
                    </div>
                    <span className="text-slate-400">
                      {new Date(act.updatedAt).toLocaleDateString('vi-VN')}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
