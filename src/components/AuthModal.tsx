import { useState } from 'react';
import { LogOut, ShieldCheck, UserCheck, X } from 'lucide-react';
import type { User } from '../types/edu';
import {
  apiRequest,
  type AppView,
  type AuthResult,
  type TeacherRegisterResult,
} from '../utils/api';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onAuthenticated: (result: AuthResult) => void;
  onLogout: () => void;
  onNavigate: (view: AppView) => void;
}

export function AuthModal({
  isOpen,
  onClose,
  user,
  onAuthenticated,
  onLogout,
  onNavigate,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'register_teacher'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [classCode, setClassCode] = useState('GD11-A1');
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        const res = await apiRequest<AuthResult>('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });
        onAuthenticated(res);
        onClose();
      } else if (mode === 'register') {
        const res = await apiRequest<AuthResult>('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({ email, password, fullName, classCode }),
        });
        onAuthenticated(res);
        onClose();
      } else {
        const res = await apiRequest<TeacherRegisterResult>('/api/auth/register-teacher', {
          method: 'POST',
          body: JSON.stringify({ email, password, fullName, inviteCode }),
        });
        if (!res.pendingApproval && res.token && res.user) {
          onAuthenticated({ token: res.token, user: res.user });
          onClose();
        } else {
          setNotice(
            res.message ||
              'Đã gửi yêu cầu đăng ký tài khoản Giáo viên. Vui lòng chờ Quản trị viên phê duyệt để đăng nhập.'
          );
          setMode('login');
          setInviteCode('');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể xác thực tài khoản.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail: string, demoPassword: string) => {
    setError(null);
    setLoading(true);
    try {
      const res = await apiRequest<AuthResult>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: demoEmail, password: demoPassword }),
      });
      onAuthenticated(res);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng nhập tài khoản dùng thử thất bại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white p-4 sm:p-6 shadow-xl border border-slate-200 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <h2 id="auth-modal-title" className="font-display text-lg font-bold text-[#0f2847]">
            {user ? 'Tài khoản đang đăng nhập' : 'Đăng nhập LOCAL EDU AI+'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ tài khoản"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {user ? (
          <div className="pt-5 space-y-5">
            <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0f2847]">
                <UserCheck className="h-4 w-4 text-[#1d4ed8]" />
                <span>{user.fullName}</span>
              </div>
              <p className="text-xs text-slate-600">{user.email}</p>
              <p className="text-xs text-slate-600">
                Vai trò:{' '}
                <strong className="text-slate-900">
                  {user.role === 'teacher'
                    ? 'Giáo viên'
                    : user.role === 'admin'
                    ? 'Quản trị viên'
                    : 'Học sinh'}
                </strong>
                {user.className ? ` · ${user.className}` : ''}
                {user.isDemo ? ' · [DEMO]' : ''}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onNavigate('student');
                  onClose();
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-[#0f2847] hover:border-[#1d4ed8] hover:bg-blue-50/40 cursor-pointer"
              >
                Không gian Học sinh
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate(user.role === 'admin' ? 'admin' : 'teacher');
                  onClose();
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-[#0f2847] hover:border-[#1d4ed8] hover:bg-blue-50/40 cursor-pointer"
              >
                {user.role === 'admin' ? 'Không gian Quản trị' : 'Không gian Giáo viên'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#0f2847] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1e3a5f] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Đăng xuất</span>
            </button>
          </div>
        ) : (
          <div className="pt-4 space-y-5">
            <div className="flex items-center rounded-lg bg-slate-100 p-1 gap-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`rounded-md py-1.5 px-2.5 sm:px-3 sm:flex-1 text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-[#0f2847] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                  setNotice(null);
                }}
                className={`flex-1 rounded-md py-1.5 px-2 text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'bg-white text-[#0f2847] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Đăng ký Học sinh
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register_teacher');
                  setError(null);
                  setNotice(null);
                }}
                className={`flex-1 rounded-md py-1.5 px-2 text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  mode === 'register_teacher'
                    ? 'bg-white text-[#0f2847] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Đăng ký Giáo viên
              </button>
            </div>

            {notice && (
              <div
                role="status"
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800"
              >
                {notice}
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {(mode === 'register' || mode === 'register_teacher') && (
                <div>
                  <label
                    htmlFor="auth-fullname"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Họ và tên
                  </label>
                  <input
                    id="auth-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={
                      mode === 'register_teacher' ? 'Thầy/Cô Nguyễn Thị Lan' : 'Nguyễn Văn An'
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              )}

              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-classcode"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Mã lớp (GD10-A1, GD11-A1, GD12-A1...)
                  </label>
                  <input
                    id="auth-classcode"
                    type="text"
                    value={classCode}
                    onChange={(e) => setClassCode(e.target.value)}
                    placeholder="GD11-A1"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm uppercase focus:border-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              )}

              {mode === 'register_teacher' && (
                <div>
                  <label
                    htmlFor="auth-invite-code"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Mã mời Giáo viên (tuỳ chọn)
                  </label>
                  <input
                    id="auth-invite-code"
                    type="text"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    placeholder="Nhập mã do Quản trị viên cấp (nếu có)"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                    Có mã mời sẽ kích hoạt ngay Không gian Giáo viên. Nếu chưa có mã, để trống để gửi yêu cầu chờ Quản trị viên phê duyệt.
                  </p>
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={
                    mode === 'register_teacher' ? 'giaovien@thpt.edu.vn' : 'hocsinh@localedu.vn'
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Mật khẩu
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-[#1d4ed8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1e40af] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {loading
                  ? 'Đang xử lý...'
                  : mode === 'login'
                  ? 'Đăng nhập'
                  : mode === 'register'
                  ? 'Tạo tài khoản Học sinh'
                  : 'Đăng ký tài khoản Giáo viên'}
              </button>
            </form>

            <div className="border-t border-slate-200 pt-4 space-y-2.5">
              <p className="text-xs font-semibold text-slate-700">
                [DEMO] Đăng nhập nhanh tài khoản dùng thử:
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoLogin('hocsinh@localedu.vn', 'HocSinh@11')}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0f2847] hover:border-[#1d4ed8] hover:bg-blue-50/50 transition-colors cursor-pointer"
                >
                  [DEMO] Học sinh 11
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoLogin('giaovien@localedu.vn', 'GiaoVien@11')}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0f2847] hover:border-[#1d4ed8] hover:bg-blue-50/50 transition-colors cursor-pointer"
                >
                  [DEMO] Giáo viên
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  onNavigate('admin');
                  onClose();
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#0f2847] cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#1d4ed8]" />
                <span>Thiết lập / Truy cập Không gian Quản trị</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
