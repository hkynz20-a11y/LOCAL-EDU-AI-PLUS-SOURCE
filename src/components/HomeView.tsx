import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Compass,
  FileText,
  FolderOpen,
  Gamepad2,
  GraduationCap,
  MapPin,
  Mic,
  Presentation,
  Shield,
  Users,
} from 'lucide-react';
import { getTopicGrade } from '../data/curriculum';
import type { GradeLevel, Topic } from '../types/edu';
import type { AppView } from '../utils/api';

interface HomeViewProps {
  topics: Topic[];
  pdfUrl: string;
  selectedGrade: GradeLevel;
  onSelectGrade: (grade: GradeLevel) => void;
  onSelectTopic: (topicId: number) => void;
  onNavigate: (view: AppView) => void;
  onNavigateSection: (sectionId: string) => void;
}

const TOPIC_CARD_IMAGES: Record<number, string> = {
  // Grade 10
  101: '/src/assets/images/landmark_han_river_bridge_1796226002895.jpg',
  102: '/src/assets/images/landmark_marble_mountains_1796223916108.jpg',
  103: '/src/assets/images/topic_hoi_an_heritage_1796223914972.jpg',
  104: '/src/assets/images/landmark_my_khe_beach_1796226003158.jpg',
  105: '/src/assets/images/landmark_cham_museum_1796226004070.jpg',
  // Grade 11 (preserved exactly)
  1: '/src/assets/images/topic_dien_hai_citadel_1796223913620.jpg',
  3: '/src/assets/images/archive_literature_manuscript_1796226005732.jpg',
  4: '/src/assets/images/topic_tuong_opera_1796223914094.jpg',
  6: '/src/assets/images/landmark_golden_bridge_1796223914890.jpg',
  // Grade 12
  121: '/src/assets/images/archive_van_chi_la_chau_1796226005008.jpg',
  122: '/src/assets/images/archive_literature_manuscript_1796226005732.jpg',
  123: '/src/assets/images/topic_tuong_opera_1796223914094.jpg',
  124: '/src/assets/images/hero_danang_skyline_1796223912813.jpg',
  125: '/src/assets/images/landmark_golden_bridge_1796223914890.jpg',
};

function TopicCustomVisual({ topicId }: { topicId: number }) {
  if (topicId === 2) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-slate-100 p-4">
        <svg
          viewBox="0 0 240 150"
          className="h-full w-full max-w-[220px]"
          aria-hidden="true"
        >
          <rect x="20" y="114" width="200" height="10" rx="2" fill="#0f2847" opacity="0.16" />
          <path d="M35 66 L120 26 L205 66 Z" fill="#0f2847" opacity="0.92" />
          <path d="M48 66 L120 33 L192 66 Z" fill="#1d4ed8" opacity="0.45" />
          <rect x="55" y="66" width="12" height="48" fill="#0f2847" />
          <rect x="114" y="66" width="12" height="48" fill="#0f2847" />
          <rect x="173" y="66" width="12" height="48" fill="#0f2847" />
          <rect x="62" y="80" width="116" height="24" rx="4" fill="#ffffff" stroke="#1d4ed8" strokeWidth="1.5" />
          <text x="120" y="96" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0f2847">
            NGŨ PHỤNG TỀ PHI
          </text>
        </svg>
      </div>
    );
  }
  return (
    <div className="flex h-full w-full items-center justify-center bg-slate-100 p-4">
      <svg
        viewBox="0 0 240 150"
        className="h-full w-full max-w-[220px]"
        aria-hidden="true"
      >
        <circle cx="120" cy="68" r="44" fill="#1d4ed8" opacity="0.1" />
        <rect x="40" y="88" width="160" height="36" rx="8" fill="#ffffff" stroke="#0f2847" strokeWidth="1.5" />
        <rect x="58" y="42" width="38" height="46" rx="4" fill="#0f2847" opacity="0.9" />
        <rect x="102" y="30" width="38" height="58" rx="4" fill="#1d4ed8" />
        <rect x="146" y="52" width="38" height="36" rx="4" fill="#3b82f6" />
        <text x="120" y="110" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f2847">
          5 KHÔNG · 3 CÓ · 4 AN
        </text>
      </svg>
    </div>
  );
}

