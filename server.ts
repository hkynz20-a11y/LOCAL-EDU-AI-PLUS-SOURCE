import express from 'express';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import {
  ALL_TOPICS,
  CURRICULUM_BY_GRADE,
  PDF_DOCUMENT_URL,
  PDF_METADATA,
  findTopicById,
  getAllLessons,
  getLessonsByTopicMap,
  getTopicGrade,
} from './src/data/curriculum';
import { DANANG_LANDMARKS, DIGITAL_MATERIALS } from './src/data/discoveryAndArchive';
import {
  buildExamQuestions,
  evaluateAchievements,
  gradeExamSubmission,
} from './src/utils/quiz';
import type {
  CognitiveLevel,
  ExamAttemptResult,
  GradeLevel,
  Question,
  QuestionType,
  UserRole,
} from './src/types/edu';
import {
  db,
  exportDatabaseSnapshot,
  getSetting,
  initDatabase,
  setSetting,
} from './server/db';
import {
  type AuthenticatedRequest,
  checkRateLimit,
  hashPassword,
  optionalAuth,
  requireAuth,
  requireRole,
  signAuthToken,
  timingSafeEqualStrings,
  verifyPassword,
} from './server/auth';
import {
  generateLessonPlanAi,
  generateQuestionsAi,
  generateSlidesAi,
  gradeEssayDraftAi,
  mapGeminiError,
  runLocalAiChat,
} from './server/gemini';

dotenv.config();
initDatabase();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '2mb' }));

function loadQuestionsFromDb(includePending = false): Question[] {
  const rows = db
    .prepare(
      includePending
        ? 'SELECT * FROM questions ORDER BY topic_id, created_at DESC'
        : "SELECT * FROM questions WHERE status = 'approved' ORDER BY topic_id, created_at ASC"
    )
    .all() as Array<{
    id: string;
    topic_id: number;
    lesson_id: string | null;
    grade: number | null;
    type: QuestionType;
    level: CognitiveLevel;
    prompt: string;
    correct_answer: string;
    explanation: string;
    doc_page: number;
    pdf_page: number;
    status: 'approved' | 'pending';
    is_ai_generated: number;
    created_by: string | null;
  }>;

  const optStmt = db.prepare(
    'SELECT option_text FROM question_options WHERE question_id = ? ORDER BY sort_order ASC'
  );

  return rows.map((r) => {
    const opts = optStmt.all(r.id) as Array<{ option_text: string }>;
    const inferredGrade = getTopicGrade(r.topic_id);
    const grade: GradeLevel =
      r.grade === 10 || r.grade === 11 || r.grade === 12 ? r.grade : inferredGrade;
    return {
      id: r.id,
      topicId: r.topic_id,
      lessonId: r.lesson_id ?? undefined,
      grade,
      type: r.type,
      level: r.level,
      prompt: r.prompt,
      options: opts.length > 0 ? opts.map((o) => o.option_text) : undefined,
      correctAnswer: r.correct_answer,
      explanation: r.explanation,
      docPage: r.doc_page,
      pdfPage: r.pdf_page,
      status: r.status,
      isAiGenerated: r.is_ai_generated === 1,
      createdBy: r.created_by ?? undefined,
    };
  });
}

// ==========================================
// AUTH & FIRST-RUN ADMIN SETUP ROUTES
// ==========================================

app.get('/api/auth/admin-status', (_req, res) => {
  const adminRow = db
    .prepare("SELECT COUNT(*) as count FROM users WHERE role = 'admin'")
    .get() as { count: number };
  const envPass = process.env.ADMIN_PASSCODE?.trim() ?? '';
  res.json({
    adminClaimed: adminRow.count > 0,
    envPasscodeConfigured: envPass.length > 0,
  });
});

