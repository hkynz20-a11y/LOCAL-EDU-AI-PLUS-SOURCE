import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Send,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import { getTopicGrade } from '../data/curriculum';
import type { GradeLevel, Topic, User } from '../types/edu';
import {
  apiRequest,
  GRADE_LABELS,
  TOPIC_LABELS_SHORT,
  type AiChatResponse,
  type AiCitation,
} from '../utils/api';

interface LocalAiHubProps {
  topics: Topic[];
  user: User | null;
  initialTopicId?: number;
  initialPrompt?: string;
  onJumpToLesson?: (topicId: number) => void;
}

interface ChatItem {
  id: string;
  role: 'user' | 'assistant';
  message: string;
  citations?: AiCitation[];
  topicId?: number;
  createdAt?: string;
}

const SUGGESTED_PROMPTS: Array<{ grade: GradeLevel; text: string }> = [
  {
    grade: 10,
    text: 'Phân tích lợi thế vị trí địa lí của thành phố Đà Nẵng trên tuyến Hành lang kinh tế Đông – Tây.',
  },
  {
    grade: 10,
    text: 'Trình bày giá trị văn hoá của làng nghề nước mắm Nam Ô và điêu khắc đá mỹ nghệ Non Nước ở Đà Nẵng.',
  },
  {
    grade: 10,
    text: 'Giải thích vì sao bán đảo Sơn Trà được xem là “lá phổi xanh” và nơi bảo tồn Voọc chà vá chân nâu.',
  },
  {
    grade: 11,
    text: 'Trình bày diễn biến và ý nghĩa cuộc chiến đấu bảo vệ Đà Nẵng năm 1858–1860 dưới sự chỉ huy của Nguyễn Tri Phương.',
  },
  {
    grade: 11,
    text: 'Nghệ thuật hoá trang Tuồng đất Quảng dùng những màu sắc chủ đạo nào và có ý nghĩa gì?',
  },
  {
    grade: 11,
    text: 'Nội dung cốt lõi của chương trình “5 Không, 3 Có, 4 An” ở thành phố Đà Nẵng là gì?',
  },
  {
    grade: 12,
    text: 'Trình bày công lao khẩn hoang, đào kênh Thoại Hà và kênh Vĩnh Tế của danh thần Thoại Ngọc Hầu (Nguyễn Văn Thoại).',
  },
  {
    grade: 12,
    text: 'Phân tích quá trình đô thị hoá ở thành phố Đà Nẵng từ sau năm 1997 đến nay và những thành tựu nổi bật.',
  },
  {
    grade: 12,
    text: 'Định hướng lựa chọn nghề nghiệp phù hợp với nhu cầu nhân lực công nghệ cao, du lịch và logistics tại Đà Nẵng là gì?',
  },
];