const GRADE_TITLES: Record<GradeLevel, { title: string; subtitle: string }> = {
  10: {
    title: 'Năm chủ đề chính thức chương trình lớp 10',
    subtitle: 'Địa lí, tín ngưỡng, văn hoá truyền thống, ngành nghề và đa dạng sinh học TP Đà Nẵng.',
  },
  11: {
    title: 'Sáu chủ đề chính thức chương trình lớp 11',
    subtitle: 'Giữ nguyên tên và thứ tự theo tài liệu PDF Giáo dục địa phương thành phố Đà Nẵng.',
  },
  12: {
    title: 'Năm chủ đề chính thức chương trình lớp 12',
    subtitle: 'Danh nhân lịch sử, văn học từ 1945 đến nay, văn nghệ sĩ, đô thị hoá và định hướng nghề nghiệp.',
  },
};

export function HomeView({
  topics,
  pdfUrl,
  selectedGrade,
  onSelectGrade,
  onSelectTopic,
  onNavigate,
  onNavigateSection,
}: HomeViewProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [gradeTab, setGradeTab] = useState<GradeLevel | 'all'>(selectedGrade);

  const handleSwitchGrade = (g: GradeLevel | 'all') => {
    setGradeTab(g);
    if (g !== 'all') onSelectGrade(g);
  };

  const handleEnterGrade = (g: GradeLevel) => {
    onSelectGrade(g);
    onNavigate('student');
  };

  const totalLessons = topics.reduce((sum, t) => sum + t.lessons.length, 0);
  const displayedTopics =
    gradeTab === 'all'
      ? topics
      : topics.filter((t) => (t.grade ?? getTopicGrade(t.id)) === gradeTab);

  // Exact 4 System Overview Highlights directly under Hero
  const systemHighlights: Array<{
    title: string;
    description: string;
    view: AppView;
    icon: typeof BookOpen;
  }> = [
    {
      title: 'Hệ thống học tập',
      description: 'Học liệu số hoá trọn bộ Lớp 10, 11, 12 kèm sơ đồ tư duy và thẻ ghi nhớ.',
      view: 'student',
      icon: BookOpen,
    },
    {
      title: 'Trợ lý AI thông minh',
      description: 'Tra cứu kiến thức địa phương chính xác theo tài liệu gốc và giọng nói.',
      view: 'ai',
      icon: Bot,
    },
    {
      title: 'Kho tài nguyên',
      description: 'Bản đồ khám phá 9 địa danh Đà Nẵng cùng kho tư liệu ảnh, văn bản lịch sử.',
      view: 'discovery',
      icon: FolderOpen,
    },
    {
      title: 'Công cụ hỗ trợ giáo viên',
      description: 'Soạn giáo án 5512, tạo slide trình chiếu và ngân hàng câu hỏi kiểm duyệt.',
      view: 'teacher',
      icon: Presentation,
    },
  ];

  // Exact 8 active subsystems preserved from existing platform
  const featureCards: Array<{
    title: string;
    description: string;
    view: AppView;
    icon: typeof BookOpen;
    actionLabel: string;
  }> = [
    {
      title: 'Kho học liệu Lớp 10–11–12',
      description:
        'Đầy đủ 16 chủ đề THPT (5 chủ đề lớp 10, 6 chủ đề PDF lớp 11, 5 chủ đề lớp 12) kèm thẻ ghi nhớ và sơ đồ tư duy.',
      view: 'student',
      icon: BookOpen,
      actionLabel: 'Mở kho học liệu',
    },
    {
      title: 'Trợ lý LOCAL AI & Voice',
      description:
        'Giải đáp kiến thức dựa trên tài liệu chính thức cả 3 khối lớp, phân tách rõ A–B–C và hỗ trợ giọng nói.',
      view: 'ai',
      icon: Mic,
      actionLabel: 'Hỏi LOCAL AI',
    },
    {
      title: 'Ngân hàng câu hỏi & Kiểm tra',
      description:
        '6 dạng câu hỏi theo 4 mức độ nhận thức, lọc theo khối lớp hoặc chủ đề, làm bài tính giờ và giải thích chi tiết.',
      view: 'assessment',
      icon: GraduationCap,
      actionLabel: 'Làm bài kiểm tra',
    },
    {
      title: '8 Trò chơi học tập',
      description:
        'Giải mã nhân vật, ô chữ, ghép cặp sự kiện, khám phá Tuồng và vòng quay kiến thức cho cả 3 khối lớp.',
      view: 'games',
      icon: Gamepad2,
      actionLabel: 'Vào sân chơi',
    },
    {
      title: 'Bản đồ khám phá Đà Nẵng',
      description:
        'Bản đồ tương tác 9 địa danh lịch sử – văn hoá và kho tư liệu số gắn với chương trình Giáo dục địa phương THPT.',
      view: 'discovery',
      icon: MapPin,
      actionLabel: 'Xem bản đồ số',
    },
    {
      title: 'Không gian Giáo viên AI',
      description:
        'Soạn giáo án 5512, tạo slide trình chiếu, sinh câu hỏi có duyệt sửa cho Lớp 10, 11 và 12.',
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
        'Quản lý tài khoản, lớp học các khối, kiểm duyệt ngân hàng câu hỏi, cấu hình AI và sao lưu JSON.',
      view: 'admin',
      icon: Shield,
      actionLabel: 'Bảng Quản trị',
    },
  ];

  const gradeBlocks: Array<{
    grade: GradeLevel;
    label: string;
    countText: string;
    summary: string;
    highlights: string;
    featuredNote?: string;
  }> = [
    {
      grade: 10,
      label: 'KHỐI 10',
      countText: '5 Chủ đề · 10 Bài học',
      summary:
        'Khám phá nền tảng tự nhiên, tín ngưỡng dân gian, làng nghề truyền thống và đa dạng sinh học thành phố Đà Nẵng.',
      highlights: 'Vị trí địa lí · Tín ngưỡng · Lễ hội · Ngành nghề · Bán đảo Sơn Trà',
    },
    {
      grade: 11,
      label: 'KHỐI 11',
      countText: '6 Chủ đề · 13 Bài học',
      summary:
        'Trọng tâm truyền thống yêu nước, di tích lịch sử, văn học viết, nghệ thuật Tuồng, an sinh xã hội và du lịch bền vững.',
      highlights: 'Thành Điện Hải · Ngũ Hành Sơn · Tuồng đất Quảng · 5 Không 3 Có 4 An',
      featuredNote: 'Kèm bản PDF chính thức 70 trang',
    },
    {
      grade: 12,
      label: 'KHỐI 12',
      countText: '5 Chủ đề · 10 Bài học',
      summary:
        'Nghiên cứu danh nhân đất Quảng, văn học – nghệ thuật từ 1945 đến nay, quá trình đô thị hoá và định hướng nghề nghiệp.',
      highlights: 'Danh nhân lịch sử · Văn học sau 1945 · Đô thị hoá · Hướng nghiệp THPT',
    },
  ];

  return (
    <div>
      {/* B. Hero Section (Crisp White Canvas) */}
      <section className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <p className="text-xs font-bold tracking-wide text-[#1d4ed8]">
                  NỀN TẢNG GIÁO DỤC ĐỊA PHƯƠNG TP ĐÀ NẴNG · THPT (LỚP 10 · 11 · 12)
                </p>
                <h1 className="font-display headline-balance text-3xl font-extrabold tracking-tight text-[#0f2847] sm:text-4xl lg:text-[2.75rem] leading-[1.15]">
                  KIẾN TẠO TƯƠNG LAI BẰNG TRI THỨC
                </h1>
                <p className="text-base sm:text-lg font-semibold text-slate-800">
                  LOCAL EDU AI+ — Giải pháp chuyển đổi số trong dạy và học môn Giáo dục địa phương thành phố Đà Nẵng
                </p>
                <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600 max-w-xl">
                  Nền tảng giáo dục số ứng dụng trí tuệ nhân tạo hỗ trợ học sinh và giáo viên THPT tiếp cận trọn vẹn 16 chủ đề Lớp 10, 11 và 12 theo tài liệu chính thức, kết hợp tra cứu AI trích dẫn đúng trang, kiểm tra đánh giá trực tuyến và bản đồ di sản số Đà Nẵng.
                </p>
              </div>

              <div className="space-y-4 pt-1">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('student')}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0f2847] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1d4ed8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>BẮT ĐẦU KHÁM PHÁ</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('gioi-thieu')}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#0f2847] hover:border-[#1d4ed8] hover:text-[#1d4ed8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>TÌM HIỂU THÊM</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
                  <a
                    href={pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#1d4ed8] hover:underline"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Mở PDF gốc Lớp 11 (70 trang)</span>
                  </a>
                  <span aria-hidden="true" className="hidden sm:inline">·</span>
                  <span>Đồng bộ dữ liệu học tập cho Học sinh, Giáo viên & Quản trị</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-68 sm:h-88 lg:h-full min-h-[290px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
                {!failedImages['hero'] ? (
                  <img
                    src="/src/assets/images/hero_danang_skyline_1796223912813.jpg"
                    alt="Toàn cảnh thành phố Đà Nẵng với Cầu Rồng, sông Hàn và đường chân trời đô thị"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, hero: true }))
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#0f2847] p-6 text-white">
                    <span className="font-display text-lg font-bold">
                      LOCAL EDU AI+ · Giáo dục địa phương Đà Nẵng THPT
                    </span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#091b33]/80 via-[#091b33]/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <p className="font-display text-sm font-bold">
                    Thành phố Đà Nẵng · Tri thức Giáo dục địa phương THPT
                  </p>
                  <p className="text-xs text-slate-200 mt-0.5">
                    Cầu Rồng – Sông Hàn và hành trình số hoá học liệu Lớp 10, 11, 12 trên LOCAL EDU AI+
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column quantitative KPI strip */}
          <div className="mt-10 grid grid-cols-2 gap-6 border-t border-slate-200 pt-7 lg:grid-cols-4">
            <div>
              <p className="font-mono-data text-2xl sm:text-3xl font-bold text-[#0f2847] tabular-nums">
                {topics.length}
              </p>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Chủ đề chính thức Lớp 10 · 11 · 12
              </p>
            </div>
            <div>
              <p className="font-mono-data text-2xl sm:text-3xl font-bold text-[#0f2847] tabular-nums">
                {totalLessons}
              </p>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Bài học số hoá đầy đủ công cụ
              </p>
            </div>
            <div>
              <p className="font-mono-data text-2xl sm:text-3xl font-bold text-[#1d4ed8] tabular-nums">
                8
              </p>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Trò chơi & Phân hệ tương tác
              </p>
            </div>
            <div>
              <p className="font-mono-data text-2xl sm:text-3xl font-bold text-[#1d4ed8] tabular-nums">
                9
              </p>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Địa danh lịch sử – văn hoá trên bản đồ
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* C. System Overview Row (4 Horizontal Cards on Light Gray Canvas) */}
      <section className="bg-slate-50 border-b border-slate-200 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {systemHighlights.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => onNavigate(item.view)}
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left hover:border-[#1d4ed8] hover:shadow-sm transition-all cursor-pointer"
                >
                  <div className="space-y-3">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#1d4ed8] group-hover:bg-[#0f2847] group-hover:text-white transition-colors">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h2 className="font-display text-base font-bold text-[#0f2847]">
                      {item.title}
                    </h2>
                    <p className="text-xs leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#1d4ed8]">
                    <span>Truy cập ngay</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* D. About LOCAL EDU AI+ (2-Column Split on White) */}
      <section id="gioi-thieu" className="scroll-mt-20 bg-white border-b border-slate-200 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-5">
              <div className="relative h-64 sm:h-80 lg:h-full min-h-[280px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                {!failedImages['about'] ? (
                  <img
                    src="/src/assets/images/landmark_marble_mountains_1796223916108.jpg"
                    alt="Danh thắng Ngũ Hành Sơn và toàn cảnh bờ biển thành phố Đà Nẵng"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, about: true }))
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-slate-100 p-6 text-[#0f2847]">
                    <span className="font-display text-base font-bold">
                      Chuyển đổi số Giáo dục địa phương TP Đà Nẵng
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div className="space-y-2.5">
                <p className="text-xs font-bold tracking-wide text-[#1d4ed8]">
                  GIỚI THIỆU DỰ ÁN LOCAL EDU AI+
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0f2847] leading-snug">
                  Kết nối tri thức địa phương Đà Nẵng với công nghệ AI hiện đại
                </h2>
                <p className="text-sm leading-relaxed text-slate-600">
                  Dự án được xây dựng nhằm giải quyết nhu cầu số hoá học liệu, cá nhân hoá việc tự học và giảm tải công tác soạn giảng môn Giáo dục địa phương cấp THPT trên địa bàn thành phố Đà Nẵng.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
                  <h3 className="font-display text-sm font-bold text-[#0f2847]">
                    Sứ mệnh của dự án
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600">
                    Đưa tri thức lịch sử, văn hoá, địa lí và định hướng phát triển thành phố Đà Nẵng đến gần hơn với học sinh THPT bằng trải nghiệm trực quan, chuẩn mực.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
                  <h3 className="font-display text-sm font-bold text-[#0f2847]">
                    Mục tiêu chuyển đổi số giáo dục
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600">
                    Chuẩn hoá kho bài giảng, ngân hàng câu hỏi 4 mức độ và theo dõi tiến độ học tập liên thông cho cả 3 khối Lớp 10, 11, 12.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
                  <h3 className="font-display text-sm font-bold text-[#0f2847]">
                    Vai trò của AI trong dạy và học
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600">
                    LOCAL AI đối chiếu trực tiếp tài liệu chính thức, trích dẫn số trang, hỗ trợ đọc giọng nói và gợi ý giáo án 5512, slide, câu hỏi có giáo viên kiểm duyệt.
                  </p>
                </div>

                <div className="rounded-xl border border-amber-200 bg-[#fefce8] p-4 space-y-1.5">
                  <h3 className="font-display text-sm font-bold text-[#0f2847]">
                    Đối tượng sử dụng chính
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-700">
                    <strong>Học sinh THPT</strong> (tự học, thi thử, chơi trò chơi),{' '}
                    <strong>Giáo viên</strong> (soạn giảng AI, quản lý lớp) và{' '}
                    <strong>Quản trị viên</strong> (vận hành dữ liệu, phân quyền).
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* E. 8 Core Active Subsystems */}
      <section id="phan-he" className="scroll-mt-20 bg-slate-50 border-b border-slate-200 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-7">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-wide text-[#1d4ed8]">
              KIẾN TRÚC CHỨC NĂNG ĐẦY ĐỦ
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0f2847] mt-1">
              8 phân hệ đang hoạt động trong LOCAL EDU AI+
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">
              Toàn bộ phân hệ kết nối chung cơ sở dữ liệu và tài khoản phân quyền Học sinh – Giáo viên – Quản trị viên.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featureCards.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => onNavigate(item.view)}
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left hover:border-[#1d4ed8] hover:shadow-sm transition-all cursor-pointer"
                >
                  <div className="space-y-3">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-[#0f2847] group-hover:bg-[#0f2847] group-hover:text-white transition-colors">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-base font-bold text-[#0f2847]">
                      {item.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1d4ed8] group-hover:text-[#0f2847]">
                    <span>{item.actionLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* F. Dedicated Grade Blocks (10 / 11 / 12) + Curriculum Topic Grid */}
      <section id="chuong-trinh-hoc" className="scroll-mt-20 bg-white border-b border-slate-200 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          {/* 3 Dedicated Grade Cards */}
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold tracking-wide text-[#1d4ed8]">
                  CHƯƠNG TRÌNH GIÁO DỤC ĐỊA PHƯƠNG THPT
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0f2847] mt-1">
                  Lộ trình học tập dành riêng cho từng khối lớp
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('discovery')}
                className="text-sm font-semibold text-[#1d4ed8] hover:text-[#0f2847] self-start sm:self-auto cursor-pointer"
              >
                Mở bản đồ & Kho tư liệu số →
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {gradeBlocks.map((block) => (
                <div
                  key={block.grade}
                  className={`flex flex-col justify-between rounded-2xl border p-6 transition-all ${
                    block.grade === 11
                      ? 'border-[#1d4ed8] bg-blue-50/25 shadow-xs'
                      : 'border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-lg font-extrabold text-[#0f2847]">
                        {block.label}
                      </span>
                      <span className="text-xs font-semibold text-[#1d4ed8] tabular-nums">
                        {block.countText}
                      </span>
                    </div>

                    {block.featuredNote && (
                      <div className="rounded-lg edu-callout-yellow px-3 py-1.5 text-xs font-semibold">
                        {block.featuredNote}
                      </div>
                    )}

                    <p className="text-sm leading-relaxed text-slate-700">
                      {block.summary}
                    </p>

                    <p className="text-xs font-medium text-slate-500 pt-1">
                      {block.highlights}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-200 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleEnterGrade(block.grade)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f2847] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1d4ed8] transition-colors cursor-pointer"
                    >
                      <span>Vào học Lớp {block.grade}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSwitchGrade(block.grade)}
                      className="text-xs font-semibold text-[#1d4ed8] hover:underline cursor-pointer"
                    >
                      Xem {block.grade === 11 ? '6' : '5'} chủ đề ↓
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive 16 Topics Browser */}
          <div className="space-y-6 pt-4 border-t border-slate-200">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0f2847]">
                  {gradeTab === 'all'
                    ? 'Toàn bộ 16 chủ đề Giáo dục địa phương THPT Đà Nẵng'
                    : GRADE_TITLES[gradeTab].title}
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  {gradeTab === 'all'
                    ? 'Tổng hợp đầy đủ 3 khối lớp: Lớp 10 (5 chủ đề), Lớp 11 (6 chủ đề PDF) và Lớp 12 (5 chủ đề).'
                    : GRADE_TITLES[gradeTab].subtitle}
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Chọn khối lớp"
                className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 self-start lg:self-auto"
              >
                {([
                  { id: 10 as const, label: 'Lớp 10 (5 CĐ)' },
                  { id: 11 as const, label: 'Lớp 11 (6 CĐ)' },
                  { id: 12 as const, label: 'Lớp 12 (5 CĐ)' },
                  { id: 'all' as const, label: 'Tất cả 3 khối' },
                ]).map((g) => (
                  <button
                    key={String(g.id)}
                    type="button"
                    role="tab"
                    aria-selected={gradeTab === g.id}
                    onClick={() => handleSwitchGrade(g.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                      gradeTab === g.id
                        ? 'bg-[#0f2847] text-white shadow-xs'
                        : 'text-slate-700 hover:text-[#0f2847]'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {displayedTopics.map((topic) => {
                const grade = topic.grade ?? getTopicGrade(topic.id);
                const imgSrc = TOPIC_CARD_IMAGES[topic.id];
                const showImage = imgSrc && !failedImages[`topic-${topic.id}`];

                return (
                  <article
                    key={topic.id}
                    className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white hover:border-[#1d4ed8] hover:shadow-sm transition-all"
                  >
                    <div className="relative h-44 w-full overflow-hidden bg-slate-100">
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
                          <span className="font-semibold text-[#1d4ed8]">
                            Lớp {grade} · {grade === 11 ? `Chủ đề ${topic.id}` : topic.code}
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

                        <h4 className="font-display text-base font-bold text-[#0f2847] leading-snug">
                          {topic.title}
                        </h4>

                        <p className="text-xs leading-relaxed text-slate-600 line-clamp-3">
                          {topic.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                        <span className="text-xs text-slate-500 tabular-nums">
                          {grade === 11
                            ? `PDF trang ${topic.pdfPageRange}`
                            : `Tài liệu Lớp ${grade} · Tr.${topic.docPageRange}`}
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectTopic(topic.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#0f2847] hover:bg-[#0f2847] hover:text-white transition-colors cursor-pointer"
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
          </div>
        </div>
      </section>

      {/* Tin tức & Cập nhật học liệu (#tin-tuc) */}
      <section id="tin-tuc" className="scroll-mt-20 bg-slate-50 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs font-bold tracking-wide text-[#1d4ed8]">
                TIN TỨC & HOẠT ĐỘNG HỌC THUẬT
              </p>
              <h2 className="font-display text-2xl font-bold text-[#0f2847] mt-1">
                Điểm nhấn triển khai Giáo dục địa phương số
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#1d4ed8]">
                  Học liệu chuẩn hoá · Lớp 10 · 11 · 12
                </p>
                <h3 className="font-display text-base font-bold text-[#0f2847]">
                  Liên thông kiến thức 16 chủ đề Giáo dục địa phương THPT Đà Nẵng
                </h3>
                <p className="text-xs leading-relaxed text-slate-600">
                  Cập nhật đầy đủ 5 chủ đề Lớp 10, 6 chủ đề PDF gốc Lớp 11 và 5 chủ đề Lớp 12 cùng hệ thống thẻ ghi nhớ, sơ đồ tư duy và câu hỏi củng cố theo từng trang tài liệu.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('student')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f2847] hover:text-[#1d4ed8] self-start cursor-pointer"
              >
                <span>Khám phá ngay</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </article>

            <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#1d4ed8]">
                  Bản đồ số & Tư liệu · 9 địa danh
                </p>
                <h3 className="font-display text-base font-bold text-[#0f2847]">
                  Khám phá Thành Điện Hải, Ngũ Hành Sơn, Sông Hàn trên bản đồ đa lớp
                </h3>
                <p className="text-xs leading-relaxed text-slate-600">
                  Chuyển đổi linh hoạt giữa bản đồ phố, ảnh vệ tinh và bản đồ vector tích hợp kèm kho tư liệu ảnh lịch sử – văn hoá có phóng to kiểm chứng.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('discovery')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f2847] hover:text-[#1d4ed8] self-start cursor-pointer"
              >
                <span>Mở bản đồ khám phá</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </article>

            <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#1d4ed8]">
                  Đổi mới kiểm tra đánh giá · AI & Trò chơi
                </p>
                <h3 className="font-display text-base font-bold text-[#0f2847]">
                  8 trò chơi tương tác và trợ lý soạn giảng 5512 dành cho giáo viên
                </h3>
                <p className="text-xs leading-relaxed text-slate-600">
                  Học sinh luyện tập qua ô chữ, ghép cặp, vòng quay kiến thức; giáo viên tạo kế hoạch bài dạy, bộ slide trình chiếu và đề kiểm tra có kiểm duyệt.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('games')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f2847] hover:text-[#1d4ed8] self-start cursor-pointer"
              >
                <span>Trải nghiệm sân chơi & AI</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
