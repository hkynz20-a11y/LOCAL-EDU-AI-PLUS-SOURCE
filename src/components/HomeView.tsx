import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  FileText,
  Gamepad2,
  GraduationCap,
  MapPin,
  Mic,
  Shield,
  Users,
} from 'lucide-react';
import type { Topic } from '../types/edu';
import type { AppView } from '../utils/api';

interface HomeViewProps {
  topics: Topic[];
  pdfUrl: string;
  onSelectTopic: (topicId: number) => void;
  onNavigate: (view: AppView) => void;
}

const TOPIC_CARD_IMAGES: Record<number, string> = {
  1: '/src/assets/images/topic_dien_hai_citadel_1796223913620.jpg',
  3: '/src/assets/images/archive_literature_manuscript_1796226005732.jpg',
  4: '/src/assets/images/topic_tuong_opera_1796223914094.jpg',
  6: '/src/assets/images/landmark_golden_bridge_1796223914890.jpg',
};

function TopicCustomVisual({ topicId }: { topicId: number }) {
  if (topicId === 2) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sky-100 via-sky-50 to-indigo-100 p-4">
        <svg
          viewBox="0 0 240 150"
          className="h-full w-full max-w-[220px]"
          aria-hidden="true"
        >
          <rect x="20" y="114" width="200" height="10" rx="2" fill="#0369a1" opacity="0.2" />
          <path d="M35 66 L120 26 L205 66 Z" fill="#0284c7" opacity="0.9" />
          <path d="M48 66 L120 33 L192 66 Z" fill="#38bdf8" opacity="0.5" />
          <rect x="55" y="66" width="12" height="48" fill="#0369a1" />
          <rect x="114" y="66" width="12" height="48" fill="#0369a1" />
          <rect x="173" y="66" width="12" height="48" fill="#0369a1" />
          <rect x="78" y="80" width="84" height="24" rx="3" fill="#ffffff" stroke="#0284c7" strokeWidth="1.5" />
          <text x="120" y="96" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0369a1">
            NGŨ PHỤNG TỀ PHI
          </text>
        </svg>
      </div>
    );
  }
  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sky-100 via-cyan-50 to-emerald-50 p-4">
      <svg
        viewBox="0 0 240 150"
        className="h-full w-full max-w-[220px]"
        aria-hidden="true"
      >
        <circle cx="120" cy="68" r="44" fill="#0284c7" opacity="0.12" />
        <rect x="40" y="88" width="160" height="36" rx="8" fill="#ffffff" stroke="#0284c7" strokeWidth="1.5" />
        <rect x="58" y="42" width="38" height="46" rx="4" fill="#0284c7" opacity="0.85" />
        <rect x="102" y="30" width="38" height="58" rx="4" fill="#0ea5e9" />
        <rect x="146" y="52" width="38" height="36" rx="4" fill="#38bdf8" />
        <text x="120" y="110" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0369a1">
          5 KHÔNG · 3 CÓ · 4 AN
        </text>
      </svg>
    </div>
  );
}

