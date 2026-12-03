import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Gamepad2,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  CROSSWORD_CLUES,
  EVENT_FIGURE_PAIRS,
  FIGURE_PUZZLES,
  TUONG_CHALLENGES,
} from '../data/gamesData';
import type { Question, User } from '../types/edu';
import { apiRequest, TOPIC_LABELS_SHORT } from '../utils/api';
import { normalizeVietnamese } from '../utils/rag';

interface GamesHubProps {
  questions: Question[];
  user: User | null;
  onScoreSaved: () => Promise<void>;
}

type GameId =
  | 'challenge'
  | 'figure'
  | 'crossword'
  | 'matching'
  | 'tuong'
  | 'truefalse'
  | 'wheel'
  | 'arena';

const GAME_LIST: Array<{ id: GameId; title: string; subtitle: string }> = [
  { id: 'challenge', title: '1. Vượt thử thách tri thức', subtitle: 'Trắc nghiệm tổng hợp theo chủ đề' },
  { id: 'figure', title: '2. Giải mã nhân vật lịch sử', subtitle: 'Đọc 3 gợi ý đoán đúng danh nhân đất Quảng' },
  { id: 'crossword', title: '3. Ô chữ kiến thức địa phương', subtitle: 'Điền từ khoá không dấu theo từng chủ đề' },
  { id: 'matching', title: '4. Ghép cặp sự kiện – nhân vật', subtitle: 'Nối đúng sự kiện và nhân vật tiêu biểu' },
  { id: 'tuong', title: '5. Khám phá nghệ thuật Tuồng', subtitle: 'Mặt nạ, thể loại, múa và nghệ nhân Tuồng' },
  { id: 'truefalse', title: '6. Đúng hay sai?', subtitle: 'Phân biệt nhận định chuẩn xác theo PDF' },
  { id: 'wheel', title: '7. Vòng quay kiến thức', subtitle: 'Quay chọn ngẫu nhiên 1 trong 6 chủ đề' },
  { id: 'arena', title: '8. Đấu trường trắc nghiệm', subtitle: 'Tính điểm chuỗi trả lời đúng liên tiếp' },
];

