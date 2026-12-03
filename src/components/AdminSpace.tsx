import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import type { Topic, User, UserRole } from '../types/edu';
import {
  apiRequest,
  type AdminOverviewResponse,
  type AuthResult,
} from '../utils/api';

interface AdminSpaceProps {
  topics: Topic[];
  user: User | null;
  onAuthenticated: (res: AuthResult) => void;
  onQuestionsChanged: () => Promise<void>;
  onSettingsChanged: () => Promise<void>;
}

export function AdminSpace({
  topics,
  user,
  onAuthenticated,
  onQuestionsChanged,
  onSettingsChanged,
}: AdminSpaceProps) {
  const [adminStatus, setAdminStatus] = useState<{
    adminClaimed: boolean;
    envPasscodeConfigured: boolean;
  } | null>(null);
  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [tab, setTab] = useState<'users' | 'classes' | 'content' | 'ai' | 'backup'>('users');
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  // First-run setup / admin login state
  const [setupName, setSetupName] = useState('');
  const [setupEmail, setSetupEmail] = useState('');
  const [setupPassword, setSetupPassword] = useState('');

  // Create user state
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('student');
  const [newUserPass, setNewUserPass] = useState('');
  const [newUserClassId, setNewUserClassId] = useState('CLS-11A1');

  // Create class state
  const [clsCode, setClsCode] = useState('');
  const [clsName, setClsName] = useState('');
  const [clsSchool, setClsSchool] = useState('Trường THPT Bắc Trà My – TP Đà Nẵng');

  // Settings state
  const [aiModel, setAiModel] = useState('gemini-4-hydrogen');
  const [rateLimit, setRateLimit] = useState('20');
  const [footerContact, setFooterContact] = useState('');
  const [dataPolicy, setDataPolicy] = useState('');

  const isAdmin = user?.role === 'admin';

  const loadStatusAndData = useCallback(async () => {
    try {
      const st = await apiRequest<{
        adminClaimed: boolean;
        envPasscodeConfigured: boolean;
      }>('/api/auth/admin-status');
      setAdminStatus(st);

      if (isAdmin) {
        const ov = await apiRequest<AdminOverviewResponse>('/api/admin/overview');
        setOverview(ov);
        setAiModel(ov.settings.aiModel);
        setRateLimit(ov.settings.aiRateLimitPerMin);
        setFooterContact(ov.settings.footerContact);
        setDataPolicy(ov.settings.dataPolicy);
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Không thể tải dữ liệu quản trị.');
    }
  }, [isAdmin]);

  useEffect(() => {
    loadStatusAndData();
  }, [loadStatusAndData]);

  const handleBootstrapAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    try {
      const res = await apiRequest<AuthResult>('/api/auth/bootstrap-admin', {
        method: 'POST',
        body: JSON.stringify({
          fullName: setupName,
          email: setupEmail,
          password: setupPassword,
        }),
      });
      onAuthenticated(res);
      setMsg('Đã khởi tạo tài khoản Quản trị viên đầu tiên.');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Không thể khởi tạo Quản trị viên.');
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    try {
      const res = await apiRequest<AuthResult>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: setupEmail, password: setupPassword }),
      });
      if (res.user.role !== 'admin') {
        setErr('Tài khoản này không có quyền Quản trị viên.');
        return;
      }
      onAuthenticated(res);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Đăng nhập quản trị thất bại.');
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    try {
      await apiRequest('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify({
          fullName: newUserName,
          email: newUserEmail,
          role: newUserRole,
          password: newUserPass,
          classId: newUserRole === 'student' ? newUserClassId : null,
        }),
      });
      setNewUserName('');
      setNewUserEmail('');
      setNewUserPass('');
      setMsg('Đã tạo tài khoản mới.');
      await loadStatusAndData();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Không thể tạo tài khoản.');
    }
  };

  const handleDeleteUser = async (id: string) => {
    setErr(null);
    try {
      await apiRequest(`/api/admin/users/${id}`, { method: 'DELETE' });
      await loadStatusAndData();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Không thể xoá tài khoản.');
    }
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    try {
      await apiRequest('/api/admin/classes', {
        method: 'POST',
        body: JSON.stringify({
          code: clsCode,
          name: clsName,
          schoolName: clsSchool,
        }),
      });
      setClsCode('');
      setClsName('');
      setMsg('Đã thêm lớp học mới.');
      await loadStatusAndData();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Không thể tạo lớp học.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    try {
      await apiRequest('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          aiModel,
          aiRateLimitPerMin: rateLimit,
          footerContact,
          dataPolicy,
        }),
      });
      setMsg('Đã cập nhật cấu hình hệ thống.');
      await Promise.all([loadStatusAndData(), onSettingsChanged()]);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Không thể cập nhật cấu hình.');
    }
  };

  const handleDownloadBackup = async () => {
    try {
      const snapshot = await apiRequest<Record<string, unknown>>('/api/admin/backup');
      const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `local-edu-ai-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Không thể xuất sao lưu.');
    }
  };

  const handleUploadRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const res = await apiRequest<{ settingsCount: number }>('/api/admin/restore', {
        method: 'POST',
        body: JSON.stringify(json),
      });
      setMsg(`Đã khôi phục ${res.settingsCount} cấu hình từ tệp sao lưu JSON.`);
      await Promise.all([loadStatusAndData(), onSettingsChanged()]);
    } catch (errRestore) {
      setErr(errRestore instanceof Error ? errRestore.message : 'Tệp sao lưu không hợp lệ.');
    }
  };

  if (!isAdmin) {
    const needsSetup = adminStatus && !adminStatus.adminClaimed && !adminStatus.envPasscodeConfigured;
    return (
      <div className="mx-auto max-w-lg px-4 py-10">
        <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2.5 text-sky-900">
            <ShieldCheck className="h-6 w-6 text-sky-700" />
            <h1 className="font-display text-xl font-bold">
              {needsSetup
                ? 'Thiết lập Quản trị viên lần đầu'
                : 'Đăng nhập Không gian Quản trị'}
            </h1>
          </div>

          <p className="text-xs leading-relaxed text-slate-600">
            {needsSetup
              ? 'Hệ thống chưa có tài khoản Quản trị viên. Vui lòng tạo tài khoản quản trị đầu tiên (mật khẩu tối thiểu 8 kí tự) để quản lý người dùng, lớp học, cấu hình AI và sao lưu dữ liệu.'
              : 'Đăng nhập bằng tài khoản Quản trị viên đã thiết lập để truy cập bảng điều khiển hệ thống.'}
          </p>

          {err && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {err}
            </div>
          )}

          <form
            onSubmit={needsSetup ? handleBootstrapAdmin : handleAdminLogin}
            className="space-y-3.5"
          >
            {needsSetup && (
              <div>
                <label htmlFor="adm-name" className="block text-xs font-semibold text-slate-700 mb-1">
                  Họ và tên Quản trị viên
                </label>
                <input
                  id="adm-name"
                  type="text"
                  required
                  value={setupName}
                  onChange={(e) => setSetupName(e.target.value)}
                  placeholder="Quản trị Trường THPT"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            )}
            <div>
              <label htmlFor="adm-email" className="block text-xs font-semibold text-slate-700 mb-1">
                Email Quản trị
              </label>
              <input
                id="adm-email"
                type="email"
                required
                value={setupEmail}
                onChange={(e) => setSetupEmail(e.target.value)}
                placeholder="admin@localedu.vn"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="adm-pass" className="block text-xs font-semibold text-slate-700 mb-1">
                Mật khẩu
              </label>
              <input
                id="adm-pass"
                type="password"
                required
                minLength={needsSetup ? 8 : 4}
                value={setupPassword}
                onChange={(e) => setSetupPassword(e.target.value)}
                placeholder="Tối thiểu 8 kí tự"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 cursor-pointer"
            >
              {needsSetup ? 'Tạo tài khoản Quản trị' : 'Đăng nhập Quản trị'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      <div className="glass-panel rounded-2xl p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Không gian Quản trị Hệ thống
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Quản lý tài khoản, phân quyền, lớp học, học liệu, cấu hình AI và sao lưu dữ liệu.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-sky-50 p-1 rounded-xl border border-sky-100">
          {[
            { id: 'users' as const, label: 'Tài khoản & Phân quyền' },
            { id: 'classes' as const, label: 'Lớp học' },
            { id: 'content' as const, label: 'Học liệu & Câu hỏi' },
            { id: 'ai' as const, label: 'Cấu hình AI & API' },
            { id: 'backup' as const, label: 'Sao lưu & Khôi phục' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                tab === t.id ? 'bg-white text-sky-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {msg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {msg}
        </div>
      )}
      {err && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {err}
        </div>
      )}

      {overview && tab === 'users' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateUser}
            className="lg:col-span-4 rounded-2xl border border-sky-100 bg-white/95 p-5 space-y-3.5 h-fit"
          >
            <h2 className="font-display text-base font-bold text-slate-900">
              Cấp tài khoản mới
            </h2>
            <input
              type="text"
              required
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
              placeholder="Họ và tên"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="email"
              required
              value={newUserEmail}
              onChange={(e) => setNewUserEmail(e.target.value)}
              placeholder="Email"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <select
              value={newUserRole}
              onChange={(e) => setNewUserRole(e.target.value as UserRole)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="student">Học sinh</option>
              <option value="teacher">Giáo viên</option>
              <option value="admin">Quản trị viên</option>
            </select>
            {newUserRole === 'student' && (
              <select
                value={newUserClassId}
                onChange={(e) => setNewUserClassId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                {overview.classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </select>
            )}
            <input
              type="password"
              required
              minLength={6}
              value={newUserPass}
              onChange={(e) => setNewUserPass(e.target.value)}
              placeholder="Mật khẩu (≥ 6 kí tự)"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-700 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Tạo tài khoản</span>
            </button>
          </form>

          <div className="lg:col-span-8 rounded-2xl border border-sky-100 bg-white/95 p-5 overflow-x-auto">
            <h2 className="font-display text-base font-bold text-slate-900 mb-3">
              Danh sách tài khoản ({overview.users.length})
            </h2>
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2 pr-3">Họ tên</th>
                  <th className="py-2 pr-3">Email</th>
                  <th className="py-2 pr-3">Vai trò</th>
                  <th className="py-2 pr-3">Lớp</th>
                  <th className="py-2">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {overview.users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-2.5 pr-3 font-semibold text-slate-900">
                      {u.fullName} {u.isDemo ? '[DEMO]' : ''}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600">{u.email}</td>
                    <td className="py-2.5 pr-3 font-medium text-sky-900">{u.role}</td>
                    <td className="py-2.5 pr-3 text-slate-600">{u.className || '—'}</td>
                    <td className="py-2.5">
                      {u.id !== user.id && (
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(u.id)}
                          className="text-red-600 hover:underline text-xs font-semibold cursor-pointer"
                        >
                          Xoá
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {overview && tab === 'classes' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateClass}
            className="lg:col-span-4 rounded-2xl border border-sky-100 bg-white/95 p-5 space-y-3.5 h-fit"
          >
            <h2 className="font-display text-base font-bold text-slate-900">
              Thêm lớp học mới
            </h2>
            <input
              type="text"
              required
              value={clsCode}
              onChange={(e) => setClsCode(e.target.value)}
              placeholder="Mã lớp (ví dụ GD11-A2)"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm uppercase"
            />
            <input
              type="text"
              required
              value={clsName}
              onChange={(e) => setClsName(e.target.value)}
              placeholder="Tên lớp (ví dụ Lớp 11A2)"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={clsSchool}
              onChange={(e) => setClsSchool(e.target.value)}
              placeholder="Tên trường"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-sky-700 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              Thêm lớp học
            </button>
          </form>

          <div className="lg:col-span-8 rounded-2xl border border-sky-100 bg-white/95 p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-slate-900">
              Danh sách lớp học ({overview.classes.length})
            </h2>
            {overview.classes.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-slate-200 p-4 flex items-center justify-between"
              >
                <div>
                  <p className="font-bold text-sm text-slate-900">{c.name}</p>
                  <p className="text-xs text-slate-500">{c.school_name}</p>
                </div>
                <span className="font-mono-data text-xs font-bold text-sky-800">
                  {c.code}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {overview && tab === 'content' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-sky-100 bg-white/95 p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-slate-900">
              Kiểm soát phạm vi 6 chủ đề chính thức lớp 11
            </h2>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {topics.map((t) => (
                <div key={t.id} className="rounded-xl border border-slate-200 p-3.5 text-xs space-y-1">
                  <p className="font-bold text-sky-900">
                    Chủ đề {t.id} · {t.lessons.length} bài · Trang {t.docPageRange}
                  </p>
                  <p className="font-semibold text-slate-800">{t.title}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-sky-100 bg-white/95 p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-slate-900">
              Kiểm duyệt ngân hàng câu hỏi ({overview.questions.length} câu)
            </h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {overview.questions.map((q) => (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      [Chủ đề {q.topicId} · {q.status === 'approved' ? 'Đã duyệt' : 'Chờ duyệt'}]{' '}
                      {q.prompt}
                    </p>
                    <p className="text-slate-500 mt-0.5">Đáp án: {q.correctAnswer}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {q.status === 'pending' && (
                      <button
                        type="button"
                        onClick={async () => {
                          await apiRequest(`/api/teacher/questions/${q.id}/approve`, {
                            method: 'POST',
                            body: JSON.stringify({}),
                          });
                          await Promise.all([loadStatusAndData(), onQuestionsChanged()]);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-white font-semibold cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Duyệt</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        await apiRequest(`/api/teacher/questions/${q.id}`, {
                          method: 'DELETE',
                        });
                        await Promise.all([loadStatusAndData(), onQuestionsChanged()]);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-red-700 font-semibold cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Xoá</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {overview && tab === 'ai' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveSettings}
            className="lg:col-span-6 rounded-2xl border border-sky-100 bg-white/95 p-5 space-y-4"
          >
            <div className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-sky-700" />
              <h2 className="font-display text-base font-bold text-slate-900">
                Cấu hình AI, Footer & Chính sách dữ liệu
              </h2>
            </div>

            <div className="rounded-xl bg-sky-50 border border-sky-100 p-3 text-xs text-sky-900">
              Trạng thái khóa Gemini Server-side:{' '}
              <strong>
                {overview.geminiConfigured
                  ? 'Đã cấu hình GEMINI_API_KEY trong môi trường máy chủ'
                  : 'Chưa phát hiện GEMINI_API_KEY trong biến môi trường'}
              </strong>
            </div>

            <div>
              <label htmlFor="set-model" className="block text-xs font-semibold text-slate-700 mb-1">
                Mô hình Gemini mặc định
              </label>
              <input
                id="set-model"
                type="text"
                value={aiModel}
                onChange={(e) => setAiModel(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono-data"
              />
            </div>
            <div>
              <label htmlFor="set-rl" className="block text-xs font-semibold text-slate-700 mb-1">
                Giới hạn tốc độ AI (yêu cầu / phút)
              </label>
              <input
                id="set-rl"
                type="number"
                min={5}
                max={100}
                value={rateLimit}
                onChange={(e) => setRateLimit(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono-data"
              />
            </div>
            <div>
              <label htmlFor="set-footer" className="block text-xs font-semibold text-slate-700 mb-1">
                Thông tin liên hệ chân trang (Footer)
              </label>
              <input
                id="set-footer"
                type="text"
                value={footerContact}
                onChange={(e) => setFooterContact(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="set-policy" className="block text-xs font-semibold text-slate-700 mb-1">
                Chính sách sử dụng học liệu
              </label>
              <textarea
                id="set-policy"
                rows={3}
                value={dataPolicy}
                onChange={(e) => setDataPolicy(e.target.value)}
                className="w-full rounded-lg border border-slate-200 p-3 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-sky-700 px-5 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              Lưu cấu hình
            </button>
          </form>

          <div className="lg:col-span-6 rounded-2xl border border-sky-100 bg-white/95 p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900">
              Thống kê & Nhật ký sử dụng Gemini API
            </h2>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-sky-50 p-3">
                <p className="font-mono-data text-lg font-bold text-sky-900 tabular-nums">
                  {overview.aiStats.totalCalls}
                </p>
                <p className="text-[11px] text-slate-600">Tổng lượt gọi</p>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3">
                <p className="font-mono-data text-lg font-bold text-emerald-900 tabular-nums">
                  {overview.aiStats.successCalls ?? 0}
                </p>
                <p className="text-[11px] text-slate-600">Thành công</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="font-mono-data text-lg font-bold text-slate-900 tabular-nums">
                  {overview.aiStats.avgLatencyMs
                    ? `${Math.round(overview.aiStats.avgLatencyMs)}ms`
                    : '—'}
                </p>
                <p className="text-[11px] text-slate-600">Độ trễ TB</p>
              </div>
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto text-xs">
              {overview.aiLogs.map((l) => (
                <div key={l.id} className="rounded-lg border border-slate-200 p-2.5 flex items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-slate-800">{l.feature}</span> ·{' '}
                    <span className="text-slate-500">{l.model}</span>
                    {l.error_message && (
                      <p className="text-red-700 mt-0.5">{l.error_message}</p>
                    )}
                  </div>
                  <span className="font-mono-data tabular-nums text-slate-600 shrink-0">
                    {l.status} · {l.latency_ms}ms
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'backup' && (
        <div className="rounded-2xl border border-sky-100 bg-white/95 p-6 space-y-5 max-w-2xl">
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-sky-700" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Sao lưu & Phục hồi dữ liệu hệ thống (JSON)
            </h2>
          </div>
          <p className="text-sm text-slate-600">
            Xuất toàn bộ bản sao lưu cấu hình, lớp học, ngân hàng câu hỏi và tiến độ học tập từ cơ sở dữ liệu SQLite, hoặc khôi phục cấu hình từ tệp JSON.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleDownloadBackup}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Tải xuống bản sao lưu JSON</span>
            </button>

            <label className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-5 py-2.5 text-sm font-semibold text-sky-900 hover:bg-sky-100 cursor-pointer">
              <Upload className="h-4 w-4" />
              <span>Khôi phục cấu hình từ JSON</span>
              <input
                type="file"
                accept="application/json"
                onChange={handleUploadRestore}
                className="sr-only"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