export function LocalAiHub({
  topics,
  user,
  initialTopicId,
  initialPrompt,
  onJumpToLesson,
}: LocalAiHubProps) {
  const [mode, setMode] = useState<'chat' | 'voice'>('chat');
  const [grade, setGrade] = useState<GradeLevel | 'all'>(
    initialTopicId ? getTopicGrade(initialTopicId) : 'all'
  );
  const [topicId, setTopicId] = useState<number | 'all'>(initialTopicId ?? 'all');
  const [input, setInput] = useState(initialPrompt ?? '');
  const [messages, setMessages] = useState<ChatItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [failedQuestion, setFailedQuestion] = useState<{ q: string; isVoice: boolean } | null>(null);

  // Voice state
  const [listening, setListening] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [voiceAnswer, setVoiceAnswer] = useState<string>('');
  const [voiceCitations, setVoiceCitations] = useState<AiCitation[]>([]);
  const [speakingState, setSpeakingState] = useState<'idle' | 'speaking' | 'paused'>('idle');
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (initialTopicId) {
      setGrade(getTopicGrade(initialTopicId));
      setTopicId(initialTopicId);
    }
  }, [initialTopicId]);

  const visibleTopics =
    grade === 'all'
      ? topics
      : topics.filter((t) => (t.grade ?? getTopicGrade(t.id)) === grade);

  const visiblePrompts =
    grade === 'all'
      ? [
          SUGGESTED_PROMPTS[0],
          SUGGESTED_PROMPTS[1],
          SUGGESTED_PROMPTS[3],
          SUGGESTED_PROMPTS[4],
          SUGGESTED_PROMPTS[6],
          SUGGESTED_PROMPTS[7],
        ]
      : SUGGESTED_PROMPTS.filter((p) => p.grade === grade);

  useEffect(() => {
    if (initialPrompt) setInput(initialPrompt);
  }, [initialPrompt]);

  useEffect(() => {
    if (!user) return;
    apiRequest<{ messages: ChatItem[] }>('/api/ai/history')
      .then((data) => setMessages(data.messages))
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const sendQuestion = async (questionText: string, isVoice = false) => {
    const q = questionText.trim();
    if (!q || loading) return;
    setError(null);
    setFailedQuestion(null);
    setLoading(true);

    const userMsg: ChatItem = {
      id: `local-u-${Date.now()}`,
      role: 'user',
      message: q,
      topicId: topicId === 'all' ? undefined : topicId,
    };

    if (!isVoice) {
      setMessages((prev) => [...prev, userMsg]);
      setInput('');
    }

    try {
      const historyPayload = messages.slice(-6).map((m) => ({
        role: m.role,
        message: m.message,
      }));
      const res = await apiRequest<AiChatResponse>('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({
          question: q,
          grade,
          topicId: topicId === 'all' ? undefined : topicId,
          history: historyPayload,
        }),
      });

      const aiMsg: ChatItem = {
        id: `local-a-${Date.now()}`,
        role: 'assistant',
        message: res.answer,
        citations: res.citations,
      };
      setMessages((prev) => (isVoice ? [...prev, userMsg, aiMsg] : [...prev, aiMsg]));

      if (isVoice) {
        setVoiceAnswer(res.answer);
        setVoiceCitations(res.citations);
        speakVietnamese(res.answer);
      }
    } catch (err) {
      if (!isVoice) {
        setMessages((prev) => prev.filter((m) => m.id !== userMsg.id));
        setInput(q);
      }
      setFailedQuestion({ q, isVoice });
      setError(
        err instanceof Error
          ? err.message
          : 'Không thể kết nối LOCAL AI. Vui lòng thử lại sau.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = async () => {
    setMessages([]);
    if (user) {
      await apiRequest('/api/ai/history', { method: 'DELETE' }).catch(() => {});
    }
  };

  const speakVietnamese = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setVoiceNotice('Trình duyệt hiện tại chưa hỗ trợ đọc giọng nói (SpeechSynthesis).');
      return;
    }
    window.speechSynthesis.cancel();
    const cleaned = text.replace(/[*#_`]/g, '');
    const utt = new SpeechSynthesisUtterance(cleaned);
    utt.lang = 'vi-VN';
    const voices = window.speechSynthesis.getVoices();
    const viFemale =
      voices.find(
        (v) =>
          v.lang.toLowerCase().includes('vi') &&
          /hoaimy|linh|nu|female|south/i.test(v.name)
      ) || voices.find((v) => v.lang.toLowerCase().includes('vi'));
    if (viFemale) utt.voice = viFemale;
    utt.rate = 0.98;
    utt.onend = () => setSpeakingState('idle');
    utt.onerror = () => setSpeakingState('idle');
    setSpeakingState('speaking');
    window.speechSynthesis.speak(utt);
  };

  const startVoiceRecognition = () => {
    setVoiceNotice(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const win = window as any;
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceNotice(
        'Trình duyệt hiện tại không hỗ trợ nhận diện giọng nói trực tiếp (Web Speech API). Em có thể nhập câu hỏi vào ô bên dưới để AI trả lời và đọc to.'
      );
      return;
    }
    const rec = new SpeechRec();
    rec.lang = 'vi-VN';
    rec.interimResults = true;
    rec.continuous = false;
    recognitionRef.current = rec;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rec.onresult = (event: any) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setVoiceTranscript(transcript);
      if (event.results[event.results.length - 1]?.isFinal) {
        setListening(false);
        sendQuestion(transcript, true);
      }
    };
    rec.onerror = () => {
      setListening(false);
      setVoiceNotice('Không thu được âm thanh từ micro. Vui lòng kiểm tra quyền micro hoặc nhập trực tiếp.');
    };
    rec.onend = () => setListening(false);

    setListening(true);
    rec.start();
  };

  const stopVoiceRecognition = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setListening(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      <div className="edu-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Trợ lý LOCAL AI & AI Voice
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Tra cứu theo học liệu Giáo dục địa phương Đà Nẵng Lớp 10, 11 và 12; phân tách rõ kiến thức chính thức (A), mở rộng (B) và liên hệ thực tiễn (C).
          </p>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setMode('chat')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
              mode === 'chat' ? 'bg-white text-[#0f2847] shadow-sm' : 'text-slate-600'
            }`}
          >
            <Bot className="h-3.5 w-3.5" />
            <span>Hỏi đáp LOCAL AI</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('voice')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
              mode === 'voice' ? 'bg-white text-[#0f2847] shadow-sm' : 'text-slate-600'
            }`}
          >
            <Mic className="h-3.5 w-3.5" />
            <span>AI Voice Tiếng Việt</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-red-800"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Thông báo từ dịch vụ LOCAL AI</p>
              <p className="text-xs mt-0.5">{error}</p>
            </div>
          </div>
          {failedQuestion && (
            <button
              type="button"
              disabled={loading}
              onClick={() => sendQuestion(failedQuestion.q, failedQuestion.isVoice)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-100 whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Thử lại ngay</span>
            </button>
          )}
        </div>
      )}

      {mode === 'chat' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Context & Suggestions */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
              <div>
                <label
                  htmlFor="ai-grade-filter"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Khối lớp truy xuất học liệu
                </label>
                <select
                  id="ai-grade-filter"
                  value={grade}
                  onChange={(e) => {
                    const val = e.target.value;
                    setGrade(val === 'all' ? 'all' : (Number(val) as GradeLevel));
                    setTopicId('all');
                  }}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="all">Tất cả 3 khối (Lớp 10 · 11 · 12)</option>
                  <option value="10">Lớp 10 (5 chủ đề)</option>
                  <option value="11">Lớp 11 (6 chủ đề)</option>
                  <option value="12">Lớp 12 (5 chủ đề)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="ai-topic-filter"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Phạm vi chủ đề cụ thể
                </label>
                <select
                  id="ai-topic-filter"
                  value={topicId}
                  onChange={(e) =>
                    setTopicId(e.target.value === 'all' ? 'all' : Number(e.target.value))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="all">
                    Toàn bộ {visibleTopics.length} chủ đề ({grade === 'all' ? 'L10–12' : GRADE_LABELS[grade]})
                  </option>
                  {visibleTopics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {TOPIC_LABELS_SHORT[t.id] || `Chủ đề ${t.id}: ${t.shortTitle}`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-800">
                  Câu hỏi gợi ý theo bài học
                </p>
                <div className="space-y-2">
                  {visiblePrompts.map((p) => (
                    <button
                      key={p.text}
                      type="button"
                      onClick={() => sendQuestion(p.text)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-left text-xs text-slate-700 hover:bg-blue-50/70 transition-colors cursor-pointer"
                    >
                      <span className="font-semibold text-[#1d4ed8] mr-1">[Lớp {p.grade}]</span>
                      {p.text}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Main Chat Thread */}
          <main className="lg:col-span-8 flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <span className="text-xs font-semibold text-slate-600">
                {user
                  ? `Lịch sử trò chuyện được lưu cho ${user.fullName}`
                  : 'Phiên trò chuyện tạm thời (đăng nhập để lưu lịch sử)'}
              </span>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Xoá lịch sử</span>
                </button>
              )}
            </div>

            <div className="flex-1 min-h-[380px] max-h-[540px] overflow-y-auto p-5 space-y-4">
              {messages.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <Bot className="mx-auto h-10 w-10 text-[#1d4ed8]" />
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Sẵn sàng hỗ trợ học tập Giáo dục địa phương Đà Nẵng Lớp 10 · 11 · 12
                  </h2>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Đặt câu hỏi về vị trí địa lí, danh nhân đất Quảng, văn học viết, nghệ thuật Tuồng, chính sách an sinh, đô thị hoá hay hướng nghiệp tại thành phố Đà Nẵng.
                  </p>
                </div>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl p-4 text-sm leading-relaxed space-y-3 ${
                        m.role === 'user'
                          ? 'bg-[#0f2847] text-white'
                          : 'bg-slate-50 border border-slate-200 text-slate-800'
                      }`}
                    >
                      <div className="whitespace-pre-wrap">{m.message}</div>
                      {m.citations && m.citations.length > 0 && (
                        <div className="pt-2 border-t border-slate-200 space-y-1.5">
                          <p className="text-[11px] font-bold text-[#0f2847]">
                            Nguồn trích dẫn trong học liệu chính thức:
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {m.citations.map((c, idx) => {
                              const cGrade = c.grade ?? getTopicGrade(c.topicId);
                              return (
                                <button
                                  key={`${c.topicId}-${c.docPage}-${idx}`}
                                  type="button"
                                  onClick={() => onJumpToLesson?.(c.topicId)}
                                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-[#0f2847] hover:bg-blue-50 cursor-pointer"
                                >
                                  {cGrade === 11
                                    ? `Lớp 11 · Chủ đề ${c.topicId} · Trang ${c.docPage} (PDF ${c.pdfPage})`
                                    : `Lớp ${cGrade} · ${TOPIC_LABELS_SHORT[c.topicId]?.split(':')[0] || `CĐ ${c.topicId}`} · Trang ${c.docPage}`}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}

              {loading && (
                <div className="text-xs font-medium text-[#1d4ed8]">
                  LOCAL AI đang đối chiếu tài liệu và soạn câu trả lời...
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuestion(input, false);
              }}
              className="border-t border-slate-100 p-4 flex items-center gap-3 bg-white"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Nhập câu hỏi về Giáo dục địa phương Đà Nẵng Lớp 10, 11, 12..."
                aria-label="Câu hỏi gửi LOCAL AI"
                className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1d4ed8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1e40af] disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>Gửi</span>
              </button>
            </form>
          </main>
        </div>
      )}

      {mode === 'voice' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="space-y-1.5">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Điều khiển giọng nói (Tiếng Việt)
              </h2>
              <p className="text-xs text-slate-600">
                Sử dụng Web Speech API của trình duyệt để nhận diện câu hỏi tiếng Việt và đọc câu trả lời từ LOCAL AI.
              </p>
            </div>

            <div className="flex flex-col items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <button
                type="button"
                onClick={listening ? stopVoiceRecognition : startVoiceRecognition}
                className={`inline-flex h-16 w-16 items-center justify-center rounded-full text-white shadow-md transition-colors cursor-pointer ${
                  listening
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-[#1d4ed8] hover:bg-[#1e40af]'
                }`}
                aria-label={listening ? 'Dừng ghi âm' : 'Bắt đầu nói câu hỏi'}
              >
                {listening ? <MicOff className="h-7 w-7" /> : <Mic className="h-7 w-7" />}
              </button>
              <span className="text-xs font-semibold text-slate-700">
                {listening ? 'Đang nghe... Nhấn để dừng' : 'Nhấn micro để đặt câu hỏi bằng giọng nói'}
              </span>
            </div>

            {voiceNotice && (
              <div className="rounded-xl border border-amber-200 bg-[#fefce8] p-3 text-xs text-amber-900">
                {voiceNotice}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuestion(voiceTranscript, true);
              }}
              className="space-y-2.5"
            >
              <label htmlFor="voice-transcript" className="block text-xs font-semibold text-slate-700">
                Nội dung nhận diện / Hoặc nhập nhanh:
              </label>
              <textarea
                id="voice-transcript"
                rows={3}
                value={voiceTranscript}
                onChange={(e) => setVoiceTranscript(e.target.value)}
                placeholder="Ví dụ: Hãy tóm tắt ý nghĩa ngày giải phóng Đà Nẵng 29-3-1975..."
                className="w-full rounded-xl border border-slate-200 p-3 text-sm"
              />
              <button
                type="submit"
                disabled={loading || !voiceTranscript.trim()}
                className="w-full rounded-xl bg-[#1d4ed8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1e40af] disabled:opacity-50 cursor-pointer"
              >
                {loading ? 'Đang xử lý...' : 'Hỏi & Đọc câu trả lời'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <Volume2 className="h-5 w-5 text-[#1d4ed8]" />
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Phụ đề & Điều khiển phát âm thanh
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!voiceAnswer}
                  onClick={() => speakVietnamese(voiceAnswer)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#0f2847] disabled:opacity-40 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Đọc lại</span>
                </button>
                <button
                  type="button"
                  disabled={speakingState !== 'speaking'}
                  onClick={() => {
                    window.speechSynthesis?.pause();
                    setSpeakingState('paused');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  <Pause className="h-3.5 w-3.5" />
                  <span>Tạm dừng</span>
                </button>
                <button
                  type="button"
                  disabled={speakingState !== 'paused'}
                  onClick={() => {
                    window.speechSynthesis?.resume();
                    setSpeakingState('speaking');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  <span>Tiếp tục</span>
                </button>
                <button
                  type="button"
                  disabled={speakingState === 'idle'}
                  onClick={() => {
                    window.speechSynthesis?.cancel();
                    setSpeakingState('idle');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-red-700 disabled:opacity-40 cursor-pointer"
                >
                  <Square className="h-3.5 w-3.5" />
                  <span>Dừng</span>
                </button>
              </div>
            </div>

            {voiceAnswer ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800 whitespace-pre-wrap">
                  {voiceAnswer}
                </div>
                {voiceCitations.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {voiceCitations.map((c, idx) => {
                      const cGrade = c.grade ?? getTopicGrade(c.topicId);
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => onJumpToLesson?.(c.topicId)}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[#0f2847] hover:bg-slate-100 cursor-pointer"
                        >
                          Lớp {cGrade} · {TOPIC_LABELS_SHORT[c.topicId]?.split(':')[0] || `Chủ đề ${c.topicId}`} · Trang {c.docPage}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-slate-500 py-8 text-center">
                Phụ đề câu trả lời từ LOCAL AI sẽ hiển thị tại đây cùng giọng đọc tiếng Việt.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
