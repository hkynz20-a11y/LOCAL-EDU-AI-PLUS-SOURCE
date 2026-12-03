import { useState } from 'react';
import { LogOut, ShieldCheck, UserCheck, X } from 'lucide-react';
import type { User } from '../types/edu';
import { apiRequest, type AppView, type AuthResult } from '../utils/api';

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
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [classCode, setClassCode] = useState('GD11-A1');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        const res = await apiRequest<AuthResult>('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });
        onAuthenticated(res);
        onClose();
      } else {
        const res = await apiRequest<AuthResult>('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({ email, password, fullName, classCode }),
        });
        onAuthenticated(res);
        onClose();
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-sky-100">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <h2 id="auth-modal-title" className="font-display text-lg font-bold text-slate-900">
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
            <div className="rounded-xl bg-sky-50/70 p-4 border border-sky-100 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-sky-900">
                <UserCheck className="h-4 w-4 text-sky-700" />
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
                className="rounded-lg border border-sky-200 bg-white px-3 py-2.5 text-xs font-semibold text-sky-800 hover:bg-sky-50 cursor-pointer"
              >
                Không gian Học sinh
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate(user.role === 'admin' ? 'admin' : 'teacher');
                  onClose();
                }}
                className="rounded-lg border border-sky-200 bg-white px-3 py-2.5 text-xs font-semibold text-sky-800 hover:bg-sky-50 cursor-pointer"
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
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Đăng xuất</span>
            </button>
          </div>
        ) : (
          <div className="pt-4 space-y-5">
            <div className="flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-sky-800 shadow-sm'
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
                }}
                className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'bg-white text-sky-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Đăng ký Học sinh
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'register' && (
                <>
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
                      placeholder="Nguyễn Văn An"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="auth-classcode"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Mã lớp (mặc định GD11-A1)
                    </label>
                    <input
                      id="auth-classcode"
                      type="text"
                      value={classCode}
                      onChange={(e) => setClassCode(e.target.value)}
                      placeholder="GD11-A1"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                    />
                  </div>
                </>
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
                  placeholder="hocsinh@localedu.vn"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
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
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {loading
                  ? 'Đang xử lý...'
                  : mode === 'login'
                  ? 'Đăng nhập'
                  : 'Tạo tài khoản Học sinh'}
              </button>
            </form>

            <div className="border-t border-slate-100 pt-4 space-y-2.5">
              <p className="text-xs font-semibold text-slate-700">
                [DEMO] Đăng nhập nhanh tài khoản dùng thử:
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoLogin('hocsinh@localedu.vn', 'HocSinh@11')}
                  className="rounded-lg border border-sky-200 bg-sky-50/70 px-3 py-2 text-xs font-semibold text-sky-900 hover:bg-sky-100 transition-colors cursor-pointer"
                >
                  [DEMO] Học sinh 11
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoLogin('giaovien@localedu.vn', 'GiaoVien@11')}
                  className="rounded-lg border border-sky-200 bg-sky-50/70 px-3 py-2 text-xs font-semibold text-sky-900 hover:bg-sky-100 transition-colors cursor-pointer"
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
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-sky-700" />
                <span>Thiết lập / Truy cập Không gian Quản trị</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
