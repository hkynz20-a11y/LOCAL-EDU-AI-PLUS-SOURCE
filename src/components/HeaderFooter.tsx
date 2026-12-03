import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { User } from '../types/edu';
import type { AppView } from '../utils/api';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  user: User | null;
  onOpenAuth: () => void;
  onLogout: () => void;
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'home', label: 'Trang chủ' },
  { id: 'student', label: 'Học tập' },
  { id: 'assessment', label: 'Kiểm tra' },
  { id: 'discovery', label: 'Khám phá' },
  { id: 'ai', label: 'LOCAL AI' },
];

export function Header({
  activeView,
  onNavigate,
  user,
  onOpenAuth,
  onLogout,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (view: AppView) => {
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 glass-header no-print">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark (Top Bar Contract) */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-lg font-extrabold tracking-tight text-sky-900 hover:text-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          LOCAL EDU AI+
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeView === item.id ||
              (item.id === 'student' && activeView === 'games');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-sky-700 font-semibold'
                    : 'text-slate-600 hover:text-sky-800'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-sky-600 rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => {
                if (user.role === 'teacher') handleNav('teacher');
                else if (user.role === 'admin') handleNav('admin');
                else onOpenAuth();
              }}
              onDoubleClick={onLogout}
              title="Nhấn để mở không gian vai trò hoặc quản lý tài khoản"
              className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-800 transition-colors whitespace-nowrap shrink-0 max-w-[200px] truncate cursor-pointer"
            >
              {user.fullName}
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="hidden sm:inline-flex items-center rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Đăng nhập
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center rounded-lg border border-sky-200 bg-white/90 p-2 text-slate-700 hover:bg-sky-50 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-sky-100 bg-white/95 px-4 py-3 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium whitespace-nowrap ${
                  activeView === item.id
                    ? 'bg-sky-50 text-sky-800 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav('games')}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              Trò chơi
            </button>
            <button
              type="button"
              onClick={() => handleNav('teacher')}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              Giáo viên
            </button>
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              Quản trị
            </button>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
            {user ? (
              <>
                <span className="text-xs font-medium text-slate-700 truncate">
                  {user.fullName} ({user.role === 'teacher' ? 'Giáo viên' : user.role === 'admin' ? 'Quản trị' : 'Học sinh'})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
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
                className="w-full rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white"
              >
                Đăng nhập / Đăng ký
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
    <footer className="mt-16 border-t border-sky-200/70 bg-white/80 backdrop-blur-md no-print">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="space-y-2.5">
            <h3 className="font-display text-base font-bold text-sky-900">
              LOCAL EDU AI+
            </h3>
            <p className="text-sm leading-relaxed text-slate-600">
              Giải pháp chuyển đổi số trong dạy và học môn Giáo dục địa phương thành phố Đà Nẵng lớp 11.
            </p>
            <p className="text-xs text-slate-500">
              {footerContact || 'Sở GD&ĐT TP Đà Nẵng · Trường THPT Bắc Trà My'}
            </p>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-display text-sm font-semibold text-slate-900">
              Không gian học tập & giảng dạy
            </h4>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm text-slate-600">
              <button type="button" onClick={() => onNavigate('student')} className="text-left hover:text-sky-700 cursor-pointer">
                Học liệu 6 chủ đề
              </button>
              <button type="button" onClick={() => onNavigate('teacher')} className="text-left hover:text-sky-700 cursor-pointer">
                Không gian Giáo viên
              </button>
              <button type="button" onClick={() => onNavigate('games')} className="text-left hover:text-sky-700 cursor-pointer">
                Trò chơi học tập
              </button>
              <button type="button" onClick={() => onNavigate('admin')} className="text-left hover:text-sky-700 cursor-pointer">
                Không gian Quản trị
              </button>
              <button type="button" onClick={() => onNavigate('assessment')} className="text-left hover:text-sky-700 cursor-pointer">
                Kiểm tra trực tuyến
              </button>
              <button type="button" onClick={() => onNavigate('discovery')} className="text-left hover:text-sky-700 cursor-pointer">
                Bản đồ & Tư liệu số
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-display text-sm font-semibold text-slate-900">
              Nguồn học liệu & Quy tắc dữ liệu
            </h4>
            <p className="text-xs leading-relaxed text-slate-600">
              {dataPolicy ||
                'Mọi nội dung chính thức được số hoá theo Tài liệu Giáo dục địa phương thành phố Đà Nẵng lớp 11 (năm học 2025–2026).'}
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200/80 pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <span>LOCAL EDU AI+ · Chương trình Giáo dục địa phương TP Đà Nẵng Lớp 11</span>
          <span>6 Chủ đề chính thức · Tham chiếu số trang gốc tài liệu</span>
        </div>
      </div>
    </footer>
  );
}