app.post('/api/auth/bootstrap-admin', (req, res) => {
  const envPass = process.env.ADMIN_PASSCODE?.trim() ?? '';
  if (envPass.length > 0) {
    res.status(403).json({
      error: 'Hệ thống đã cấu hình ADMIN_PASSCODE qua biến môi trường.',
    });
    return;
  }

  const existing = db
    .prepare("SELECT COUNT(*) as count FROM users WHERE role = 'admin'")
    .get() as { count: number };
  if (existing.count > 0) {
    res.status(409).json({
      error: 'Tài khoản Quản trị viên đã được thiết lập trước đó.',
    });
    return;
  }

  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const fullName = String(req.body?.fullName ?? '').trim();
  const password = String(req.body?.password ?? '');

  if (!email || !email.includes('@') || fullName.length < 2 || password.length < 8) {
    res.status(400).json({
      error: 'Vui lòng nhập email hợp lệ, họ tên (≥ 2 kí tự) và mật khẩu tối thiểu 8 kí tự.',
    });
    return;
  }

  const userId = `USR-ADMIN-${Date.now()}`;
  const now = new Date().toISOString();
  try {
    db.prepare(
      'INSERT INTO users (id, email, full_name, password_hash, role, class_id, is_demo, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(userId, email, fullName, hashPassword(password), 'admin', null, 0, now);

    const token = signAuthToken({
      userId,
      email,
      fullName,
      role: 'admin',
    });

    res.status(201).json({
      token,
      user: {
        id: userId,
        email,
        fullName,
        role: 'admin',
        isDemo: false,
        createdAt: now,
      },
    });
  } catch {
    res.status(409).json({ error: 'Email này đã tồn tại trong hệ thống.' });
  }
});

app.post('/api/auth/reset-admin-password', (req, res) => {
  const clientIp = req.ip || 'unknown';
  const rl = checkRateLimit(`admin-reset:${clientIp}`, 10, 60_000);
  if (!rl.allowed) {
    res.status(429).json({
      error: `Quá nhiều lần thử khôi phục. Vui lòng đợi ${rl.retryAfterSec} giây.`,
    });
    return;
  }

  const envAdminPass = process.env.ADMIN_PASSCODE?.trim() ?? '';
  if (!envAdminPass) {
    res.status(403).json({
      error:
        'Chưa cấu hình biến môi trường ADMIN_PASSCODE trong Settings → Secrets để khôi phục mật khẩu quản trị.',
    });
    return;
  }

  const passcode = String(req.body?.passcode ?? '');
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const newPassword = String(req.body?.newPassword ?? '');

  if (!passcode || !timingSafeEqualStrings(passcode, envAdminPass)) {
    res.status(401).json({ error: 'Mã ADMIN_PASSCODE không chính xác.' });
    return;
  }

  if (newPassword.length < 8) {
    res.status(400).json({ error: 'Mật khẩu mới phải có tối thiểu 8 kí tự.' });
    return;
  }

  let targetAdmin = email
    ? (db
        .prepare("SELECT id, email, full_name, created_at FROM users WHERE email = ? AND role = 'admin'")
        .get(email) as
        | { id: string; email: string; full_name: string; created_at: string }
        | undefined)
    : undefined;

  if (!targetAdmin && !email) {
    targetAdmin = db
      .prepare("SELECT id, email, full_name, created_at FROM users WHERE role = 'admin' ORDER BY created_at ASC LIMIT 1")
      .get() as
      | { id: string; email: string; full_name: string; created_at: string }
      | undefined;
  }

  const newHash = hashPassword(newPassword);
  if (targetAdmin) {
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, targetAdmin.id);
  } else {
    const targetEmail = email && email.includes('@') ? email : 'admin@localedu.vn';
    const existingEmail = db
      .prepare('SELECT id FROM users WHERE email = ?')
      .get(targetEmail) as { id: string } | undefined;
    if (existingEmail) {
      res.status(409).json({
        error: 'Email này thuộc tài khoản không phải Quản trị viên. Hãy để trống Email để khôi phục tài khoản Quản trị mặc định.',
      });
      return;
    }
    const now = new Date().toISOString();
    const id = `USR-ADMIN-${Date.now()}`;
    db.prepare(
      'INSERT INTO users (id, email, full_name, password_hash, role, class_id, is_demo, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(id, targetEmail, 'Quản trị viên Hệ thống', newHash, 'admin', null, 0, now);
    targetAdmin = {
      id,
      email: targetEmail,
      full_name: 'Quản trị viên Hệ thống',
      created_at: now,
    };
  }

  const token = signAuthToken({
    userId: targetAdmin.id,
    email: targetAdmin.email,
    fullName: targetAdmin.full_name,
    role: 'admin',
  });

  res.json({
    token,
    user: {
      id: targetAdmin.id,
      email: targetAdmin.email,
      fullName: targetAdmin.full_name,
      role: 'admin',
      isDemo: false,
      createdAt: targetAdmin.created_at,
    },
  });
});

app.post('/api/auth/login', (req, res) => {
  const clientIp = req.ip || 'unknown';
  const rl = checkRateLimit(`login:${clientIp}`, 25, 60_000);
  if (!rl.allowed) {
    res.status(429).json({
      error: `Quá nhiều lần thử đăng nhập. Vui lòng đợi ${rl.retryAfterSec} giây.`,
    });
    return;
  }

  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  if (!email || !password) {
    res.status(400).json({ error: 'Vui lòng nhập đầy đủ email và mật khẩu.' });
    return;
  }

  // Support optional ADMIN_PASSCODE override login when configured in env
  const envAdminPass = process.env.ADMIN_PASSCODE?.trim() ?? '';
  if (envAdminPass && timingSafeEqualStrings(password, envAdminPass)) {
    let adminUser = db
      .prepare("SELECT id, email, full_name, role, created_at FROM users WHERE email = ? AND role = 'admin'")
      .get(email) as
      | { id: string; email: string; full_name: string; role: UserRole; created_at: string }
      | undefined;

    if (!adminUser && email === 'admin@localedu.vn') {
      const now = new Date().toISOString();
      const id = 'USR-ADMIN-ENV';
      db.prepare(
        'INSERT INTO users (id, email, full_name, password_hash, role, class_id, is_demo, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).run(id, email, 'Quản trị viên Hệ thống', hashPassword(envAdminPass), 'admin', null, 0, now);
      adminUser = {
        id,
        email,
        full_name: 'Quản trị viên Hệ thống',
        role: 'admin',
        created_at: now,
      };
    }

    if (adminUser) {
      const token = signAuthToken({
        userId: adminUser.id,
        email: adminUser.email,
        fullName: adminUser.full_name,
        role: 'admin',
      });
      res.json({
        token,
        user: {
          id: adminUser.id,
          email: adminUser.email,
          fullName: adminUser.full_name,
          role: 'admin',
          createdAt: adminUser.created_at,
        },
      });
      return;
    }
  }

  const row = db
    .prepare(
      `SELECT u.id, u.email, u.full_name, u.password_hash, u.role, u.class_id, u.is_demo, u.approval_status, u.created_at, c.name as class_name
       FROM users u LEFT JOIN classes c ON u.class_id = c.id
       WHERE u.email = ?`
    )
    .get(email) as
    | {
        id: string;
        email: string;
        full_name: string;
        password_hash: string;
        role: UserRole;
        class_id: string | null;
        class_name: string | null;
        is_demo: number;
        approval_status: string | null;
        created_at: string;
      }
    | undefined;

  if (!row || !verifyPassword(password, row.password_hash)) {
    res.status(401).json({ error: 'Email hoặc mật khẩu không chính xác.' });
    return;
  }

  if (row.approval_status && row.approval_status !== 'active') {
    res.status(403).json({
      error:
        'Tài khoản Giáo viên này đang chờ Quản trị viên phê duyệt. Vui lòng liên hệ Quản trị viên để kích hoạt.',
    });
    return;
  }

  const token = signAuthToken({
    userId: row.id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
    classId: row.class_id ?? undefined,
  });

  res.json({
    token,
    user: {
      id: row.id,
      email: row.email,
      fullName: row.full_name,
      role: row.role,
      classId: row.class_id ?? undefined,
      className: row.class_name ?? undefined,
      isDemo: row.is_demo === 1,
      createdAt: row.created_at,
    },
  });
});

app.post('/api/auth/register', (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const fullName = String(req.body?.fullName ?? '').trim();
  const password = String(req.body?.password ?? '');
  const classCode = String(req.body?.classCode ?? 'GD11-A1').trim().toUpperCase();

  if (!email || !email.includes('@') || fullName.length < 2 || password.length < 6) {
    res.status(400).json({
      error: 'Thông tin không hợp lệ (email chuẩn, họ tên ≥ 2 kí tự, mật khẩu ≥ 6 kí tự).',
    });
    return;
  }

  const cls = db
    .prepare('SELECT id, name FROM classes WHERE code = ?')
    .get(classCode) as { id: string; name: string } | undefined;

  const userId = `USR-STU-${Date.now()}`;
  const now = new Date().toISOString();

  try {
    db.prepare(
      'INSERT INTO users (id, email, full_name, password_hash, role, class_id, is_demo, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(
      userId,
      email,
      fullName,
      hashPassword(password),
      'student',
      cls?.id ?? 'CLS-11A1',
      0,
      now
    );

    if (cls?.id) {
      db.prepare(
        'INSERT OR IGNORE INTO enrollments (id, user_id, class_id, joined_at) VALUES (?, ?, ?, ?)'
      ).run(`ENR-${Date.now()}`, userId, cls.id, now);
    }

    const token = signAuthToken({
      userId,
      email,
      fullName,
      role: 'student',
      classId: cls?.id ?? 'CLS-11A1',
    });

    res.status(201).json({
      token,
      user: {
        id: userId,
        email,
        fullName,
        role: 'student',
        classId: cls?.id ?? 'CLS-11A1',
        className: cls?.name ?? 'Lớp 11A1',
        isDemo: false,
        createdAt: now,
      },
    });
  } catch {
    res.status(409).json({ error: 'Email này đã được đăng ký trước đó.' });
  }
});

app.post('/api/auth/register-teacher', (req, res) => {
  const clientIp = req.ip || 'unknown';
  const rl = checkRateLimit(`register-teacher:${clientIp}`, 10, 60_000);
  if (!rl.allowed) {
    res.status(429).json({
      error: `Quá nhiều lượt đăng ký. Vui lòng đợi ${rl.retryAfterSec} giây.`,
    });
    return;
  }

  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const fullName = String(req.body?.fullName ?? '').trim();
  const password = String(req.body?.password ?? '');
  const inviteCode = String(req.body?.inviteCode ?? '').trim();

  if (!email || !email.includes('@') || fullName.length < 2 || password.length < 6) {
    res.status(400).json({
      error: 'Thông tin không hợp lệ (email chuẩn, họ tên ≥ 2 kí tự, mật khẩu ≥ 6 kí tự).',
    });
    return;
  }

  const envInvite = process.env.TEACHER_INVITE_CODE?.trim() ?? '';
  const dbInvite = getSetting('teacher_invite_code', '').trim();
  const configuredInviteCode = envInvite || dbInvite;

  let approvalStatus: 'active' | 'pending' = 'pending';
  if (inviteCode) {
    if (!configuredInviteCode) {
      res.status(400).json({
        error:
          'Hệ thống chưa thiết lập Mã mời Giáo viên. Vui lòng để trống ô Mã mời để gửi yêu cầu chờ Quản trị viên duyệt.',
      });
      return;
    }
    if (!timingSafeEqualStrings(inviteCode, configuredInviteCode)) {
      res.status(401).json({ error: 'Mã mời Giáo viên không chính xác.' });
      return;
    }
    approvalStatus = 'active';
  }

  const userId = `USR-TCH-${Date.now()}`;
  const now = new Date().toISOString();

  try {
    db.prepare(
      'INSERT INTO users (id, email, full_name, password_hash, role, class_id, is_demo, approval_status, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)'
    ).run(userId, email, fullName, hashPassword(password), 'teacher', null, approvalStatus, now);

    if (approvalStatus === 'pending') {
      res.status(201).json({
        pendingApproval: true,
        message:
          'Đã gửi yêu cầu đăng ký tài khoản Giáo viên. Quản trị viên sẽ phê duyệt trong Không gian Quản trị → Tài khoản & Phân quyền để bạn đăng nhập.',
      });
      return;
    }

    const token = signAuthToken({
      userId,
      email,
      fullName,
      role: 'teacher',
    });

    res.status(201).json({
      pendingApproval: false,
      token,
      user: {
        id: userId,
        email,
        fullName,
        role: 'teacher',
        isDemo: false,
        createdAt: now,
      },
    });
  } catch {
    res.status(409).json({ error: 'Email này đã được đăng ký trước đó.' });
  }
});

app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
  const row = db
    .prepare(
      `SELECT u.id, u.email, u.full_name, u.role, u.class_id, u.is_demo, u.approval_status, u.created_at, c.name as class_name
       FROM users u LEFT JOIN classes c ON u.class_id = c.id
       WHERE u.id = ?`
    )
    .get(req.user!.userId) as
    | {
        id: string;
        email: string;
        full_name: string;
        role: UserRole;
        class_id: string | null;
        class_name: string | null;
        is_demo: number;
        approval_status: string | null;
        created_at: string;
      }
    | undefined;

  if (!row || (row.approval_status && row.approval_status !== 'active')) {
    res.status(403).json({ error: 'Tài khoản chưa được kích hoạt hoặc không tồn tại.' });
    return;
  }

  res.json({
    user: {
      id: row.id,
      email: row.email,
      fullName: row.full_name,
      role: row.role,
      classId: row.class_id ?? undefined,
      className: row.class_name ?? undefined,
      isDemo: row.is_demo === 1,
      createdAt: row.created_at,
    },
  });
});