export function HomeView({
  topics,
  pdfUrl,
  onSelectTopic,
  onNavigate,
}: HomeViewProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const totalLessons = topics.reduce((sum, t) => sum + t.lessons.length, 0);

  const featureCards: Array<{
    title: string;
    description: string;
    view: AppView;
    icon: typeof BookOpen;
    actionLabel: string;
  }> = [
    {
      title: 'Kho học liệu 6 chủ đề',
      description:
        'Bài học số hoá theo từng trang PDF, ghi chú cá nhân, sơ đồ tư duy và thẻ ghi nhớ.',
      view: 'student',
      icon: BookOpen,
      actionLabel: 'Mở kho học liệu',
    },
    {
      title: 'Trợ lý LOCAL AI & Voice',
      description:
        'Giải đáp kiến thức dựa trên tài liệu chính thức, phân biệt rõ A–B–C và hỗ trợ giọng nói.',
      view: 'ai',
      icon: Mic,
      actionLabel: 'Hỏi LOCAL AI',
    },
    {
      title: 'Ngân hàng câu hỏi & Kiểm tra',
      description:
        '6 dạng câu hỏi theo 4 mức độ nhận thức, làm bài tính giờ và xem giải thích chi tiết.',
      view: 'assessment',
      icon: GraduationCap,
      actionLabel: 'Làm bài kiểm tra',
    },
    {
      title: '8 Trò chơi học tập',
      description:
        'Giải mã nhân vật, ô chữ, ghép cặp sự kiện, khám phá Tuồng và vòng quay kiến thức.',
      view: 'games',
      icon: Gamepad2,
      actionLabel: 'Vào sân chơi',
    },
    {
      title: 'Bản đồ khám phá Đà Nẵng',
      description:
        'Bản đồ tương tác 9 địa danh lịch sử – văn hoá gắn với chương trình Giáo dục địa phương.',
      view: 'discovery',
      icon: MapPin,
      actionLabel: 'Xem bản đồ số',
    },
    {
      title: 'Không gian Giáo viên AI',
      description:
        'Soạn giáo án, tạo slide trình chiếu, sinh câu hỏi có duyệt sửa và quản lý lớp học.',
      view: 'teacher',
      icon: Compass,
      actionLabel: 'Mở góc Giáo viên',
    },
    {
      title: 'Tương tác lớp học trực tiếp',
      description:
        'Tham gia mã lớp, bình chọn nhanh và thảo luận nhóm ngay trong tiết học trên lớp.',
      view: 'teacher',
      icon: Users,
      actionLabel: 'Phiên lớp học',
    },
    {
      title: 'Không gian Quản trị',
      description:
        'Quản lý tài khoản, lớp học, kiểm duyệt ngân hàng câu hỏi, cấu hình AI và sao lưu JSON.',
      view: 'admin',
      icon: Shield,
      actionLabel: 'Bảng Quản trị',
    },
  ];

  return (
    <div className="space-y-14 pb-10">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-3xl p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <p className="text-xs font-semibold text-sky-800 tracking-wide">
                  Giáo dục địa phương Thành phố Đà Nẵng · Lớp 11 · Năm học 2025–2026
                </p>
                <h1 className="font-display headline-balance text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl leading-[1.15]">
                  LOCAL EDU AI+
                </h1>
                <p className="text-base sm:text-lg font-medium text-sky-900">
                  Giải pháp chuyển đổi số trong dạy và học môn Giáo dục địa phương thành phố Đà Nẵng
                </p>
                <p className="text-sm sm:text-base leading-relaxed text-slate-600 max-w-2xl">
                  Nền tảng kết nối toàn văn tài liệu chính thức lớp 11 qua 6 chủ đề trọng tâm, tích hợp Trợ lý LOCAL AI trích dẫn đúng số trang, hệ thống kiểm tra trực tuyến, bản đồ di sản số và bộ công cụ AI dành cho giáo viên THPT.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('student')}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-700 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-800 transition-colors cursor-pointer"
                >
                  <span>Khám phá học liệu</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('ai')}
                  className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-white px-5 py-3 text-sm font-semibold text-sky-900 hover:bg-sky-50 transition-colors cursor-pointer"
                >
                  <span>Trải nghiệm LOCAL AI</span>
                </button>
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 hover:text-sky-800"
                >
                  <FileText className="h-4 w-4 text-sky-700" />
                  <span>Xem tài liệu PDF gốc (70 trang)</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative h-64 sm:h-80 lg:h-full min-h-[260px] w-full overflow-hidden rounded-2xl border border-sky-200/80 bg-sky-100">
                {!failedImages['hero'] ? (
                  <img
                    src="/src/assets/images/hero_danang_skyline_1796223912813.jpg"
                    alt="Cầu Rồng và sông Hàn thành phố Đà Nẵng"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, hero: true }))
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sky-600 to-sky-900 p-6 text-white">
                    <span className="font-display text-lg font-bold">
                      Thành phố Đà Nẵng · LOCAL EDU AI+
                    </span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <p className="font-display text-sm font-bold">
                    Cầu Rồng & Sông Hàn · Thành phố Đà Nẵng
                  </p>
                  <p className="text-xs text-sky-100 mt-0.5">
                    Kết nối di sản lịch sử đất Quảng với đô thị tri thức hiện đại
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column quantitative KPI strip */}
          <div className="mt-8 grid grid-cols-2 gap-4 border-t border-sky-100 pt-6 lg:grid-cols-4">
            <div>
              <p className="font-mono-data text-2xl font-bold text-sky-900 tabular-nums">
                {topics.length}
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Chủ đề chính thức lớp 11
              </p>
            </div>
            <div>
              <p className="font-mono-data text-2xl font-bold text-sky-900 tabular-nums">
                {totalLessons}
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Bài học số hoá theo trang PDF
              </p>
            </div>
            <div>
              <p className="font-mono-data text-2xl font-bold text-sky-900 tabular-nums">
                8
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Trò chơi học tập tương tác
              </p>
            </div>
            <div>
              <p className="font-mono-data text-2xl font-bold text-sky-900 tabular-nums">
                9
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Địa danh trên bản đồ khám phá
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8 Core Modules */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Hệ sinh thái học tập & giảng dạy số
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Mỗi phân hệ được thiết kế chuyên biệt cho học sinh, giáo viên và quản trị nhà trường THPT tại Đà Nẵng.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featureCards.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                type="button"
                onClick={() => onNavigate(item.view)}
                className="group flex flex-col justify-between rounded-2xl border border-sky-100 bg-white/85 p-5 text-left hover:border-sky-300 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="space-y-3">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700 group-hover:bg-sky-700 group-hover:text-white transition-colors">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-sky-700 group-hover:text-sky-900">
                  <span>{item.actionLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 6 Official Topics Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Sáu chủ đề chính thức chương trình lớp 11
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Giữ nguyên tên và thứ tự theo tài liệu Giáo dục địa phương thành phố Đà Nẵng.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('discovery')}
            className="text-sm font-semibold text-sky-700 hover:text-sky-900 cursor-pointer self-start sm:self-auto"
          >
            Xem kho tư liệu số →
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic) => {
            const imgSrc = TOPIC_CARD_IMAGES[topic.id];
            const showImage = imgSrc && !failedImages[`topic-${topic.id}`];

            return (
              <article
                key={topic.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-sky-100 bg-white/90 shadow-sm hover:border-sky-300 hover:shadow-md transition-all"
              >
                <div className="relative h-44 w-full overflow-hidden bg-sky-50">
                  {showImage ? (
                    <img
                      src={imgSrc}
                      alt={topic.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [`topic-${topic.id}`]: true,
                        }))
                      }
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <TopicCustomVisual topicId={topic.id} />
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-sky-800">
                        Chủ đề {topic.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {topic.lessons.length} bài học
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        Trang {topic.docPageRange}
                      </span>
                    </div>

                    <h3 className="font-display text-base font-bold text-slate-900 leading-snug">
                      {topic.title}
                    </h3>

                    <p className="text-xs leading-relaxed text-slate-600 line-clamp-3">
                      {topic.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500 tabular-nums">
                      PDF trang {topic.pdfPageRange}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectTopic(topic.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-700 hover:text-white transition-colors cursor-pointer"
                    >
                      <span>Mở bài học</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
