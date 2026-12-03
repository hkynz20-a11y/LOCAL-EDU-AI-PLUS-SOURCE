import test from 'node:test';
import assert from 'node:assert/strict';
import { OFFICIAL_TOPICS, SOURCE_PAGE_CHUNKS, getLessonsByTopicMap } from '../data/curriculum';
import { OFFICIAL_QUESTION_BANK } from '../data/questionBank';
import { DANANG_LANDMARKS } from '../data/discoveryAndArchive';
import { retrieveRelevantChunks, normalizeVietnamese } from './rag';
import {
  buildExamQuestions,
  computeTopicMasteryStats,
  evaluateAchievements,
  gradeExamSubmission,
} from './quiz';

test('curriculum preserves exactly 6 official topics in official order without a 7th topic', () => {
  assert.equal(OFFICIAL_TOPICS.length, 6);
  assert.deepEqual(
    OFFICIAL_TOPICS.map((t) => t.title),
    [
      'Truyền thống yêu nước và cách mạng của quê hương đất Quảng',
      'Truyền thống hiếu học đất Quảng',
      'Sơ lược về văn học viết đất Quảng từ đầu thế kỉ XX đến năm 1945',
      'Nghệ thuật Tuồng đất Quảng',
      'Chính sách an sinh xã hội ở thành phố Đà Nẵng',
      'Những định hướng phát triển kinh tế – xã hội của thành phố Đà Nẵng',
    ]
  );
  for (const topic of OFFICIAL_TOPICS) {
    assert.ok(topic.lessons.length >= 2, `Topic ${topic.id} must have parsed lessons`);
    for (const lesson of topic.lessons) {
      assert.ok(lesson.sections.length >= 1, `Lesson ${lesson.id} must have sections`);
      for (const section of lesson.sections) {
        assert.equal(section.pdfPage, section.docPage + 4);
      }
    }
  }
});

test('RAG retrieval finds exact PDF sources and pages for core queries across all 6 topics', () => {
  const boBo = retrieveRelevantChunks('Chiến thắng Bồ Bồ 1954', SOURCE_PAGE_CHUNKS);
  assert.ok(boBo.length > 0);
  assert.equal(boBo[0].chunk.topicId, 1);

  const nguPhung = retrieveRelevantChunks('Ngũ phụng tề phi 1898', SOURCE_PAGE_CHUNKS);
  assert.ok(nguPhung.length > 0);
  assert.equal(nguPhung[0].chunk.topicId, 2);

  const dapDa = retrieveRelevantChunks('Đập đá ở Côn Lôn Phan Châu Trinh', SOURCE_PAGE_CHUNKS);
  assert.ok(dapDa.length > 0);
  assert.equal(dapDa[0].chunk.topicId, 3);

  const tuong = retrieveRelevantChunks('Nhà hát Tuồng Nguyễn Hiển Dĩnh 155 Phan Châu Trinh', SOURCE_PAGE_CHUNKS);
  assert.ok(tuong.length > 0);
  assert.equal(tuong[0].chunk.topicId, 4);

  const asxh = retrieveRelevantChunks('Chính sách 5 Không 3 Có 4 An Đà Nẵng', SOURCE_PAGE_CHUNKS);
  assert.ok(asxh.length > 0);
  assert.equal(asxh[0].chunk.topicId, 5);

  const qd72 = retrieveRelevantChunks('Quyết định 72/QĐ-TTg 2 vùng 2 cụm động lực', SOURCE_PAGE_CHUNKS);
  assert.ok(qd72.length > 0);
  assert.equal(qd72[0].chunk.topicId, 6);

  const unrelated = retrieveRelevantChunks('Lập trình lượng tử trên sao Hoả 2099', SOURCE_PAGE_CHUNKS);
  assert.equal(unrelated.length, 0);
});

test('Question bank covers all 6 topics and grading engine scores accurately', () => {
  for (let topicId = 1; topicId <= 6; topicId++) {
    const count = OFFICIAL_QUESTION_BANK.filter((q) => q.topicId === topicId).length;
    assert.ok(count >= 6, `Topic ${topicId} must have at least 6 verified questions`);
  }

  const exam = buildExamQuestions(OFFICIAL_QUESTION_BANK, {
    mode: 'topic',
    topicId: 1,
    questionCount: 4,
    durationMinutes: 15,
    shuffleQuestions: false,
    shuffleOptions: false,
  });
  assert.equal(exam.length, 4);

  const answers: Record<string, string> = {};
  for (const q of exam) {
    answers[q.id] = q.correctAnswer.split('|')[0];
  }

  const graded = gradeExamSubmission(exam, answers, {
    id: 'ATT-TEST-1',
    title: 'Kiểm tra Chủ đề 1',
    mode: 'topic',
    topicId: 1,
    durationSeconds: 120,
  });

  assert.equal(graded.correctCount, graded.autoGradedCount);
  assert.equal(graded.score, 10);

  const stats = computeTopicMasteryStats([graded], ['CD1-B1'], getLessonsByTopicMap());
  assert.equal(stats[0].completedLessons, 1);
  assert.equal(stats[0].avgAccuracy, 100);

  const achs = evaluateAchievements({
    completedLessonsCount: 1,
    totalLessonsCount: 13,
    examAttempts: [graded],
    notesCount: 3,
    gamesPlayedCount: 2,
  });
  assert.equal(achs.find((a) => a.id === 'ach-high-score')?.unlocked, true);
  assert.equal(achs.find((a) => a.id === 'ach-notes')?.unlocked, true);
});