export function GamesHub({ questions, user, onScoreSaved }: GamesHubProps) {
  const [activeGame, setActiveGame] = useState<GameId>('challenge');
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  const persistGameScore = async (
    gameId: string,
    gameName: string,
    score: number,
    maxScore: number
  ) => {
    setSaveFeedback(null);
    if (!user) {
      setSaveFeedback(`Hoàn thành (${score}/${maxScore}). Đăng nhập để lưu vào bảng thành tích.`);
      return;
    }
    try {
      await apiRequest('/api/games/score', {
        method: 'POST',
        body: JSON.stringify({ gameId, gameName, score, maxScore }),
      });
      setSaveFeedback(`Đã lưu điểm (${score}/${maxScore}) vào hồ sơ của bạn.`);
      await onScoreSaved();
    } catch {
      // ignore
    }
  };

  // --- Game 1 & 8: Multiple choice Challenge / Arena ---
  const mcQuestions = useMemo(
    () => questions.filter((q) => q.type === 'multiple_choice' && q.options?.length).slice(0, 10),
    [questions]
  );
  const [qIdx, setQIdx] = useState(0);
  const [qScore, setQScore] = useState(0);
  const [qStreak, setQStreak] = useState(0);
  const [qSelected, setQSelected] = useState<string | null>(null);
  const [qFinished, setQFinished] = useState(false);

  const resetQuizGame = () => {
    setQIdx(0);
    setQScore(0);
    setQStreak(0);
    setQSelected(null);
    setQFinished(false);
    setSaveFeedback(null);
  };

  const handleQuizAnswer = (opt: string, isArena: boolean) => {
    if (qSelected || !mcQuestions[qIdx]) return;
    setQSelected(opt);
    const correct = opt === mcQuestions[qIdx].correctAnswer;
    if (correct) {
      const nextStreak = qStreak + 1;
      setQStreak(nextStreak);
      setQScore((s) => s + (isArena ? 10 + nextStreak * 2 : 10));
    } else {
      setQStreak(0);
    }
  };

  const handleNextQuiz = (isArena: boolean) => {
    if (qIdx + 1 >= mcQuestions.length) {
      setQFinished(true);
      const maxScore = isArena ? mcQuestions.length * 20 : mcQuestions.length * 10;
      persistGameScore(
        isArena ? 'arena' : 'challenge',
        isArena ? 'Đấu trường trắc nghiệm' : 'Vượt thử thách tri thức',
        qScore,
        maxScore
      );
    } else {
      setQIdx((i) => i + 1);
      setQSelected(null);
    }
  };

  // --- Game 2: Figure Puzzle ---
  const [figIdx, setFigIdx] = useState(0);
  const [cluesRevealed, setCluesRevealed] = useState(1);
  const [figInput, setFigInput] = useState('');
  const [figFeedback, setFigFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [figScore, setFigScore] = useState(0);

  const currentFigure = FIGURE_PUZZLES[figIdx];
  const checkFigure = (e: React.FormEvent) => {
    e.preventDefault();
    const norm = normalizeVietnamese(figInput);
    const isMatch = currentFigure.acceptedAnswers.some(
      (a) => normalizeVietnamese(a) === norm
    );
    if (isMatch) {
      const pts = 40 - cluesRevealed * 10;
      const nextScore = figScore + pts;
      setFigScore(nextScore);
      setFigFeedback({
        ok: true,
        msg: `Chính xác! ${currentFigure.name} (+${pts} điểm). ${currentFigure.summary}`,
      });
    } else {
      setFigFeedback({
        ok: false,
        msg: 'Chưa đúng tên nhân vật. Hãy mở thêm gợi ý hoặc kiểm tra lại chính tả.',
      });
    }
  };

  // --- Game 3: Crossword ---
  const [crossAnswers, setCrossAnswers] = useState<Record<string, string>>({});
  const [crossChecked, setCrossChecked] = useState(false);

  // --- Game 4: Matching ---
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [matchError, setMatchError] = useState<string | null>(null);
  const shuffledRight = useMemo(
    () => [...EVENT_FIGURE_PAIRS].sort((a, b) => a.right.localeCompare(b.right)),
    []
  );

  const handleMatchRight = (pairId: string) => {
    if (!selectedLeft) return;
    if (selectedLeft === pairId) {
      const next = [...matchedIds, pairId];
      setMatchedIds(next);
      setSelectedLeft(null);
      setMatchError(null);
      if (next.length === EVENT_FIGURE_PAIRS.length) {
        persistGameScore('matching', 'Ghép cặp sự kiện – nhân vật', 60, 60);
      }
    } else {
      setMatchError('Cặp chưa khớp! Hãy đối chiếu lại thời kì và nhân vật.');
    }
  };

  // --- Game 5: Tuong Explorer ---
  const [tuongIdx, setTuongIdx] = useState(0);
  const [tuongChoice, setTuongChoice] = useState<string | null>(null);
  const [tuongScore, setTuongScore] = useState(0);

  // --- Game 6: True/False ---
  const tfQuestions = useMemo(
    () => questions.filter((q) => q.type === 'true_false'),
    [questions]
  );
  const [tfIdx, setTfIdx] = useState(0);
  const [tfPicked, setTfPicked] = useState<string | null>(null);
  const [tfScore, setTfScore] = useState(0);

  // --- Game 7: Knowledge Wheel ---
  const [wheelDeg, setWheelDeg] = useState(0);
  const [wheelTopicId, setWheelTopicId] = useState<number | null>(null);
  const [wheelQuestion, setWheelQuestion] = useState<Question | null>(null);
  const [wheelChoice, setWheelChoice] = useState<string | null>(null);

  const handleSpinWheel = () => {
    const pickedTopic = ((Math.floor(Math.random() * 6)) + 1);
    const nextDeg = wheelDeg + 720 + pickedTopic * 60;
    setWheelDeg(nextDeg);
    setWheelTopicId(pickedTopic);
    const pool = questions.filter(
      (q) => q.topicId === pickedTopic && q.type === 'multiple_choice' && q.options?.length
    );
    const q = pool[Math.floor(Math.random() * pool.length)] ?? mcQuestions[0] ?? null;
    setWheelQuestion(q);
    setWheelChoice(null);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      <div className="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            8 Trò chơi học tập tương tác
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Ôn tập kiến thức 6 chủ đề Giáo dục địa phương Đà Nẵng lớp 11 qua thử thách đa dạng.
          </p>
        </div>
        {saveFeedback && (
          <div className="rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-semibold text-sky-900">
            {saveFeedback}
          </div>
        )}
      </div>

      {/* Game Selector Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {GAME_LIST.map((g) => {
          const active = activeGame === g.id;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                setActiveGame(g.id);
                setSaveFeedback(null);
                if (g.id === 'challenge' || g.id === 'arena') resetQuizGame();
              }}
              className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                active
                  ? 'border-sky-600 bg-sky-700 text-white shadow-sm'
                  : 'border-sky-100 bg-white/90 text-slate-800 hover:border-sky-300'
              }`}
            >
              <p className="font-display text-xs sm:text-sm font-bold leading-snug">
                {g.title}
              </p>
              <p className={`text-[11px] mt-1 ${active ? 'text-sky-100' : 'text-slate-500'}`}>
                {g.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* Active Game Arena */}
      <div className="rounded-2xl border border-sky-100 bg-white/95 p-6 shadow-sm">
        {(activeGame === 'challenge' || activeGame === 'arena') && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <Gamepad2 className="h-5 w-5 text-sky-700" />
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {activeGame === 'arena'
                    ? 'Đấu trường trắc nghiệm (Thưởng chuỗi đúng liên tiếp)'
                    : 'Vượt thử thách tri thức'}
                </h2>
              </div>
              <div className="flex items-center gap-4 text-sm font-mono-data tabular-nums">
                <span>Câu {Math.min(qIdx + 1, mcQuestions.length)}/{mcQuestions.length}</span>
                {activeGame === 'arena' && <span className="text-amber-700 font-bold">Chuỗi: {qStreak}</span>}
                <span className="font-bold text-sky-800">Điểm: {qScore}</span>
              </div>
            </div>

            {qFinished ? (
              <div className="py-8 text-center space-y-4">
                <Trophy className="mx-auto h-12 w-12 text-amber-500" />
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Tổng điểm của bạn: {qScore}
                </h3>
                <button
                  type="button"
                  onClick={resetQuizGame}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Chơi lại</span>
                </button>
              </div>
            ) : mcQuestions[qIdx] ? (
              <div className="space-y-4">
                <p className="text-xs font-semibold text-sky-800">
                  {TOPIC_LABELS_SHORT[mcQuestions[qIdx].topicId]} · Trang {mcQuestions[qIdx].docPage}
                </p>
                <p className="font-display text-base sm:text-lg font-bold text-slate-900">
                  {mcQuestions[qIdx].prompt}
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {mcQuestions[qIdx].options?.map((opt) => {
                    const isPicked = qSelected === opt;
                    const isCorrect = opt === mcQuestions[qIdx].correctAnswer;
                    let cls = 'border-slate-200 bg-white hover:border-sky-400 text-slate-800';
                    if (qSelected) {
                      if (isCorrect) cls = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                      else if (isPicked) cls = 'border-red-400 bg-red-50 text-red-900';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={Boolean(qSelected)}
                        onClick={() => handleQuizAnswer(opt, activeGame === 'arena')}
                        className={`rounded-xl border p-4 text-left text-sm transition-colors cursor-pointer ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {qSelected && (
                  <div className="rounded-xl bg-sky-50/70 border border-sky-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-xs sm:text-sm text-slate-700">
                      <strong>Giải thích (Trang {mcQuestions[qIdx].docPage}): </strong>
                      {mcQuestions[qIdx].explanation}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleNextQuiz(activeGame === 'arena')}
                      className="shrink-0 rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-800 cursor-pointer"
                    >
                      {qIdx + 1 >= mcQuestions.length ? 'Xem kết quả' : 'Câu tiếp theo →'}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-slate-500">Không có câu hỏi khả dụng.</p>
            )}
          </div>
        )}

        {activeGame === 'figure' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Giải mã nhân vật lịch sử – văn hoá ({figIdx + 1}/{FIGURE_PUZZLES.length})
              </h2>
              <span className="font-mono-data text-sm font-bold text-sky-800 tabular-nums">
                Điểm: {figScore}
              </span>
            </div>

            <div className="space-y-2.5">
              {currentFigure.clues.slice(0, cluesRevealed).map((clue, idx) => (
                <div key={idx} className="rounded-xl border border-sky-100 bg-sky-50/60 p-3.5 text-sm text-slate-800">
                  <strong>Gợi ý {idx + 1}: </strong>
                  {clue}
                </div>
              ))}
            </div>

            {cluesRevealed < 3 && (
              <button
                type="button"
                onClick={() => setCluesRevealed((c) => Math.min(3, c + 1))}
                className="rounded-lg border border-sky-200 px-3.5 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-50 cursor-pointer"
              >
                Mở thêm gợi ý ({cluesRevealed}/3)
              </button>
            )}

            <form onSubmit={checkFigure} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={figInput}
                onChange={(e) => setFigInput(e.target.value)}
                placeholder="Nhập họ tên nhân vật (ví dụ: Nguyễn Tri Phương)..."
                className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 cursor-pointer"
              >
                Kiểm tra đáp án
              </button>
            </form>

            {figFeedback && (
              <div
                className={`rounded-xl border p-4 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  figFeedback.ok
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-red-200 bg-red-50 text-red-900'
                }`}
              >
                <span>{figFeedback.msg}</span>
                {figFeedback.ok && (
                  <button
                    type="button"
                    onClick={() => {
                      if (figIdx + 1 >= FIGURE_PUZZLES.length) {
                        persistGameScore('figure', 'Giải mã nhân vật lịch sử', figScore, 180);
                        setFigIdx(0);
                        setFigScore(0);
                      } else {
                        setFigIdx((i) => i + 1);
                      }
                      setCluesRevealed(1);
                      setFigInput('');
                      setFigFeedback(null);
                    }}
                    className="shrink-0 rounded-lg bg-emerald-700 px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    Nhân vật tiếp theo →
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {activeGame === 'crossword' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Ô chữ kiến thức địa phương
              </h2>
              <button
                type="button"
                onClick={() => {
                  setCrossChecked(true);
                  const correct = CROSSWORD_CLUES.filter(
                    (c) =>
                      normalizeVietnamese(crossAnswers[c.id] || '').replace(/\s+/g, '').toUpperCase() ===
                      c.word
                  ).length;
                  persistGameScore('crossword', 'Ô chữ kiến thức địa phương', correct * 10, CROSSWORD_CLUES.length * 10);
                }}
                className="rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-800 cursor-pointer"
              >
                Chấm điểm ô chữ
              </button>
            </div>

            <div className="space-y-3">
              {CROSSWORD_CLUES.map((c, idx) => {
                const val = (crossAnswers[c.id] || '').replace(/\s+/g, '').toUpperCase();
                const isOk = val === c.word;
                return (
                  <div
                    key={c.id}
                    className="rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-sky-800">
                        Hàng {idx + 1} · Chủ đề {c.topicId} · Trang {c.docPage}
                      </p>
                      <p className="text-sm text-slate-800">{c.clue}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <input
                        type="text"
                        maxLength={c.word.length + 2}
                        value={crossAnswers[c.id] || ''}
                        onChange={(e) =>
                          setCrossAnswers((prev) => ({
                            ...prev,
                            [c.id]: e.target.value.toUpperCase(),
                          }))
                        }
                        placeholder={`${c.word.length} chữ cái`}
                        className="w-40 rounded-lg border border-slate-200 px-3 py-2 font-mono-data text-sm uppercase tracking-wider"
                      />
                      {crossChecked && (
                        <span className="text-xs font-semibold">
                          {isOk ? (
                            <span className="text-emerald-700">Đúng ({c.displayWord})</span>
                          ) : (
                            <span className="text-red-700">Đáp án: {c.displayWord}</span>
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeGame === 'matching' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Ghép cặp sự kiện – nhân vật ({matchedIds.length}/{EVENT_FIGURE_PAIRS.length})
              </h2>
              <button
                type="button"
                onClick={() => {
                  setMatchedIds([]);
                  setSelectedLeft(null);
                  setMatchError(null);
                }}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Làm lại
              </button>
            </div>
            {matchError && (
              <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                {matchError}
              </p>
            )}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2.5">
                <p className="text-xs font-bold text-slate-700">Cột A: Sự kiện / Tác phẩm / Dấu ấn</p>
                {EVENT_FIGURE_PAIRS.map((p) => {
                  const done = matchedIds.includes(p.id);
                  const active = selectedLeft === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={done}
                      onClick={() => setSelectedLeft(p.id)}
                      className={`w-full rounded-xl border p-3.5 text-left text-sm transition-colors cursor-pointer ${
                        done
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                          : active
                          ? 'border-sky-600 bg-sky-50 font-semibold text-sky-900'
                          : 'border-slate-200 bg-white hover:border-sky-300'
                      }`}
                    >
                      {p.left}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-bold text-slate-700">Cột B: Nhân vật tiêu biểu</p>
                {shuffledRight.map((p) => {
                  const done = matchedIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={done}
                      onClick={() => handleMatchRight(p.id)}
                      className={`w-full rounded-xl border p-3.5 text-left text-sm transition-colors cursor-pointer ${
                        done
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                          : 'border-slate-200 bg-white hover:border-sky-400'
                      }`}
                    >
                      {p.right}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeGame === 'tuong' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Khám phá Nghệ thuật Tuồng đất Quảng ({tuongIdx + 1}/{TUONG_CHALLENGES.length})
              </h2>
              <span className="font-mono-data text-sm font-bold text-sky-800 tabular-nums">
                Điểm: {tuongScore}
              </span>
            </div>
            {TUONG_CHALLENGES[tuongIdx] && (
              <div className="space-y-4">
                <p className="text-xs font-semibold text-sky-800">
                  Mảng kiến thức: {TUONG_CHALLENGES[tuongIdx].category} · Trang{' '}
                  {TUONG_CHALLENGES[tuongIdx].docPage}
                </p>
                <p className="font-display text-base font-bold text-slate-900">
                  {TUONG_CHALLENGES[tuongIdx].prompt}
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {TUONG_CHALLENGES[tuongIdx].options.map((opt) => {
                    const isCorrect = opt === TUONG_CHALLENGES[tuongIdx].correct;
                    const picked = tuongChoice === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={Boolean(tuongChoice)}
                        onClick={() => {
                          setTuongChoice(opt);
                          if (isCorrect) setTuongScore((s) => s + 25);
                        }}
                        className={`rounded-xl border p-4 text-left text-sm cursor-pointer ${
                          tuongChoice
                            ? isCorrect
                              ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-900'
                              : picked
                              ? 'border-red-400 bg-red-50 text-red-900'
                              : 'border-slate-200 bg-white'
                            : 'border-slate-200 bg-white hover:border-sky-400'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {tuongChoice && (
                  <div className="rounded-xl bg-sky-50 border border-sky-200 p-4 flex items-center justify-between gap-3">
                    <span className="text-sm text-slate-800">
                      {TUONG_CHALLENGES[tuongIdx].explanation}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (tuongIdx + 1 >= TUONG_CHALLENGES.length) {
                          persistGameScore('tuong', 'Khám phá nghệ thuật Tuồng', tuongScore, 100);
                          setTuongIdx(0);
                          setTuongScore(0);
                        } else {
                          setTuongIdx((i) => i + 1);
                        }
                        setTuongChoice(null);
                      }}
                      className="shrink-0 rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      {tuongIdx + 1 >= TUONG_CHALLENGES.length ? 'Hoàn thành' : 'Tiếp theo →'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeGame === 'truefalse' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Thử thách Đúng hay Sai? ({tfIdx + 1}/{Math.max(1, tfQuestions.length)})
              </h2>
              <span className="font-mono-data text-sm font-bold text-sky-800 tabular-nums">
                Điểm: {tfScore}
              </span>
            </div>
            {tfQuestions[tfIdx] ? (
              <div className="space-y-4">
                <p className="font-display text-base sm:text-lg font-bold text-slate-900">
                  {tfQuestions[tfIdx].prompt}
                </p>
                <div className="grid grid-cols-2 gap-3 max-w-md">
                  {['Đúng', 'Sai'].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(tfPicked)}
                      onClick={() => {
                        setTfPicked(opt);
                        if (opt === tfQuestions[tfIdx].correctAnswer) {
                          setTfScore((s) => s + 10);
                        }
                      }}
                      className={`inline-flex items-center justify-center gap-2 rounded-xl border p-4 text-sm font-bold cursor-pointer ${
                        tfPicked
                          ? opt === tfQuestions[tfIdx].correctAnswer
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                            : tfPicked === opt
                            ? 'border-red-400 bg-red-50 text-red-900'
                            : 'border-slate-200'
                          : 'border-slate-200 hover:border-sky-400'
                      }`}
                    >
                      {opt === 'Đúng' ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-600" />
                      )}
                      <span>{opt}</span>
                    </button>
                  ))}
                </div>
                {tfPicked && (
                  <div className="rounded-xl bg-sky-50 border border-sky-200 p-4 flex items-center justify-between gap-3">
                    <span className="text-sm text-slate-800">
                      <strong>Trang {tfQuestions[tfIdx].docPage}: </strong>
                      {tfQuestions[tfIdx].explanation}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (tfIdx + 1 >= tfQuestions.length) {
                          persistGameScore('truefalse', 'Đúng hay sai?', tfScore, tfQuestions.length * 10);
                          setTfIdx(0);
                          setTfScore(0);
                        } else {
                          setTfIdx((i) => i + 1);
                        }
                        setTfPicked(null);
                      }}
                      className="shrink-0 rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      {tfIdx + 1 >= tfQuestions.length ? 'Kết thúc' : 'Câu sau →'}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-slate-500">Chưa có câu hỏi Đúng/Sai.</p>
            )}
          </div>
        )}

        {activeGame === 'wheel' && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12 items-center">
            <div className="md:col-span-5 flex flex-col items-center gap-4">
              <div className="relative">
                <div className="mx-auto mb-1 h-0 w-0 border-x-8 border-t-12 border-x-transparent border-t-sky-800" />
                <svg
                  viewBox="0 0 220 220"
                  className="h-56 w-56 transition-transform duration-700 ease-out"
                  style={{ transform: `rotate(${wheelDeg}deg)` }}
                >
                  {[
                    { color: '#0284c7', label: 'CĐ 1' },
                    { color: '#0ea5e9', label: 'CĐ 2' },
                    { color: '#38bdf8', label: 'CĐ 3' },
                    { color: '#0369a1', label: 'CĐ 4' },
                    { color: '#0284c7', label: 'CĐ 5' },
                    { color: '#0ea5e9', label: 'CĐ 6' },
                  ].map((seg, i) => {
                    const a1 = (i * 60 - 90) * (Math.PI / 180);
                    const a2 = ((i + 1) * 60 - 90) * (Math.PI / 180);
                    const x1 = 110 + 100 * Math.cos(a1);
                    const y1 = 110 + 100 * Math.sin(a1);
                    const x2 = 110 + 100 * Math.cos(a2);
                    const y2 = 110 + 100 * Math.sin(a2);
                    const mid = ((i * 60 + 30) - 90) * (Math.PI / 180);
                    const tx = 110 + 64 * Math.cos(mid);
                    const ty = 110 + 64 * Math.sin(mid);
                    return (
                      <g key={seg.label}>
                        <path
                          d={`M110,110 L${x1},${y1} A100,100 0 0,1 ${x2},${y2} Z`}
                          fill={seg.color}
                          stroke="#ffffff"
                          strokeWidth="2"
                        />
                        <text
                          x={tx}
                          y={ty}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fill="#ffffff"
                          fontSize="13"
                          fontWeight="700"
                        >
                          {seg.label}
                        </text>
                      </g>
                    );
                  })}
                  <circle cx="110" cy="110" r="18" fill="#ffffff" stroke="#0369a1" strokeWidth="3" />
                </svg>
              </div>
              <button
                type="button"
                onClick={handleSpinWheel}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                <span>Quay vòng kiến thức</span>
              </button>
            </div>

            <div className="md:col-span-7 space-y-4">
              {wheelQuestion ? (
                <>
                  <p className="text-xs font-semibold text-sky-800">
                    Ô đã chọn: {TOPIC_LABELS_SHORT[wheelTopicId || wheelQuestion.topicId]}
                  </p>
                  <p className="font-display text-base font-bold text-slate-900">
                    {wheelQuestion.prompt}
                  </p>
                  <div className="space-y-2">
                    {wheelQuestion.options?.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        disabled={Boolean(wheelChoice)}
                        onClick={() => {
                          setWheelChoice(opt);
                          if (opt === wheelQuestion.correctAnswer) {
                            persistGameScore('wheel', 'Vòng quay kiến thức', 20, 20);
                          }
                        }}
                        className={`w-full rounded-xl border p-3 text-left text-sm cursor-pointer ${
                          wheelChoice
                            ? opt === wheelQuestion.correctAnswer
                              ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-900'
                              : wheelChoice === opt
                              ? 'border-red-400 bg-red-50 text-red-900'
                              : 'border-slate-200'
                            : 'border-slate-200 hover:border-sky-400'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  {wheelChoice && (
                    <p className="text-xs text-slate-700 bg-sky-50 p-3 rounded-xl border border-sky-100">
                      <strong>Giải thích (Trang {wheelQuestion.docPage}): </strong>
                      {wheelQuestion.explanation}
                    </p>
                  )}
                </>
              ) : (
                <div className="rounded-xl border border-sky-100 bg-sky-50/50 p-6 text-sm text-slate-700">
                  Nhấn <strong>Quay vòng kiến thức</strong> để hệ thống chọn ngẫu nhiên 1 trong 6 chủ đề và hiển thị câu hỏi thử thách.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