// ==========================================
// PUBLIC CURRICULUM & DISCOVERY ROUTES
// ==========================================

app.get('/api/curriculum', (_req, res) => {
  res.json({
    topics: ALL_TOPICS,
    topicsByGrade: CURRICULUM_BY_GRADE,
    metadata: PDF_METADATA,
    pdfUrl: PDF_DOCUMENT_URL,
  });
});

app.get('/api/discovery', (_req, res) => {
  res.json({
    landmarks: DANANG_LANDMARKS,
    materials: DIGITAL_MATERIALS,
  });
});

app.get('/api/public-settings', (_req, res) => {
  res.json({
    footerContact: getSetting('footer_contact'),
    dataPolicy: getSetting('data_policy'),
  });
});

// ==========================================
// STUDENT WORKSPACE, PROGRESS, NOTES & EXAMS
// ==========================================

app.get('/api/student/dashboard', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.userId;

  const progressRows = db
    .prepare('SELECT lesson_id, topic_id, completed, study_seconds, updated_at FROM learning_progress WHERE user_id = ?')
    .all(userId) as Array<{
    lesson_id: string;
    topic_id: number;
    completed: number;
    study_seconds: number;
    updated_at: string;
  }>;

  const notes = db
    .prepare('SELECT id, lesson_id as lessonId, topic_id as topicId, content, updated_at as updatedAt FROM user_notes WHERE user_id = ? ORDER BY updated_at DESC')
    .all(userId);

  const attemptRows = db
    .prepare('SELECT * FROM exam_attempts WHERE user_id = ? ORDER BY submitted_at DESC LIMIT 30')
    .all(userId) as Array<{
    id: string;
    user_id: string;
    title: string;
    mode: string;
    topic_id: number | null;
    total_questions: number;
    auto_graded_count: number;
    correct_count: number;
    score: number;
    duration_seconds: number;
    details_json: string;
    submitted_at: string;
  }>;

  const attempts: ExamAttemptResult[] = attemptRows.map((a) => ({
    id: a.id,
    userId: a.user_id,
    title: a.title,
    mode: a.mode,
    topicId: a.topic_id ?? undefined,
    totalQuestions: a.total_questions,
    autoGradedCount: a.auto_graded_count,
    correctCount: a.correct_count,
    score: a.score,
    durationSeconds: a.duration_seconds,
    submittedAt: a.submitted_at,
    details: JSON.parse(a.details_json),
  }));

  const gameScores = db
    .prepare('SELECT id, game_id as gameId, game_name as gameName, score, max_score as maxScore, played_at as playedAt FROM game_scores WHERE user_id = ? ORDER BY played_at DESC LIMIT 30')
    .all(userId);

  const assignedExams = db
    .prepare(
      `SELECT id, title, topic_id as topicId, duration_minutes as durationMinutes, question_ids_json as questionIdsJson, created_at as createdAt
       FROM exams WHERE class_id = ? OR class_id IS NULL ORDER BY created_at DESC`
    )
    .all(req.user!.classId ?? 'CLS-11A1');

  const completedLessonIds = progressRows
    .filter((p) => p.completed === 1)
    .map((p) => p.lesson_id);

  const totalStudySeconds = progressRows.reduce((s, p) => s + (p.study_seconds || 0), 0);
  const allLessons = getAllLessons();
  const achievements = evaluateAchievements({
    completedLessonsCount: completedLessonIds.length,
    totalLessonsCount: allLessons.length,
    examAttempts: attempts,
    notesCount: notes.length,
    gamesPlayedCount: gameScores.length,
  });

  res.json({
    completedLessonIds,
    totalStudySeconds,
    notes,
    attempts,
    gameScores,
    assignedExams,
    achievements,
    lessonsByTopic: getLessonsByTopicMap(),
  });
});

