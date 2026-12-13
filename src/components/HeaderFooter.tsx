import { useState } from 'react';
import { GraduationCap, Menu, User as UserIcon, X } from 'lucide-react';
import type { User } from '../types/edu';
import type { AppView } from '../utils/api';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onNavigateSection: (sectionId: string) => void;
  user: User | null;
  onOpenAuth: () => void;
  onLogout: () => void;
}

type NavEntry =
  | { id: string; label: string; kind: 'view'; view: AppView; activeViews: AppView[] }
  | { id: string; label: string; kind: 'section'; sectionId: string };

const NAV_ENTRIES: NavEntry[] = [
  { id: 'home', label: 'Trang chủ', kind: 'view', view: 'home', activeViews: ['home'] },
  { id: 'about', label: 'Giới thiệu', kind: 'section', sectionId: 'gioi-thieu' },
  {
    id: 'curriculum',
    label: 'Chương trình học',
    kind: 'view',
    view: 'student',
    activeViews: ['student', 'games', 'assessment'],
  },
  { id: 'ai', label: 'Hệ thống AI', kind: 'view', view: 'ai', activeViews: ['ai'] },
  {
    id: 'resources',
    label: 'Tài nguyên học tập',
    kind: 'view',
    view: 'discovery',
    activeViews: ['discovery'],
  },
  { id: 'news', label: 'Tin tức', kind: 'section', sectionId: 'tin-tuc' },
  { id: 'contact', label: 'Liên hệ', kind: 'section', sectionId: 'lien-he' },
];

