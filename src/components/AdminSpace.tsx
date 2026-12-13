import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  KeyRound,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { getTopicGrade } from '../data/curriculum';
import type { GradeLevel, Topic, User, UserRole } from '../types/edu';
import {
  apiRequest,
  GRADE_LABELS,
  TOPIC_LABELS_SHORT,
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

  // First-run setup / admin login / recovery state
  const [setupName, setSetupName] = useState('');
  const [setupEmail, setSetupEmail] = useState('');
  const [setupPassword, setSetupPassword] = useState('');
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [recoveryPasscode, setRecoveryPasscode] = useState('');
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryNewPass, setRecoveryNewPass] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Authenticated admin change password state
  const [curAdminPass, setCurAdminPass] = useState('');
  const [nextAdminPass, setNextAdminPass] = useState('');

  // Create user state
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('student');
  const [newUserPass, setNewUserPass] = useState('');
  const [newUserClassId, setNewUserClassId] = useState('CLS-11A1');

  // Create class state
  const [clsCode, setClsCode] = useState('');
  const [clsName, setClsName] = useState('');
  const [clsGrade, setClsGrade] = useState<GradeLevel>(11);
  const [clsSchool, setClsSchool] = useState('Trường THPT Bắc Trà My – TP Đà Nẵng');

  // Settings state
  const [aiModel, setAiModel] = useState('gemini-4-hydrogen');
  const [rateLimit, setRateLimit] = useState('20');
  const [footerContact, setFooterContact] = useState('');
  const [dataPolicy, setDataPolicy] = useState('');
  const [teacherInviteCode, setTeacherInviteCode] = useState('');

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
        setTeacherInviteCode(ov.settings.teacherInviteCode ?? '');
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
    setMsg(null);
    setAuthSubmitting(true);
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
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleResetAdminWithPasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    setAuthSubmitting(true);
    try {
      const res = await apiRequest<AuthResult>('/api/auth/reset-admin-password', {
        method: 'POST',
        body: JSON.stringify({
          passcode: recoveryPasscode,
          email: recoveryEmail.trim(),
          newPassword: recoveryNewPass,
        }),
      });
      onAuthenticated(res);
      setRecoveryMode(false);
      setRecoveryPasscode('');
      setRecoveryNewPass('');
      setMsg('Đã đặt lại mật khẩu và đăng nhập Không gian Quản trị thành công.');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Không thể đặt lại mật khẩu Quản trị.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleChangeAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    try {
      await apiRequest('/api/admin/change-password', {
        method: 'POST',
        body: JSON.stringify({
          currentPassword: curAdminPass,
          newPassword: nextAdminPass,
        }),
      });
      setCurAdminPass('');
      setNextAdminPass('');
      setMsg('Đã cập nhật mật khẩu tài khoản Quản trị viên.');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Không thể đổi mật khẩu Quản trị.');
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

  const handleApproveUser = async (id: string) => {
    setErr(null);
    setMsg(null);
    try {
      await apiRequest(`/api/admin/users/${id}/approve`, { method: 'POST' });
      setMsg('Đã phê duyệt và kích hoạt tài khoản Giáo viên.');
      await loadStatusAndData();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Không thể phê duyệt tài khoản.');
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
          grade: clsGrade,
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
          teacherInviteCode,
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
    if (!adminStatus) {
      return (
        <div className="mx-auto max-w-lg px-4 py-10">
          <div className="edu-panel rounded-2xl p-6 sm:p-8 text-center text-sm text-slate-600">
            Đang kiểm tra trạng thái Không gian Quản trị...
          </div>
        </div>
      );
    }

    const needsSetup = !adminStatus.adminClaimed && !adminStatus.envPasscodeConfigured;
    return (
      <div className="mx-auto max-w-lg px-4 py-10">
        <div className="edu-panel rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2.5 text-[#0f2847]">
            <ShieldCheck className="h-6 w-6 text-[#1d4ed8]" />
            <h1 className="font-display text-xl font-bold">
              {needsSetup
                ? 'Thiết lập Quản trị viên lần đầu'
                : recoveryMode
                ? 'Khôi phục mật khẩu Quản trị'
                : 'Đăng nhập Không gian Quản trị'}
            </h1>
          </div>

          {user && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-[#0f2847]">
              Bạn đang đăng nhập bằng tài khoản{' '}
              <strong>{user.role === 'teacher' ? 'Giáo viên' : 'Học sinh'}</strong> ({user.email}).
              Hãy đăng nhập tài khoản Quản trị bên dưới để chuyển quyền.
            </div>
          )}

          <p className="text-xs leading-relaxed text-slate-600">
            {needsSetup
              ? 'Hệ thống chưa có tài khoản Quản trị viên. Hãy tạo tài khoản quản trị đầu tiên (mật khẩu tối thiểu 8 kí tự) để quản lý người dùng, lớp học, cấu hình AI và sao lưu dữ liệu.'
              : recoveryMode
              ? 'Sử dụng mã khoá ADMIN_PASSCODE đã cấu hình trong Settings → Secrets để đặt lại mật khẩu mới cho tài khoản Quản trị viên.'
              : adminStatus.envPasscodeConfigured
              ? 'Hệ thống đang bật ADMIN_PASSCODE trong Settings → Secrets. Đăng nhập bằng email admin@localedu.vn (hoặc email quản trị đã tạo) cùng mật khẩu ADMIN_PASSCODE.'
              : 'Đăng nhập bằng tài khoản Quản trị viên đã thiết lập để truy cập bảng điều khiển hệ thống.'}
          </p>

          {err && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {err}
            </div>
          )}

          {recoveryMode && !needsSetup ? (
            <form onSubmit={handleResetAdminWithPasscode} className="space-y-3.5">
              <div className="rounded-xl border border-amber-200 bg-[#fefce8] p-3 text-xs text-amber-900 space-y-1">
                <p className="font-semibold">Hướng dẫn lấy lại quyền Quản trị khi quên mật khẩu:</p>
                <p>
                  1. Mở <strong>Settings → Secrets</strong> trong AI Studio và thêm (hoặc cập nhật)
                  biến <code className="font-mono font-semibold">ADMIN_PASSCODE</code> (tối thiểu 8
                  kí tự).
                </p>
                <p>
                  2. Nhập mã <code className="font-mono font-semibold">ADMIN_PASSCODE</code> và mật
                  khẩu mới bên dưới để đặt lại và đăng nhập ngay.
                </p>
              </div>
              <div>
                <label htmlFor="adm-rec-passcode" className="block text-xs font-semibold text-slate-700 mb-1">
                  Mã ADMIN_PASSCODE (trong Settings → Secrets)
                </label>
                <input
                  id="adm-rec-passcode"
                  type="password"
                  required
                  value={recoveryPasscode}
                  onChange={(e) => setRecoveryPasscode(e.target.value)}
                  placeholder="Nhập mã ADMIN_PASSCODE..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="adm-rec-email" className="block text-xs font-semibold text-slate-700 mb-1">
                  Email quản trị (để trống để tự động chọn tài khoản quản trị hiện có)
                </label>
                <input
                  id="adm-rec-email"
                  type="email"
                  value={recoveryEmail}
                  onChange={(e) => setRecoveryEmail(e.target.value)}
                  placeholder="admin@localedu.vn"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="adm-rec-newpass" className="block text-xs font-semibold text-slate-700 mb-1">
                  Mật khẩu mới (tối thiểu 8 kí tự)
                </label>
                <input
                  id="adm-rec-newpass"
                  type="password"
                  required
                  minLength={8}
                  value={recoveryNewPass}
                  onChange={(e) => setRecoveryNewPass(e.target.value)}
                  placeholder="Nhập mật khẩu quản trị mới..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="flex-1 rounded-xl bg-[#1d4ed8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1e40af] disabled:opacity-60 cursor-pointer"
                >
                  {authSubmitting ? 'Đang khôi phục...' : 'Đặt lại mật khẩu & Đăng nhập'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRecoveryMode(false);
                    setErr(null);
                  }}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Quay lại
                </button>
              </div>
            </form>
          ) : (
            <>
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
                  disabled={authSubmitting}
                  className="w-full rounded-xl bg-[#1d4ed8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1e40af] disabled:opacity-60 cursor-pointer"
                >
                  {authSubmitting
                    ? 'Đang xử lý...'
                    : needsSetup
                    ? 'Tạo tài khoản Quản trị'
                    : 'Đăng nhập Quản trị'}
                </button>
              </form>

              {!needsSetup && (
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-500">Quên email hoặc mật khẩu?</span>
                  <button
                    type="button"
                    onClick={() => {
                      setRecoveryMode(true);
                      setErr(null);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1d4ed8] hover:text-[#0f2847] cursor-pointer"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    <span>Khôi phục bằng ADMIN_PASSCODE</span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      <div className="edu-panel rounded-2xl p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Không gian Quản trị Hệ thống
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Quản lý tài khoản, phân quyền, lớp học, học liệu, cấu hình AI và sao lưu dữ liệu.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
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
                tab === t.id ? 'bg-white text-[#0f2847] shadow-sm' : 'text-slate-600'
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
          <div className="lg:col-span-4 space-y-6">
            <form
              onSubmit={handleCreateUser}
              className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3.5"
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
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Tạo tài khoản</span>
              </button>
            </form>

            <form
              onSubmit={handleSaveSettings}
              className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3"
            >
              <h2 className="font-display text-base font-bold text-slate-900">
                Mã mời đăng ký nhanh Giáo viên
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Giáo viên nhập đúng mã này tại mục <strong>Đăng ký Giáo viên</strong> sẽ được kích hoạt ngay. Nếu để trống, yêu cầu sẽ gửi về danh sách chờ duyệt bên cạnh.
              </p>
              <input
                type="text"
                value={teacherInviteCode}
                onChange={(e) => setTeacherInviteCode(e.target.value)}
                placeholder="Ví dụ: GV-LHP-2026"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono-data"
              />
              {overview.settings.envTeacherCodeConfigured && (
                <p className="text-[11px] font-medium text-[#1d4ed8]">
                  Đang ưu tiên sử dụng biến môi trường TEACHER_INVITE_CODE trên máy chủ.
                </p>
              )}
              <button
                type="submit"
                className="w-full rounded-xl bg-[#0f2847] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1d4ed8] cursor-pointer"
              >
                Lưu mã mời Giáo viên
              </button>
            </form>

            <form
              onSubmit={handleChangeAdminPassword}
              className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3.5"
            >
              <div className="flex items-center gap-2 text-slate-900">
                <KeyRound className="h-4 w-4 text-[#1d4ed8]" />
                <h2 className="font-display text-base font-bold">
                  Đổi mật khẩu Quản trị
                </h2>
              </div>
              <input
                type="password"
                required
                value={curAdminPass}
                onChange={(e) => setCurAdminPass(e.target.value)}
                placeholder="Mật khẩu hiện tại (hoặc ADMIN_PASSCODE)"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="password"
                required
                minLength={8}
                value={nextAdminPass}
                onChange={(e) => setNextAdminPass(e.target.value)}
                placeholder="Mật khẩu mới (≥ 8 kí tự)"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-xs font-semibold text-[#0f2847] hover:bg-blue-50 cursor-pointer"
              >
                Cập nhật mật khẩu
              </button>
            </form>
          </div>

          <div className="lg:col-span-8 space-y-5">
            {overview.users.some((u) => u.approvalStatus === 'pending') && (
              <div className="rounded-2xl border border-amber-200 bg-[#fefce8] p-5 space-y-3">
                <h2 className="font-display text-base font-bold text-[#0f2847]">
                  Yêu cầu đăng ký tài khoản Giáo viên chờ duyệt (
                  {overview.users.filter((u) => u.approvalStatus === 'pending').length})
                </h2>
                <div className="space-y-2">
                  {overview.users
                    .filter((u) => u.approvalStatus === 'pending')
                    .map((u) => (
                      <div
                        key={u.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-white px-4 py-3 text-xs sm:text-sm"
                      >
                        <div>
                          <p className="font-semibold text-[#0f2847]">{u.fullName}</p>
                          <p className="text-xs text-slate-600">{u.email}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleApproveUser(u.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#1d4ed8] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1e40af] cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Phê duyệt</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u.id)}
                            className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            Từ chối
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white p-5 overflow-x-auto">
              <h2 className="font-display text-base font-bold text-slate-900 mb-3">
                Danh sách tài khoản ({overview.users.length})
              </h2>
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2 pr-3">Họ tên</th>
                    <th className="py-2 pr-3">Email</th>
                    <th className="py-2 pr-3">Vai trò</th>
                    <th className="py-2 pr-3">Trạng thái</th>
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
                      <td className="py-2.5 pr-3 font-medium text-[#0f2847]">
                        {u.role === 'teacher'
                          ? 'Giáo viên'
                          : u.role === 'admin'
                          ? 'Quản trị viên'
                          : 'Học sinh'}
                      </td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`text-xs font-semibold ${
                            u.approvalStatus === 'pending' ? 'text-amber-700' : 'text-emerald-700'
                          }`}
                        >
                          {u.approvalStatus === 'pending' ? 'Chờ duyệt' : 'Hoạt động'}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-slate-600">{u.className || '—'}</td>
                      <td className="py-2.5 flex items-center gap-3">
                        {u.approvalStatus === 'pending' && (
                          <button
                            type="button"
                            onClick={() => handleApproveUser(u.id)}
                            className="text-[#1d4ed8] hover:underline text-xs font-semibold cursor-pointer"
                          >
                            Duyệt
                          </button>
                        )}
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
        </div>
      )}

      {overview && tab === 'classes' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateClass}
            className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 space-y-3.5 h-fit"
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
            <select
              aria-label="Khối lớp"
              value={clsGrade}
              onChange={(e) => setClsGrade(Number(e.target.value) as GradeLevel)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value={10}>Khối Lớp 10</option>
              <option value={11}>Khối Lớp 11</option>
              <option value={12}>Khối Lớp 12</option>
            </select>
            <input
              type="text"
              value={clsSchool}
              onChange={(e) => setClsSchool(e.target.value)}
              placeholder="Tên trường"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              Thêm lớp học
            </button>
          </form>

          <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-slate-900">
              Danh sách lớp học ({overview.classes.length})
            </h2>
            {overview.classes.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-slate-200 p-4 flex items-center justify-between"
              >
                <div>
                  <p className="font-bold text-sm text-slate-900">
                    {c.name} <span className="text-xs font-semibold text-[#1d4ed8]">· Lớp {c.grade ?? 11}</span>
                  </p>
                  <p className="text-xs text-slate-500">{c.school_name}</p>
                </div>
                <span className="font-mono-data text-xs font-bold text-[#1d4ed8]">
                  {c.code}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {overview && tab === 'content' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-slate-900">
              Kiểm soát phạm vi {topics.length} chủ đề chính thức (Lớp 10 · 11 · 12)
            </h2>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {topics.map((t) => {
                const tGrade = t.grade ?? getTopicGrade(t.id);
                return (
                  <div key={t.id} className="rounded-xl border border-slate-200 p-3.5 text-xs space-y-1">
                    <p className="font-bold text-[#0f2847]">
                      {GRADE_LABELS[tGrade]} · {t.code} · {t.lessons.length} bài · Trang {t.docPageRange}
                    </p>
                    <p className="font-semibold text-slate-800">{t.title}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-slate-900">
              Kiểm duyệt ngân hàng câu hỏi ({overview.questions.length} câu)
            </h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {overview.questions.map((q) => {
                const qGrade = q.grade ?? getTopicGrade(q.topicId);
                return (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      [{GRADE_LABELS[qGrade]} · {TOPIC_LABELS_SHORT[q.topicId]?.split(':')[0] || `Chủ đề ${q.topicId}`} · {q.status === 'approved' ? 'Đã duyệt' : 'Chờ duyệt'}]{' '}
                      {q.prompt}
                    </p>
                    <p className="text-slate-500 mt-0.5">Đáp án: {q.correctAnswer}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {q.status === 'pending' && (
                      <button
                        type="button"
                        onClick={async () => {
                          setErr(null);
                          setMsg(null);
                          try {
                            await apiRequest(`/api/teacher/questions/${q.id}/approve`, {
                              method: 'POST',
                              body: JSON.stringify({}),
                            });
                            setMsg('Đã duyệt câu hỏi vào ngân hàng.');
                            await Promise.all([loadStatusAndData(), onQuestionsChanged()]);
                          } catch (e) {
                            setErr(e instanceof Error ? e.message : 'Không thể duyệt câu hỏi.');
                          }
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
                        setErr(null);
                        setMsg(null);
                        try {
                          await apiRequest(`/api/teacher/questions/${q.id}`, {
                            method: 'DELETE',
                          });
                          setMsg('Đã xoá câu hỏi khỏi ngân hàng.');
                          await Promise.all([loadStatusAndData(), onQuestionsChanged()]);
                        } catch (e) {
                          setErr(e instanceof Error ? e.message : 'Không thể xoá câu hỏi.');
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-red-700 font-semibold cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Xoá</span>
                    </button>
                  </div>
                </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {overview && tab === 'ai' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveSettings}
            className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
          >
            <div className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-[#1d4ed8]" />
              <h2 className="font-display text-base font-bold text-slate-900">
                Cấu hình AI, Footer & Chính sách dữ liệu
              </h2>
            </div>

            <div className="rounded-xl bg-slate-100 border border-slate-200 p-3 text-xs text-[#0f2847]">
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
              className="rounded-xl bg-[#1d4ed8] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              Lưu cấu hình
            </button>
          </form>

          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900">
              Thống kê & Nhật ký sử dụng Gemini API
            </h2>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-slate-100 p-3">
                <p className="font-mono-data text-lg font-bold text-[#0f2847] tabular-nums">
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
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 max-w-2xl">
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-[#1d4ed8]" />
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
              className="inline-flex items-center gap-2 rounded-xl bg-[#1d4ed8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1e40af] cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Tải xuống bản sao lưu JSON</span>
            </button>

            <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-5 py-2.5 text-sm font-semibold text-[#0f2847] hover:bg-blue-50 cursor-pointer">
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