app.post('/api/student/progress/toggle', requireAuth, (req: AuthenticatedRequest, res) => {
  const lessonId = String(req.body?.lessonId ?? '');
  const topicId = Number(req.body?.topicId ?? 0);
  const addSeconds = Math.max(0, Math.min(3600, Number(req.body?.studySeconds ?? 180)));

  if (!lessonId || !findTopicById(topicId)) {
    res.status(400).json({ error: 'Thông tin bài học không hợp lệ.' });
    return;
  }

  const userId = req.user!.userId;
  const existing = db
    .prepare('SELECT id, completed, study_seconds FROM learning_progress WHERE user_id = ? AND lesson_id = ?')
    .get(userId, lessonId) as
    | { id: string; completed: number; study_seconds: number }
    | undefined;

  const now = new Date().toISOString();
  if (existing) {
    const nextCompleted = req.body?.completed !== undefined ? (req.body.completed ? 1 : 0) : existing.completed === 1 ? 0 : 1;
    db.prepare(
      'UPDATE learning_progress SET completed = ?, study_seconds = study_seconds + ?, updated_at = ? WHERE id = ?'
    ).run(nextCompleted, addSeconds, now, existing.id);
    res.json({ lessonId, completed: nextCompleted === 1 });
  } else {
    db.prepare(
      'INSERT INTO learning_progress (id, user_id, lesson_id, topic_id, completed, study_seconds, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?)'
    ).run(`PRG-${Date.now()}`, userId, lessonId, topicId, addSeconds, now);
    res.json({ lessonId, completed: true });
  }
});