test('Da Nang Digital Discovery includes all 9 required landmarks with unique images and heritage notes', () => {
  assert.equal(DANANG_LANDMARKS.length, 9);
  const imageUrls = new Set(DANANG_LANDMARKS.map((l) => l.imageUrl).filter(Boolean));
  assert.equal(imageUrls.size, 9, 'Every one of the 9 landmarks must have its own unique imageUrl');
  for (const lm of DANANG_LANDMARKS) {
    assert.ok(lm.googleMapsUrl?.includes('google.com/maps'), `${lm.id} must have a Google Maps link`);
  }
  const hoiAn = DANANG_LANDMARKS.find((l) => normalizeVietnamese(l.name).includes('hoi an'));
  const mySon = DANANG_LANDMARKS.find((l) => normalizeVietnamese(l.name).includes('my son'));
  assert.ok(hoiAn?.isHeritageDiscoveryNote);
  assert.ok(mySon?.isHeritageDiscoveryNote);
});

import {
  formatLessonPlanMarkdown,
  isTransientGeminiError,
  mapGeminiError,
  normalizeSlideDrafts,
  shouldTryNextModel,
} from '../../server/geminiHelpers';

test('Gemini error mapping translates 503 UNAVAILABLE into friendly Vietnamese without raw JSON', () => {
  const err503 = new Error(
    '{"error":{"code":503,"message":"This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.","status":"UNAVAILABLE"}}'
  );
  assert.equal(isTransientGeminiError(err503), true);
  assert.equal(shouldTryNextModel(err503), true);
  const mapped = mapGeminiError(err503);
  assert.equal(mapped.status, 503);
  assert.ok(mapped.message.includes('503'));
  assert.equal(mapped.message.includes('"status":"UNAVAILABLE"'), false);

  const errTimeout = new Error('gemini-4-hydrogen timeout (14000ms)');
  assert.equal(isTransientGeminiError(errTimeout), true);
  assert.equal(shouldTryNextModel(errTimeout), true);

  const err429 = new Error('429 RESOURCE_EXHAUSTED');
  assert.equal(isTransientGeminiError(err429), false);
  assert.equal(shouldTryNextModel(err429), true);
  assert.equal(mapGeminiError(err429).status, 429);

  const err403 = new Error('403 PERMISSION_DENIED API_KEY_INVALID');
  assert.equal(shouldTryNextModel(err403), false);
});

test('formatLessonPlanMarkdown and normalizeSlideDrafts produce clean teacher-editable structures', () => {
  const md = formatLessonPlanMarkdown(
    {
      title: 'Chiến thắng Bồ Bồ 1954',
      objectives: ['Nêu được diễn biến chính'],
      keyPoints: ['Chiến công của quân dân Điện Bàn'],
      activities: {
        warmUp: 'Xem ảnh tư liệu Đà Nẵng',
        exploration: 'Đọc mục I tài liệu lớp 11',
      },
      assessmentQuestions: ['Ý nghĩa chiến thắng Bồ Bồ?'],
      sourcePages: 'Trang 9–11 (PDF 13–15)',
    },
    'Fallback',
    45
  );
  assert.ok(md.includes('# Chiến thắng Bồ Bồ 1954'));
  assert.ok(md.includes('Hoạt động Khởi động'));
  assert.equal(md.includes('[object Object]'), false);

  const slides = normalizeSlideDrafts([
    {
      slideNumber: 1,
      title: 'Nghệ thuật Tuồng',
      bullets: ['Di sản văn hoá đất Quảng'],
      suggestedVisual: 'Ảnh mặt nạ Tuồng',
      docPageRef: 'Trang 34',
      speakerNotes: 'Giới thiệu chung',
    },
  ]);
  assert.equal(slides.length, 1);
  assert.ok(slides[0].visualSuggestion.includes('Ảnh mặt nạ Tuồng'));
  assert.ok(slides[0].visualSuggestion.includes('Trang 34'));
});
