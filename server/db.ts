import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { ALL_TOPICS, getTopicGrade } from '../src/data/curriculum';
import { OFFICIAL_QUESTION_BANK } from '../src/data/questionBank';
import { hashPassword } from './auth';

const WORKSPACE_DIR = path.resolve(process.cwd(), 'workspace');
if (!fs.existsSync(WORKSPACE_DIR)) {
  fs.mkdirSync(WORKSPACE_DIR, { recursive: true });
}

const DB_PATH = path.join(WORKSPACE_DIR, 'local_edu_ai.db');
export const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function ensureColumn(table: string, column: string, defSql: string) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${defSql}`);
  }
}

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS roles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS classes (
      id TEXT PRIMARY KEY,
      code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      school_name TEXT NOT NULL,
      grade INTEGER NOT NULL DEFAULT 11,
      teacher_id TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('student', 'teacher', 'admin')),
      class_id TEXT,
      is_demo INTEGER NOT NULL DEFAULT 0,
      approval_status TEXT NOT NULL DEFAULT 'active' CHECK (approval_status IN ('active', 'pending')),
      created_at TEXT NOT NULL,
      FOREIGN KEY (role) REFERENCES roles(id),
      FOREIGN KEY (class_id) REFERENCES classes(id)
    );

    CREATE TABLE IF NOT EXISTS enrollments (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      class_id TEXT NOT NULL,
      joined_at TEXT NOT NULL,
      UNIQUE(user_id, class_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS topics (
      id INTEGER PRIMARY KEY,
      code TEXT NOT NULL,
      grade INTEGER NOT NULL DEFAULT 11,
      title TEXT NOT NULL,
      short_title TEXT NOT NULL,
      description TEXT NOT NULL,
      doc_page_range TEXT NOT NULL,
      pdf_page_range TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lessons (
      id TEXT PRIMARY KEY,
      topic_id INTEGER NOT NULL,
      grade INTEGER NOT NULL DEFAULT 11,
      code TEXT NOT NULL,
      title TEXT NOT NULL,
      doc_page_range TEXT NOT NULL,
      pdf_page_range TEXT NOT NULL,
      FOREIGN KEY (topic_id) REFERENCES topics(id)
    );

    CREATE TABLE IF NOT EXISTS questions (
      id TEXT PRIMARY KEY,
      topic_id INTEGER NOT NULL,
      lesson_id TEXT,
      grade INTEGER NOT NULL DEFAULT 11,
      type TEXT NOT NULL,
      level TEXT NOT NULL,
      prompt TEXT NOT NULL,
      correct_answer TEXT NOT NULL,
      explanation TEXT NOT NULL,
      doc_page INTEGER NOT NULL,
      pdf_page INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('approved', 'pending')),
      is_ai_generated INTEGER NOT NULL DEFAULT 0,
      created_by TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (topic_id) REFERENCES topics(id)
    );

    CREATE TABLE IF NOT EXISTS question_options (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id TEXT NOT NULL,
      option_text TEXT NOT NULL,
      sort_order INTEGER NOT NULL,
      FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS exams (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      topic_id INTEGER,
      class_id TEXT,
      created_by TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL,
      question_ids_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS exam_attempts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      exam_id TEXT,
      title TEXT NOT NULL,
      mode TEXT NOT NULL,
      topic_id INTEGER,
      total_questions INTEGER NOT NULL,
      auto_graded_count INTEGER NOT NULL,
      correct_count INTEGER NOT NULL,
      score REAL NOT NULL,
      duration_seconds INTEGER NOT NULL,
      details_json TEXT NOT NULL,
      submitted_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS learning_progress (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      lesson_id TEXT NOT NULL,
      topic_id INTEGER NOT NULL,
      completed INTEGER NOT NULL DEFAULT 1,
      study_seconds INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      UNIQUE(user_id, lesson_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_notes (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      lesson_id TEXT NOT NULL,
      topic_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS ai_conversations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      topic_id INTEGER,
      role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
      message TEXT NOT NULL,
      citations_json TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS ai_usage (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      endpoint TEXT NOT NULL,
      model TEXT NOT NULL,
      status TEXT NOT NULL,
      latency_ms INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS teaching_activities (
      id TEXT PRIMARY KEY,
      teacher_id TEXT NOT NULL,
      activity_type TEXT NOT NULL CHECK (activity_type IN ('lesson_plan', 'slide_deck', 'group_activity', 'assignment')),
      topic_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      content_json TEXT NOT NULL,
      class_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS classroom_sessions (
      id TEXT PRIMARY KEY,
      code TEXT UNIQUE NOT NULL,
      teacher_id TEXT NOT NULL,
      class_id TEXT,
      title TEXT NOT NULL,
      prompt TEXT NOT NULL,
      mode TEXT NOT NULL CHECK (mode IN ('poll', 'live_question', 'group_task')),
      options_json TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS classroom_responses (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      student_name TEXT NOT NULL,
      response_text TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (session_id) REFERENCES classroom_sessions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS game_scores (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      game_id TEXT NOT NULL,
      game_name TEXT NOT NULL,
      score INTEGER NOT NULL,
      max_score INTEGER NOT NULL,
      played_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS system_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // Safe schema migrations for existing SQLite databases
  ensureColumn('classes', 'grade', 'INTEGER NOT NULL DEFAULT 11');
  ensureColumn('topics', 'grade', 'INTEGER NOT NULL DEFAULT 11');
  ensureColumn('lessons', 'grade', 'INTEGER NOT NULL DEFAULT 11');
  ensureColumn('questions', 'grade', 'INTEGER NOT NULL DEFAULT 11');
  ensureColumn('users', 'approval_status', "TEXT NOT NULL DEFAULT 'active'");

  const now = new Date().toISOString();

  // Seed roles
  const insertRole = db.prepare(
    `INSERT INTO roles (id, name, description) VALUES (?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET description = excluded.description`
  );
  insertRole.run('student', 'Học sinh THPT', 'Học tập chương trình GDĐP Lớp 10–11–12, làm bài kiểm tra, dùng LOCAL AI');
  insertRole.run('teacher', 'Giáo viên THPT', 'Soạn giáo án AI, tạo slide, ra đề, quản lí lớp học THPT');
  insertRole.run('admin', 'Quản trị viên', 'Quản lí người dùng, học liệu, cấu hình AI, sao lưu');

  // Seed classes across Grade 10, 11, 12
  const insertClass = db.prepare(
    'INSERT OR IGNORE INTO classes (id, code, name, school_name, grade, teacher_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  insertClass.run('CLS-10A1', 'GD10-A1', 'Lớp 10A1', 'Trường THPT Bắc Trà My', 10, 'USR-TEACHER-DEMO', now);
  insertClass.run('CLS-11A1', 'GD11-A1', 'Lớp 11A1', 'Trường THPT Bắc Trà My', 11, 'USR-TEACHER-DEMO', now);
  insertClass.run('CLS-11A2', 'GD11-A2', 'Lớp 11A2', 'Trường THPT Thái Phiên', 11, 'USR-TEACHER-DEMO', now);
  insertClass.run('CLS-12A1', 'GD12-A1', 'Lớp 12A1', 'Trường THPT Lê Hồng Phong', 12, 'USR-TEACHER-DEMO', now);

  // Seed DEMO Student & Teacher accounts (clearly labeled DEMO, never hardcoded admin)
  const insertUser = db.prepare(
    'INSERT OR IGNORE INTO users (id, email, full_name, password_hash, role, class_id, is_demo, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );
  insertUser.run(
    'USR-STUDENT-DEMO',
    'hocsinh@localedu.vn',
    'Nguyễn Minh Khôi [DEMO]',
    hashPassword('HocSinh@11'),
    'student',
    'CLS-11A1',
    1,
    now
  );
  insertUser.run(
    'USR-STUDENT-DEMO-2',
    'minhanh@localedu.vn',
    'Trần Ngọc Minh Anh [DEMO]',
    hashPassword('HocSinh@11'),
    'student',
    'CLS-11A1',
    1,
    now
  );
  insertUser.run(
    'USR-TEACHER-DEMO',
    'giaovien@localedu.vn',
    'Cô Lê Thị Thu Hương [DEMO]',
    hashPassword('GiaoVien@11'),
    'teacher',
    'CLS-11A1',
    1,
    now
  );

  // Enrollments
  const insertEnroll = db.prepare(
    'INSERT OR IGNORE INTO enrollments (id, user_id, class_id, joined_at) VALUES (?, ?, ?, ?)'
  );
  insertEnroll.run('ENR-1', 'USR-STUDENT-DEMO', 'CLS-11A1', now);
  insertEnroll.run('ENR-2', 'USR-STUDENT-DEMO-2', 'CLS-11A1', now);

  // Sync all 16 official topics & lessons across Grades 10, 11, 12
  const upsertTopic = db.prepare(`
    INSERT INTO topics (id, code, grade, title, short_title, description, doc_page_range, pdf_page_range)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      grade = excluded.grade,
      title = excluded.title,
      short_title = excluded.short_title,
      description = excluded.description,
      doc_page_range = excluded.doc_page_range,
      pdf_page_range = excluded.pdf_page_range
  `);
  const upsertLesson = db.prepare(`
    INSERT INTO lessons (id, topic_id, grade, code, title, doc_page_range, pdf_page_range)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      grade = excluded.grade,
      title = excluded.title,
      doc_page_range = excluded.doc_page_range,
      pdf_page_range = excluded.pdf_page_range
  `);
  for (const t of ALL_TOPICS) {
    const tGrade = t.grade ?? getTopicGrade(t.id);
    upsertTopic.run(
      t.id,
      t.code,
      tGrade,
      t.title,
      t.shortTitle,
      t.description,
      t.docPageRange,
      t.pdfPageRange
    );
    for (const l of t.lessons) {
      upsertLesson.run(l.id, t.id, l.grade ?? tGrade, l.code, l.title, l.docPageRange, l.pdfPageRange);
    }
  }

  // Upsert seeded Question Bank safely (allows new Grade 10 & 12 items to seed into existing DB)
  const insQ = db.prepare(`
    INSERT OR IGNORE INTO questions (id, topic_id, lesson_id, grade, type, level, prompt, correct_answer, explanation, doc_page, pdf_page, status, is_ai_generated, created_by, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const checkOpts = db.prepare('SELECT COUNT(*) as cnt FROM question_options WHERE question_id = ?');
  const insOpt = db.prepare(
    'INSERT INTO question_options (question_id, option_text, sort_order) VALUES (?, ?, ?)'
  );
  for (const q of OFFICIAL_QUESTION_BANK) {
    const qGrade = q.grade ?? getTopicGrade(q.topicId);
    insQ.run(
      q.id,
      q.topicId,
      q.lessonId ?? null,
      qGrade,
      q.type,
      q.level,
      q.prompt,
      q.correctAnswer,
      q.explanation,
      q.docPage,
      q.pdfPage,
      q.status,
      q.isAiGenerated ? 1 : 0,
      'SYSTEM_PDF',
      now
    );
    if (q.options && q.options.length > 0) {
      const existingOpts = checkOpts.get(q.id) as { cnt: number };
      if (existingOpts.cnt === 0) {
        q.options.forEach((opt, idx) => {
          insOpt.run(q.id, opt, idx);
        });
      }
    }
  }
  db.exec(`
    UPDATE questions SET grade = 10 WHERE topic_id >= 100 AND topic_id < 120 AND grade != 10;
    UPDATE questions SET grade = 12 WHERE topic_id >= 120 AND grade != 12;
  `);

  // Seed sample classroom session for demo if empty
  const sessCount = db.prepare('SELECT COUNT(*) as count FROM classroom_sessions').get() as {
    count: number;
  };
  if (sessCount.count === 0) {
    db.prepare(`
      INSERT INTO classroom_sessions (id, code, teacher_id, class_id, title, prompt, mode, options_json, is_active, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'CS-DEMO-1',
      'DN11A1',
      'USR-TEACHER-DEMO',
      'CLS-11A1',
      'Thảo luận nhanh Chủ đề 1',
      'Theo em, bài học kinh nghiệm lớn nhất từ cuộc kháng chiến 18 tháng bảo vệ Đà Nẵng (1858–1860) là gì?',
      'poll',
      JSON.stringify([
        'Đoàn kết quân dân và chiến thuật linh hoạt “vườn không nhà trống”',
        'Chuẩn bị phòng tuyến từ sớm tại Thành Điện Hải',
        'Tinh thần chủ động đánh địch tiêu hao sinh lực',
      ]),
      1,
      now
    );
  }

  // Default system settings
  const insSet = db.prepare(
    'INSERT OR IGNORE INTO system_settings (key, value, updated_at) VALUES (?, ?, ?)'
  );
  insSet.run('ai_model', 'gemini-4-hydrogen', now);
  insSet.run('ai_rate_limit_per_min', '20', now);
  insSet.run(
    'footer_contact',
    'Ban Biên tập học liệu số GDĐP TP Đà Nẵng · Sở GD&ĐT TP Đà Nẵng · Trường THPT Bắc Trà My',
    now
  );
  insSet.run(
    'data_policy',
    'Dữ liệu học tập tuân thủ phạm vi Giáo dục địa phương TP Đà Nẵng THPT (Lớp 10, 11, 12), bảo mật khoá API phía máy chủ và phân quyền giáo viên – học sinh.',
    now
  );
  db.prepare(
    `UPDATE system_settings SET value = ?, updated_at = ? WHERE key = 'data_policy' AND value LIKE '%phạm vi Giáo dục địa phương TP Đà Nẵng lớp 11%'`
  ).run(
    'Dữ liệu học tập tuân thủ phạm vi Giáo dục địa phương TP Đà Nẵng THPT (Lớp 10, 11, 12), bảo mật khoá API phía máy chủ và phân quyền giáo viên – học sinh.',
    now
  );
}

export function getSetting(key: string, fallback = ''): string {
  const row = db
    .prepare('SELECT value FROM system_settings WHERE key = ?')
    .get(key) as { value: string } | undefined;
  return row ? row.value : fallback;
}

export function setSetting(key: string, value: string) {
  db.prepare(
    `INSERT INTO system_settings (key, value, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
  ).run(key, value, new Date().toISOString());
}

export function exportDatabaseSnapshot() {
  const tables = [
    'classes',
    'users',
    'enrollments',
    'questions',
    'question_options',
    'exams',
    'exam_attempts',
    'learning_progress',
    'user_notes',
    'ai_conversations',
    'teaching_activities',
    'classroom_sessions',
    'classroom_responses',
    'game_scores',
    'system_settings',
  ] as const;

  const snapshot: Record<string, unknown[]> = {};
  for (const table of tables) {
    if (table === 'users') {
      snapshot[table] = db
        .prepare(
          'SELECT id, email, full_name, role, class_id, is_demo, created_at FROM users'
        )
        .all();
    } else {
      snapshot[table] = db.prepare(`SELECT * FROM ${table}`).all();
    }
  }
  return {
    exportedAt: new Date().toISOString(),
    version: '1.0',
    tables: snapshot,
  };
}