app.post('/api/student/notes', requireAuth, (req: AuthenticatedRequest, res) => {
  const lessonId = String(req.body?.lessonId ?? '');
  const topicId = Number(req.body?.topicId ?? 0);
  const content = String(req.body?.content ?? '').trim();

  if (!lessonId || !findTopicById(topicId) || !content) {
    res.status(400).json({ error: 'Vui lòng nhập nội dung ghi chú.' });
    return;
  }

  const id = `NOTE-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const now = new Date().toISOString();
  db.prepare(
    'INSERT INTO user_notes (id, user_id, lesson_id, topic_id, content, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, req.user!.userId, lessonId, topicId, content, now);

  res.status(201).json({ id, lessonId, topicId, content, updatedAt: now });
});

app.delete('/api/student/notes/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const info = db
    .prepare('DELETE FROM user_notes WHERE id = ? AND user_id = ?')
    .run(req.params.id, req.user!.userId);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Không tìm thấy ghi chú hoặc không có quyền xoá.' });
    return;
  }
  res.json({ deleted: true });
});

app.post('/api/games/score', requireAuth, (req: AuthenticatedRequest, res) => {
  const gameId = String(req.body?.gameId ?? '');
  const gameName = String(req.body?.gameName ?? '');
  const score = Number(req.body?.score ?? 0);
  const maxScore = Math.max(1, Number(req.body?.maxScore ?? 100));

  if (!gameId || !gameName) {
    res.status(400).json({ error: 'Thiếu thông tin trò chơi.' });
    return;
  }

  const id = `GS-${Date.now()}`;
  const playedAt = new Date().toISOString();
  db.prepare(
    'INSERT INTO game_scores (id, user_id, game_id, game_name, score, max_score, played_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(id, req.user!.userId, gameId, gameName, score, maxScore, playedAt);

  res.status(201).json({ id, gameId, gameName, score, maxScore, playedAt });
});

// ==========================================
// QUESTION BANK & EXAM ENGINE
// ==========================================

app.get('/api/questions', optionalAuth, (req: AuthenticatedRequest, res) => {
  const canSeePending =
    req.user?.role === 'teacher' || req.user?.role === 'admin';
  const questions = loadQuestionsFromDb(canSeePending);
  res.json({ questions });
});

app.post('/api/exams/build', optionalAuth, (req: AuthenticatedRequest, res) => {
  const rawGrade = req.body?.grade;
  const grade: GradeLevel | 'all' =
    rawGrade === 10 || rawGrade === 11 || rawGrade === 12 || rawGrade === 'all'
      ? rawGrade
      : rawGrade === '10' || rawGrade === '11' || rawGrade === '12'
      ? (Number(rawGrade) as GradeLevel)
      : 'all';
  const topicId = req.body?.topicId ? Number(req.body.topicId) : undefined;
  const level = (req.body?.level as CognitiveLevel | 'all') || 'all';
  const questionCount = Math.max(1, Math.min(40, Number(req.body?.questionCount ?? 10)));
  const durationMinutes = Math.max(1, Math.min(90, Number(req.body?.durationMinutes ?? 15)));
  const shuffleQuestions = Boolean(req.body?.shuffleQuestions ?? true);
  const shuffleOptions = Boolean(req.body?.shuffleOptions ?? true);
  const assignedExamId = req.body?.assignedExamId ? String(req.body.assignedExamId) : undefined;

  const bank = loadQuestionsFromDb(false);

  if (assignedExamId) {
    const examRow = db
      .prepare('SELECT * FROM exams WHERE id = ?')
      .get(assignedExamId) as
      | {
          id: string;
          title: string;
          topic_id: number | null;
          duration_minutes: number;
          question_ids_json: string;
        }
      | undefined;

    if (!examRow) {
      res.status(404).json({ error: 'Không tìm thấy đề kiểm tra.' });
      return;
    }

    const ids = JSON.parse(examRow.question_ids_json) as string[];
    const selected = bank.filter((q) => ids.includes(q.id));
    res.json({
      examTitle: examRow.title,
      durationMinutes: examRow.duration_minutes,
      questions: selected,
    });
    return;
  }

  const questions = buildExamQuestions(bank, {
    mode: topicId ? 'topic' : 'random',
    grade,
    topicId,
    level,
    questionCount,
    durationMinutes,
    shuffleQuestions,
    shuffleOptions,
  });

  const topicObj = topicId ? findTopicById(topicId) : undefined;
  const examTitle = topicObj
    ? `Kiểm tra ${topicObj.code} (Lớp ${topicObj.grade ?? getTopicGrade(topicObj.id)}): ${topicObj.shortTitle}`
    : grade !== 'all'
    ? `Kiểm tra tổng hợp Giáo dục địa phương lớp ${grade}`
    : 'Kiểm tra tổng hợp Giáo dục địa phương THPT Đà Nẵng';

  res.json({
    examTitle,
    durationMinutes,
    questions,
  });
});

app.post('/api/exams/submit', optionalAuth, (req: AuthenticatedRequest, res) => {
  const questionIds = Array.isArray(req.body?.questionIds)
    ? (req.body.questionIds as string[])
    : [];
  const answers = (req.body?.answers ?? {}) as Record<string, string>;
  const title = String(req.body?.title ?? 'Bài kiểm tra GDĐP Đà Nẵng THPT');
  const mode = String(req.body?.mode ?? 'topic');
  const topicId = req.body?.topicId ? Number(req.body.topicId) : undefined;
  const durationSeconds = Math.max(0, Number(req.body?.durationSeconds ?? 0));

  if (questionIds.length === 0) {
    res.status(400).json({ error: 'Danh sách câu hỏi không hợp lệ.' });
    return;
  }

  const bank = loadQuestionsFromDb(false);
  const questionMap = new Map(bank.map((q) => [q.id, q]));
  const orderedQuestions = questionIds
    .map((id) => questionMap.get(id))
    .filter((q): q is Question => Boolean(q));

  const attemptId = `ATT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const graded = gradeExamSubmission(orderedQuestions, answers, {
    id: attemptId,
    userId: req.user?.userId,
    title,
    mode,
    topicId,
    durationSeconds,
  });

  if (req.user) {
    db.prepare(`
      INSERT INTO exam_attempts (id, user_id, exam_id, title, mode, topic_id, total_questions, auto_graded_count, correct_count, score, duration_seconds, details_json, submitted_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      graded.id,
      req.user.userId,
      req.body?.examId ?? null,
      graded.title,
      graded.mode,
      graded.topicId ?? null,
      graded.totalQuestions,
      graded.autoGradedCount,
      graded.correctCount,
      graded.score,
      graded.durationSeconds,
      JSON.stringify(graded.details),
      graded.submittedAt
    );
  }

  res.json({ result: graded, saved: Boolean(req.user) });
});

// ==========================================
// LOCAL AI & ESSAY RUBRIC ROUTES
// ==========================================

app.get('/api/ai/history', requireAuth, (req: AuthenticatedRequest, res) => {
  const rows = db
    .prepare(
      'SELECT id, topic_id as topicId, role, message, citations_json as citationsJson, created_at as createdAt FROM ai_conversations WHERE user_id = ? ORDER BY created_at ASC LIMIT 80'
    )
    .all(req.user!.userId) as Array<{
    id: string;
    topicId: number | null;
    role: 'user' | 'assistant';
    message: string;
    citationsJson: string | null;
    createdAt: string;
  }>;

  res.json({
    messages: rows.map((r) => ({
      id: r.id,
      topicId: r.topicId ?? undefined,
      role: r.role,
      message: r.message,
      citations: r.citationsJson ? JSON.parse(r.citationsJson) : [],
      createdAt: r.createdAt,
    })),
  });
});

app.delete('/api/ai/history', requireAuth, (req: AuthenticatedRequest, res) => {
  db.prepare('DELETE FROM ai_conversations WHERE user_id = ?').run(req.user!.userId);
  res.json({ cleared: true });
});

app.post('/api/ai/chat', optionalAuth, async (req: AuthenticatedRequest, res) => {
  const rateLimitPerMin = Math.max(
    5,
    Number(getSetting('ai_rate_limit_per_min', '20')) || 20
  );
  const rlKey = req.user ? `ai:${req.user.userId}` : `ai:${req.ip || 'anon'}`;
  const rl = checkRateLimit(rlKey, rateLimitPerMin, 60_000);
  if (!rl.allowed) {
    res.status(429).json({
      error: `Bạn đã vượt giới hạn ${rateLimitPerMin} yêu cầu/phút. Vui lòng thử lại sau ${rl.retryAfterSec} giây.`,
    });
    return;
  }

  const question = String(req.body?.question ?? '').trim();
  const topicId = req.body?.topicId ? Number(req.body.topicId) : undefined;
  const rawGrade = req.body?.grade;
  const grade: GradeLevel | 'all' | undefined =
    rawGrade === 10 || rawGrade === 11 || rawGrade === 12 || rawGrade === 'all'
      ? rawGrade
      : rawGrade === '10' || rawGrade === '11' || rawGrade === '12'
      ? (Number(rawGrade) as GradeLevel)
      : undefined;
  const history = Array.isArray(req.body?.history) ? req.body.history : [];

  if (!question || question.length > 2000) {
    res.status(400).json({ error: 'Vui lòng nhập câu hỏi hợp lệ (tối đa 2000 kí tự).' });
    return;
  }

  try {
    const result = await runLocalAiChat({
      userId: req.user?.userId,
      question,
      topicId,
      grade,
      history,
    });

    if (req.user) {
      const nowUser = new Date().toISOString();
      const nowAi = new Date(Date.now() + 1).toISOString();
      db.prepare(
        'INSERT INTO ai_conversations (id, user_id, topic_id, role, message, citations_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).run(
        `MSG-${Date.now()}-U`,
        req.user.userId,
        topicId ?? null,
        'user',
        question,
        null,
        nowUser
      );
      db.prepare(
        'INSERT INTO ai_conversations (id, user_id, topic_id, role, message, citations_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).run(
        `MSG-${Date.now()}-A`,
        req.user.userId,
        topicId ?? null,
        'assistant',
        result.answer,
        JSON.stringify(result.citations),
        nowAi
      );
    }

    res.json(result);
  } catch (err) {
    const mapped = mapGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post('/api/ai/essay-feedback', requireAuth, async (req: AuthenticatedRequest, res) => {
  const rl = checkRateLimit(`ai-essay:${req.user!.userId}`, 10, 60_000);
  if (!rl.allowed) {
    res.status(429).json({
      error: `Vui lòng đợi ${rl.retryAfterSec} giây trước khi yêu cầu nhận xét tiếp.`,
    });
    return;
  }

  const prompt = String(req.body?.prompt ?? '').trim();
  const referenceAnswer = String(req.body?.referenceAnswer ?? '').trim();
  const studentAnswer = String(req.body?.studentAnswer ?? '').trim();
  const docPage = Number(req.body?.docPage ?? 1);

  if (!prompt || !studentAnswer) {
    res.status(400).json({ error: 'Vui lòng nhập nội dung bài làm trước khi xin gợi ý nhận xét.' });
    return;
  }

  try {
    const feedback = await gradeEssayDraftAi({
      userId: req.user!.userId,
      prompt,
      referenceAnswer,
      studentAnswer,
      docPage,
    });
    res.json({ feedback });
  } catch (err) {
    const mapped = mapGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// ==========================================
// TEACHER SPACE ROUTES (RBAC: teacher, admin)
// ==========================================

app.get(
  '/api/teacher/overview',
  requireAuth,
  requireRole(['teacher', 'admin']),
  (req: AuthenticatedRequest, res) => {
    const classes = db.prepare('SELECT * FROM classes ORDER BY name ASC').all();
    const students = db
      .prepare(
        `SELECT u.id, u.email, u.full_name as fullName, u.class_id as classId, c.name as className, u.is_demo as isDemo
         FROM users u LEFT JOIN classes c ON u.class_id = c.id
         WHERE u.role = 'student' ORDER BY u.full_name ASC`
      )
      .all() as Array<{
      id: string;
      email: string;
      fullName: string;
      classId: string | null;
      className: string | null;
      isDemo: number;
    }>;

    const totalLessons = getAllLessons().length;
    const studentSummaries = students.map((stu) => {
      const doneRow = db
        .prepare('SELECT COUNT(*) as cnt FROM learning_progress WHERE user_id = ? AND completed = 1')
        .get(stu.id) as { cnt: number };
      const avgRow = db
        .prepare('SELECT AVG(score) as avgScore, COUNT(*) as examCount FROM exam_attempts WHERE user_id = ?')
        .get(stu.id) as { avgScore: number | null; examCount: number };
      return {
        ...stu,
        completedLessons: doneRow.cnt,
        totalLessons,
        completionPct: totalLessons > 0 ? Math.round((doneRow.cnt / totalLessons) * 100) : 0,
        avgScore: avgRow.avgScore !== null ? Math.round(avgRow.avgScore * 10) / 10 : null,
        examCount: avgRow.examCount,
      };
    });

    const attempts = db
      .prepare('SELECT details_json, topic_id, score, submitted_at FROM exam_attempts ORDER BY submitted_at DESC LIMIT 100')
      .all() as Array<{
      details_json: string;
      topic_id: number | null;
      score: number;
      submitted_at: string;
    }>;

    const wrongCounts = new Map<string, { prompt: string; topicId: number; count: number }>();
    for (const att of attempts) {
      const details = JSON.parse(att.details_json) as ExamAttemptResult['details'];
      for (const d of details) {
        if (d.isCorrect === false) {
          const prev = wrongCounts.get(d.questionId) ?? {
            prompt: d.prompt,
            topicId: d.topicId,
            count: 0,
          };
          prev.count += 1;
          wrongCounts.set(d.questionId, prev);
        }
      }
    }

    const commonMistakes = Array.from(wrongCounts.entries())
      .map(([questionId, v]) => ({ questionId, ...v }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const activities = db
      .prepare(
        'SELECT id, activity_type as activityType, topic_id as topicId, title, content_json as contentJson, class_id as classId, created_at as createdAt, updated_at as updatedAt FROM teaching_activities WHERE teacher_id = ? OR ? = \'admin\' ORDER BY updated_at DESC'
      )
      .all(req.user!.userId, req.user!.role);

    const exams = db
      .prepare('SELECT id, title, topic_id as topicId, class_id as classId, duration_minutes as durationMinutes, question_ids_json as questionIdsJson, created_at as createdAt FROM exams ORDER BY created_at DESC')
      .all();

    res.json({
      classes,
      students: studentSummaries,
      commonMistakes,
      activities,
      exams,
      pendingQuestions: loadQuestionsFromDb(true).filter((q) => q.status === 'pending'),
    });
  }
);

app.post(
  '/api/teacher/ai/lesson-plan',
  requireAuth,
  requireRole(['teacher', 'admin']),
  async (req: AuthenticatedRequest, res) => {
    const topicId = Number(req.body?.topicId ?? 1);
    const lessonTitle = String(req.body?.lessonTitle ?? '').trim();
    const durationMinutes = Math.max(15, Math.min(180, Number(req.body?.durationMinutes ?? 45)));
    const focusNotes = String(req.body?.focusNotes ?? '').trim();

    if (!lessonTitle || !findTopicById(topicId)) {
      res.status(400).json({ error: 'Vui lòng chọn chủ đề hợp lệ (Lớp 10, 11 hoặc 12) và nhập tên bài dạy.' });
      return;
    }

    try {
      const plan = await generateLessonPlanAi({
        userId: req.user!.userId,
        topicId,
        lessonTitle,
        durationMinutes,
        focusNotes,
      });
      res.json({ plan });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  }
);

app.post(
  '/api/teacher/ai/slides',
  requireAuth,
  requireRole(['teacher', 'admin']),
  async (req: AuthenticatedRequest, res) => {
    const topicId = Number(req.body?.topicId ?? 1);
    const title = String(req.body?.title ?? '').trim();
    const slideCount = Math.max(4, Math.min(15, Number(req.body?.slideCount ?? 7)));
    const style = String(req.body?.style ?? 'Sư phạm hiện đại – Blue Sky').trim();

    if (!title || !findTopicById(topicId)) {
      res.status(400).json({ error: 'Vui lòng chọn chủ đề hợp lệ (Lớp 10, 11 hoặc 12) và nhập tiêu đề bài trình chiếu.' });
      return;
    }

    try {
      const slides = await generateSlidesAi({
        userId: req.user!.userId,
        topicId,
        title,
        slideCount,
        style,
      });
      res.json({ slides });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  }
);

app.post(
  '/api/teacher/ai/questions',
  requireAuth,
  requireRole(['teacher', 'admin']),
  async (req: AuthenticatedRequest, res) => {
    const topicId = Number(req.body?.topicId ?? 1);
    const type = (req.body?.type as QuestionType) || 'multiple_choice';
    const level = (req.body?.level as CognitiveLevel) || 'thong_hieu';
    const count = Math.max(1, Math.min(8, Number(req.body?.count ?? 3)));

    if (!findTopicById(topicId)) {
      res.status(400).json({ error: 'Chủ đề không hợp lệ.' });
      return;
    }

    const grade = getTopicGrade(topicId);

    try {
      const items = await generateQuestionsAi({
        userId: req.user!.userId,
        topicId,
        type,
        level,
        count,
      });

      const now = new Date().toISOString();
      const insQ = db.prepare(`
        INSERT INTO questions (id, topic_id, lesson_id, grade, type, level, prompt, correct_answer, explanation, doc_page, pdf_page, status, is_ai_generated, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 1, ?, ?)
      `);
      const insOpt = db.prepare(
        'INSERT INTO question_options (question_id, option_text, sort_order) VALUES (?, ?, ?)'
      );

      const created: Question[] = [];
      for (const item of items) {
        const qId = `Q-AI-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const docPage = Math.max(1, Number(item.docPage ?? 1));
        const pdfPage = grade === 11 ? docPage + 4 : docPage;
        insQ.run(
          qId,
          topicId,
          null,
          grade,
          type,
          level,
          item.prompt,
          item.correctAnswer,
          item.explanation,
          docPage,
          pdfPage,
          req.user!.userId,
          now
        );
        const opts: string[] = Array.isArray(item.options) ? item.options : [];
        opts.forEach((o, idx) => insOpt.run(qId, o, idx));
        created.push({
          id: qId,
          topicId,
          grade,
          type,
          level,
          prompt: item.prompt,
          options: opts.length > 0 ? opts : undefined,
          correctAnswer: item.correctAnswer,
          explanation: item.explanation,
          docPage,
          pdfPage,
          status: 'pending',
          isAiGenerated: true,
          createdBy: req.user!.userId,
        });
      }

      res.status(201).json({ questions: created });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  }
);

app.post(
  '/api/teacher/questions/:id/approve',
  requireAuth,
  requireRole(['teacher', 'admin']),
  (req: AuthenticatedRequest, res) => {
    const { prompt, correctAnswer, explanation } = req.body ?? {};
    if (prompt && correctAnswer) {
      db.prepare(
        "UPDATE questions SET status = 'approved', prompt = ?, correct_answer = ?, explanation = ? WHERE id = ?"
      ).run(String(prompt), String(correctAnswer), String(explanation ?? ''), req.params.id);
    } else {
      db.prepare("UPDATE questions SET status = 'approved' WHERE id = ?").run(req.params.id);
    }
    res.json({ approved: true });
  }
);

app.delete(
  '/api/teacher/questions/:id',
  requireAuth,
  requireRole(['teacher', 'admin']),
  (req, res) => {
    db.prepare('DELETE FROM questions WHERE id = ?').run(req.params.id);
    res.json({ deleted: true });
  }
);

app.post(
  '/api/teacher/activities',
  requireAuth,
  requireRole(['teacher', 'admin']),
  (req: AuthenticatedRequest, res) => {
    const activityType = String(req.body?.activityType ?? 'lesson_plan');
    const topicId = Number(req.body?.topicId ?? 1);
    const title = String(req.body?.title ?? '').trim();
    const content = req.body?.content;
    const classId = req.body?.classId ? String(req.body.classId) : null;

    if (!title || !content) {
      res.status(400).json({ error: 'Thiếu tiêu đề hoặc nội dung cần lưu.' });
      return;
    }

    const id = String(req.body?.id || `ACT-${Date.now()}`);
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO teaching_activities (id, teacher_id, activity_type, topic_id, title, content_json, class_id, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        title = excluded.title,
        content_json = excluded.content_json,
        updated_at = excluded.updated_at
    `).run(id, req.user!.userId, activityType, topicId, title, JSON.stringify(content), classId, now, now);

    res.status(201).json({ id, saved: true, updatedAt: now });
  }
);

app.post(
  '/api/teacher/exams',
  requireAuth,
  requireRole(['teacher', 'admin']),
  (req: AuthenticatedRequest, res) => {
    const title = String(req.body?.title ?? '').trim();
    const topicId = req.body?.topicId ? Number(req.body.topicId) : null;
    const classId = String(req.body?.classId || 'CLS-11A1');
    const rawGrade = req.body?.grade;
    const grade: GradeLevel | 'all' | undefined =
      rawGrade === 10 || rawGrade === 11 || rawGrade === 12
        ? rawGrade
        : topicId
        ? getTopicGrade(topicId)
        : undefined;
    const durationMinutes = Math.max(5, Math.min(90, Number(req.body?.durationMinutes ?? 15)));
    const questionCount = Math.max(3, Math.min(30, Number(req.body?.questionCount ?? 10)));

    if (!title) {
      res.status(400).json({ error: 'Vui lòng nhập tên bài kiểm tra.' });
      return;
    }

    const bank = loadQuestionsFromDb(false);
    const chosen = buildExamQuestions(bank, {
      mode: 'assigned',
      grade,
      topicId: topicId ?? undefined,
      questionCount,
      durationMinutes,
      shuffleQuestions: true,
      shuffleOptions: false,
    });

    const id = `EXM-${Date.now()}`;
    const now = new Date().toISOString();
    db.prepare(
      'INSERT INTO exams (id, title, topic_id, class_id, created_by, duration_minutes, question_ids_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(
      id,
      title,
      topicId,
      classId,
      req.user!.userId,
      durationMinutes,
      JSON.stringify(chosen.map((q) => q.id)),
      now
    );

    res.status(201).json({ id, title, questionCount: chosen.length, createdAt: now });
  }
);

// ==========================================
// CLASSROOM INTERACTION ROUTES
// ==========================================

app.get('/api/classroom/sessions', optionalAuth, (_req, res) => {
  const sessions = db
    .prepare('SELECT id, code, title, prompt, mode, options_json as optionsJson, is_active as isActive, created_at as createdAt FROM classroom_sessions ORDER BY created_at DESC LIMIT 20')
    .all() as Array<{
    id: string;
    code: string;
    title: string;
    prompt: string;
    mode: string;
    optionsJson: string | null;
    isActive: number;
    createdAt: string;
  }>;

  const respStmt = db.prepare(
    'SELECT id, student_name as studentName, response_text as responseText, created_at as createdAt FROM classroom_responses WHERE session_id = ? ORDER BY created_at DESC'
  );

  res.json({
    sessions: sessions.map((s) => ({
      ...s,
      options: s.optionsJson ? JSON.parse(s.optionsJson) : [],
      responses: respStmt.all(s.id),
    })),
  });
});

app.post(
  '/api/teacher/classroom',
  requireAuth,
  requireRole(['teacher', 'admin']),
  (req: AuthenticatedRequest, res) => {
    const title = String(req.body?.title ?? '').trim();
    const prompt = String(req.body?.prompt ?? '').trim();
    const mode = String(req.body?.mode ?? 'poll');
    const options = Array.isArray(req.body?.options) ? req.body.options : [];
    const code = String(
      req.body?.code || `DN${Math.floor(1000 + Math.random() * 9000)}`
    )
      .trim()
      .toUpperCase();

    if (!title || !prompt) {
      res.status(400).json({ error: 'Vui lòng nhập tiêu đề và câu hỏi tương tác lớp học.' });
      return;
    }

    const id = `CS-${Date.now()}`;
    const now = new Date().toISOString();
    db.prepare(
      'INSERT INTO classroom_sessions (id, code, teacher_id, class_id, title, prompt, mode, options_json, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)'
    ).run(id, code, req.user!.userId, 'CLS-11A1', title, prompt, mode, JSON.stringify(options), now);

    res.status(201).json({ id, code, title, prompt, mode, options, createdAt: now });
  }
);

app.post('/api/classroom/respond', requireAuth, (req: AuthenticatedRequest, res) => {
  const code = String(req.body?.code ?? '').trim().toUpperCase();
  const responseText = String(req.body?.responseText ?? '').trim();

  if (!code || !responseText) {
    res.status(400).json({ error: 'Vui lòng nhập mã lớp và nội dung phản hồi.' });
    return;
  }

  const session = db
    .prepare('SELECT id FROM classroom_sessions WHERE code = ? AND is_active = 1')
    .get(code) as { id: string } | undefined;

  if (!session) {
    res.status(404).json({ error: `Không tìm thấy phiên tương tác với mã lớp "${code}".` });
    return;
  }

  const id = `CR-${Date.now()}`;
  const now = new Date().toISOString();
  db.prepare(
    'INSERT INTO classroom_responses (id, session_id, user_id, student_name, response_text, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, session.id, req.user!.userId, req.user!.fullName, responseText, now);

  res.status(201).json({ id, sessionId: session.id, responseText, createdAt: now });
});

// ==========================================
// ADMIN SPACE ROUTES (RBAC: admin only)
// ==========================================

app.get(
  '/api/admin/overview',
  requireAuth,
  requireRole(['admin']),
  (_req, res) => {
    const users = db
      .prepare(
        `SELECT u.id, u.email, u.full_name as fullName, u.role, u.class_id as classId, c.name as className, u.is_demo as isDemo, u.approval_status as approvalStatus, u.created_at as createdAt
         FROM users u LEFT JOIN classes c ON u.class_id = c.id ORDER BY u.created_at DESC`
      )
      .all();

    const classes = db.prepare('SELECT * FROM classes ORDER BY created_at DESC').all();
    const aiLogs = db
      .prepare('SELECT id, user_id, endpoint as feature, model, status, latency_ms, created_at FROM ai_usage ORDER BY created_at DESC LIMIT 40')
      .all();

    const aiStats = db
      .prepare(
        `SELECT COUNT(*) as totalCalls,
                SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END) as successCalls,
                AVG(latency_ms) as avgLatencyMs
         FROM ai_usage`
      )
      .get();

    const geminiConfigured = Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );

    res.json({
      users,
      classes,
      aiLogs,
      aiStats,
      geminiConfigured,
      questions: loadQuestionsFromDb(true),
      settings: {
        aiModel: getSetting('ai_model', 'gemini-4-hydrogen'),
        aiRateLimitPerMin: getSetting('ai_rate_limit_per_min', '20'),
        footerContact: getSetting('footer_contact'),
        dataPolicy: getSetting('data_policy'),
        teacherInviteCode: getSetting('teacher_invite_code', ''),
        envTeacherCodeConfigured: Boolean(process.env.TEACHER_INVITE_CODE?.trim()),
      },
    });
  }
);

app.post(
  '/api/admin/users',
  requireAuth,
  requireRole(['admin']),
  (req, res) => {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const fullName = String(req.body?.fullName ?? '').trim();
    const role = String(req.body?.role ?? 'student') as UserRole;
    const password = String(req.body?.password ?? '');
    const classId = req.body?.classId ? String(req.body.classId) : null;

    if (!email || !fullName || !['student', 'teacher', 'admin'].includes(role) || password.length < 6) {
      res.status(400).json({ error: 'Thông tin tài khoản không hợp lệ (mật khẩu ≥ 6 kí tự).' });
      return;
    }

    const id = `USR-${Date.now()}`;
    const now = new Date().toISOString();
    try {
      db.prepare(
        'INSERT INTO users (id, email, full_name, password_hash, role, class_id, is_demo, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?)'
      ).run(id, email, fullName, hashPassword(password), role, classId, now);
      res.status(201).json({ id, email, fullName, role, classId, createdAt: now });
    } catch {
      res.status(409).json({ error: 'Email đã tồn tại.' });
    }
  }
);

app.post(
  '/api/admin/users/:id/approve',
  requireAuth,
  requireRole(['admin']),
  (req, res) => {
    const info = db
      .prepare("UPDATE users SET approval_status = 'active' WHERE id = ?")
      .run(req.params.id);
    if (info.changes === 0) {
      res.status(404).json({ error: 'Không tìm thấy tài khoản.' });
      return;
    }
    res.json({ approved: true });
  }
);

app.delete(
  '/api/admin/users/:id',
  requireAuth,
  requireRole(['admin']),
  (req: AuthenticatedRequest, res) => {
    if (req.params.id === req.user!.userId) {
      res.status(400).json({ error: 'Không thể tự xoá tài khoản quản trị đang đăng nhập.' });
      return;
    }
    db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
    res.json({ deleted: true });
  }
);

app.post(
  '/api/admin/change-password',
  requireAuth,
  requireRole(['admin']),
  (req: AuthenticatedRequest, res) => {
    const currentPassword = String(req.body?.currentPassword ?? '');
    const newPassword = String(req.body?.newPassword ?? '');
    if (!currentPassword || newPassword.length < 8) {
      res.status(400).json({
        error: 'Vui lòng nhập mật khẩu hiện tại và mật khẩu mới (tối thiểu 8 kí tự).',
      });
      return;
    }

    const row = db
      .prepare('SELECT id, password_hash FROM users WHERE id = ?')
      .get(req.user!.userId) as { id: string; password_hash: string } | undefined;
    if (!row) {
      res.status(404).json({ error: 'Không tìm thấy tài khoản quản trị.' });
      return;
    }

    const envAdminPass = process.env.ADMIN_PASSCODE?.trim() ?? '';
    const matchesCurrent = verifyPassword(currentPassword, row.password_hash);
    const matchesEnv = envAdminPass.length > 0 && timingSafeEqualStrings(currentPassword, envAdminPass);
    if (!matchesCurrent && !matchesEnv) {
      res.status(401).json({ error: 'Mật khẩu hiện tại không chính xác.' });
      return;
    }

    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(
      hashPassword(newPassword),
      row.id
    );
    res.json({ updated: true });
  }
);

app.post(
  '/api/admin/classes',
  requireAuth,
  requireRole(['admin']),
  (req, res) => {
    const code = String(req.body?.code ?? '').trim().toUpperCase();
    const name = String(req.body?.name ?? '').trim();
    const schoolName = String(req.body?.schoolName ?? 'THPT TP Đà Nẵng').trim();
    const rawGrade = Number(req.body?.grade ?? 11);
    const grade: GradeLevel = rawGrade === 10 || rawGrade === 12 ? rawGrade : 11;

    if (!code || !name) {
      res.status(400).json({ error: 'Vui lòng nhập mã lớp và tên lớp.' });
      return;
    }
    const id = `CLS-${Date.now()}`;
    const now = new Date().toISOString();
    try {
      db.prepare(
        'INSERT INTO classes (id, code, name, school_name, grade, teacher_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).run(id, code, name, schoolName, grade, null, now);
      res.status(201).json({ id, code, name, schoolName, grade, createdAt: now });
    } catch {
      res.status(409).json({ error: 'Mã lớp đã tồn tại.' });
    }
  }
);

app.put(
  '/api/admin/settings',
  requireAuth,
  requireRole(['admin']),
  (req, res) => {
    const { aiModel, aiRateLimitPerMin, footerContact, dataPolicy, teacherInviteCode } = req.body ?? {};
    if (aiModel) setSetting('ai_model', String(aiModel));
    if (aiRateLimitPerMin) setSetting('ai_rate_limit_per_min', String(aiRateLimitPerMin));
    if (footerContact !== undefined) setSetting('footer_contact', String(footerContact));
    if (dataPolicy !== undefined) setSetting('data_policy', String(dataPolicy));
    if (teacherInviteCode !== undefined) {
      setSetting('teacher_invite_code', String(teacherInviteCode).trim());
    }
    res.json({ updated: true });
  }
);

app.get(
  '/api/admin/backup',
  requireAuth,
  requireRole(['admin']),
  (_req, res) => {
    const snapshot = exportDatabaseSnapshot();
    res.json(snapshot);
  }
);

app.post(
  '/api/admin/restore',
  requireAuth,
  requireRole(['admin']),
  (req, res) => {
    const tables = req.body?.tables;
    if (!tables || typeof tables !== 'object') {
      res.status(400).json({ error: 'Tệp sao lưu JSON không đúng định dạng.' });
      return;
    }
    const settings = Array.isArray(tables.system_settings) ? tables.system_settings : [];
    const tx = db.transaction(() => {
      for (const s of settings) {
        if (s?.key && s?.value !== undefined) {
          setSetting(String(s.key), String(s.value));
        }
      }
    });
    tx();
    res.json({ restored: true, settingsCount: settings.length });
  }
);

async function startServer() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`LOCAL EDU AI+ running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