export function Header({
  activeView,
  onNavigate,
  onNavigateSection,
  user,
  onOpenAuth,
  onLogout,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleEntryClick = (entry: NavEntry) => {
    if (entry.kind === 'view') {
      onNavigate(entry.view);
    } else {
      onNavigateSection(entry.sectionId);
    }
    setMobileMenuOpen(false);
  };

  const handleDirectView = (view: AppView) => {
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 edu-header no-print">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Left: Crisp Navy + Wordmark */}
        <button
          type="button"
          onClick={() => handleDirectView('home')}
          className="inline-flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer group"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#0f2847] text-white group-hover:bg-[#1d4ed8] transition-colors">
            <GraduationCap className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight text-[#0f2847] whitespace-nowrap">
            LOCAL EDU AI+
          </span>
        </button>

        {/* Center: Clean Horizontal Navigation */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden lg:flex items-center gap-5 xl:gap-6 text-[13px] font-semibold text-slate-700"
        >
          {NAV_ENTRIES.map((entry) => {
            const isActive =
              entry.kind === 'view' && entry.activeViews.includes(activeView);
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => handleEntryClick(entry)}
                className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#1d4ed8]'
                    : 'text-slate-700 hover:text-[#0f2847]'
                }`}
              >
                {entry.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#1d4ed8] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Account / Login Action + Mobile Menu Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => {
                if (user.role === 'teacher') handleDirectView('teacher');
                else if (user.role === 'admin') handleDirectView('admin');
                else onOpenAuth();
              }}
              onDoubleClick={onLogout}
              title="Mở không gian vai trò hoặc quản lý tài khoản"
              className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-[#0f2847] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1d4ed8] transition-colors whitespace-nowrap shrink-0 max-w-[190px] truncate cursor-pointer"
            >
              <UserIcon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{user.fullName}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#0f2847] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1d4ed8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserIcon className="h-3.5 w-3.5" />
              <span>Đăng nhập</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-[#0f2847] hover:bg-slate-50 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Collapsible Mobile / Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3.5 space-y-3 shadow-md">
          <div className="grid grid-cols-2 gap-1.5">
            {NAV_ENTRIES.map((entry) => {
              const isActive =
                entry.kind === 'view' && entry.activeViews.includes(activeView);
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => handleEntryClick(entry)}
                  className={`rounded-lg px-3 py-2.5 text-left text-xs font-semibold whitespace-nowrap ${
                    isActive
                      ? 'bg-[#0f2847] text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {entry.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleDirectView('games')}
              className={`rounded-lg px-3 py-2.5 text-left text-xs font-semibold whitespace-nowrap ${
                activeView === 'games'
                  ? 'bg-[#0f2847] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Trò chơi học tập
            </button>
            <button
              type="button"
              onClick={() => handleDirectView('assessment')}
              className={`rounded-lg px-3 py-2.5 text-left text-xs font-semibold whitespace-nowrap ${
                activeView === 'assessment'
                  ? 'bg-[#0f2847] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Kiểm tra trực tuyến
            </button>
            <button
              type="button"
              onClick={() => handleDirectView('teacher')}
              className={`rounded-lg px-3 py-2.5 text-left text-xs font-semibold whitespace-nowrap ${
                activeView === 'teacher'
                  ? 'bg-[#0f2847] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Không gian Giáo viên
            </button>
            <button
              type="button"
              onClick={() => handleDirectView('admin')}
              className={`rounded-lg px-3 py-2.5 text-left text-xs font-semibold whitespace-nowrap ${
                activeView === 'admin'
                  ? 'bg-[#0f2847] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Không gian Quản trị
            </button>
          </div>

          <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-3">
            {user ? (
              <>
                <span className="text-xs font-medium text-slate-700 truncate">
                  {user.fullName} (
                  {user.role === 'teacher'
                    ? 'Giáo viên'
                    : user.role === 'admin'
                    ? 'Quản trị'
                    : 'Học sinh'}
                  )
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Đăng xuất
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onOpenAuth();
                  setMobileMenuOpen(false);
                }}
                className="w-full rounded-lg bg-[#0f2847] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1d4ed8]"
              >
                Đăng nhập / Đăng ký tài khoản
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

interface FooterProps {
  footerContact: string;
  dataPolicy: string;
  onNavigate: (view: AppView) => void;
}

export function Footer({ footerContact, dataPolicy, onNavigate }: FooterProps) {
  return (
    <footer
      id="lien-he"
      className="mt-12 bg-[#0f2847] text-slate-200 border-t border-[#1e3a5f] no-print"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5 space-y-3">
            <div className="inline-flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-amber-300">
                <GraduationCap className="h-4 w-4" />
              </span>
              <h3 className="font-display text-lg font-extrabold tracking-tight text-white">
                LOCAL EDU AI+
              </h3>
            </div>
            <p className="text-sm leading-relaxed text-slate-300 max-w-md">
              Nền tảng giáo dục số tích hợp trí tuệ nhân tạo hỗ trợ dạy và học môn Giáo dục địa phương thành phố Đà Nẵng cấp THPT (Lớp 10, Lớp 11, Lớp 12).
            </p>
            <p className="text-xs font-medium text-amber-200">
              {footerContact || 'Sở GD&ĐT TP Đà Nẵng · Trường THPT Bắc Trà My'}
            </p>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="font-display text-sm font-bold text-white">
              Các phân hệ trong hệ thống
            </h4>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-300">
              <button
                type="button"
                onClick={() => onNavigate('student')}
                className="text-left hover:text-white transition-colors cursor-pointer"
              >
                Học liệu Lớp 10–11–12
              </button>
              <button
                type="button"
                onClick={() => onNavigate('ai')}
                className="text-left hover:text-white transition-colors cursor-pointer"
              >
                Trợ lý LOCAL AI
              </button>
              <button
                type="button"
                onClick={() => onNavigate('games')}
                className="text-left hover:text-white transition-colors cursor-pointer"
              >
                8 Trò chơi học tập
              </button>
              <button
                type="button"
                onClick={() => onNavigate('teacher')}
                className="text-left hover:text-white transition-colors cursor-pointer"
              >
                Không gian Giáo viên
              </button>
              <button
                type="button"
                onClick={() => onNavigate('assessment')}
                className="text-left hover:text-white transition-colors cursor-pointer"
              >
                Kiểm tra trực tuyến
              </button>
              <button
                type="button"
                onClick={() => onNavigate('discovery')}
                className="text-left hover:text-white transition-colors cursor-pointer"
              >
                Bản đồ & Tư liệu số
              </button>
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="text-left hover:text-white transition-colors cursor-pointer col-span-2"
              >
                Không gian Quản trị Hệ thống
              </button>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="font-display text-sm font-bold text-white">
              Nguồn học liệu & Quy tắc dữ liệu
            </h4>
            <p className="text-xs leading-relaxed text-slate-300">
              {dataPolicy ||
                'Mọi nội dung được số hoá theo Tài liệu Giáo dục địa phương thành phố Đà Nẵng cấp THPT (Lớp 10, 11, 12).'}
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-white/15 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-400">
          <span>
            LOCAL EDU AI+ · Chương trình Giáo dục địa phương TP Đà Nẵng Lớp 10 · 11 · 12
          </span>
          <span>16 Chủ đề chính thức · Tham chiếu số trang gốc tài liệu</span>
        </div>
      </div>
    </footer>
  );
}
