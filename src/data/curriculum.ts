import type { GradeLevel, Lesson, SourcePageChunk, Topic } from '../types/edu';
import { TOPICS_1_TO_3 } from './topics1to3';
import { TOPICS_4_TO_6 } from './topics4to6';
import { TOPICS_GRADE_10 } from './topicsGrade10';
import { TOPICS_GRADE_12 } from './topicsGrade12';

export const PDF_DOCUMENT_URL =
  '/assets/aistudio/Tai_lieu_GD_P_lop_11_nam_25-26_THPTBTM_chinh_thuc_1__162b6e66.pdf';

export const PDF_METADATA = {
  title: 'Tài liệu Giáo dục địa phương thành phố Đà Nẵng – THPT (Lớp 10, 11, 12)',
  issuer: 'Sở Giáo dục và Đào tạo TP Đà Nẵng – Trường THPT Bắc Trà My',
  year: '2025–2026',
  totalPdfPages: 70,
  totalTopics: 16,
  grade11Topics: 6,
};

function attachGrade(topics: Topic[], grade: GradeLevel): Topic[] {
  return topics.map((t) => ({
    ...t,
    grade,
    lessons: t.lessons.map((l) => ({
      ...l,
      grade,
    })),
  }));
}

// Preserved 6 official Grade 11 topics in exact official order (IDs 1..6)
export const OFFICIAL_TOPICS: Topic[] = attachGrade([...TOPICS_1_TO_3, ...TOPICS_4_TO_6], 11);
export const GRADE_10_TOPICS: Topic[] = attachGrade(TOPICS_GRADE_10, 10);
export const GRADE_11_TOPICS: Topic[] = OFFICIAL_TOPICS;
export const GRADE_12_TOPICS: Topic[] = attachGrade(TOPICS_GRADE_12, 12);

export const ALL_TOPICS: Topic[] = [
  ...GRADE_10_TOPICS,
  ...GRADE_11_TOPICS,
  ...GRADE_12_TOPICS,
];

export const CURRICULUM_BY_GRADE: Record<GradeLevel, Topic[]> = {
  10: GRADE_10_TOPICS,
  11: GRADE_11_TOPICS,
  12: GRADE_12_TOPICS,
};

export function getTopicGrade(topicId: number): GradeLevel {
  if (topicId >= 100 && topicId < 120) return 10;
  if (topicId >= 120) return 12;
  return 11;
}

export function getTopicsByGrade(grade?: GradeLevel | 'all'): Topic[] {
  if (!grade || grade === 'all') return ALL_TOPICS;
  return CURRICULUM_BY_GRADE[grade] ?? ALL_TOPICS;
}

export function getAllLessons(grade?: GradeLevel | 'all'): Lesson[] {
  return getTopicsByGrade(grade).flatMap((t) => t.lessons);
}

export function getLessonsByTopicMap(grade?: GradeLevel | 'all'): Record<number, string[]> {
  const map: Record<number, string[]> = {};
  for (const topic of getTopicsByGrade(grade)) {
    map[topic.id] = topic.lessons.map((l) => l.id);
  }
  return map;
}

export function findTopicById(topicId: number): Topic | undefined {
  return ALL_TOPICS.find((t) => t.id === topicId);
}

export function findLessonById(lessonId: string): Lesson | undefined {
  return ALL_TOPICS.flatMap((t) => t.lessons).find((l) => l.id === lessonId);
}

export const SOURCE_PAGE_CHUNKS: SourcePageChunk[] = ALL_TOPICS.flatMap((topic) =>
  topic.lessons.flatMap((lesson) => {
    const grade = topic.grade ?? getTopicGrade(topic.id);
    const sectionChunks: SourcePageChunk[] = lesson.sections.map((section) => {
      const extraParts: string[] = [];
      if (section.concepts?.length) extraParts.push(`Khái niệm: ${section.concepts.join(' ')}`);
      if (section.events?.length) extraParts.push(`Sự kiện: ${section.events.join(' | ')}`);
      if (section.figures?.length) extraParts.push(`Nhân vật: ${section.figures.join(', ')}`);
      if (section.quote) extraParts.push(`Trích dẫn: ${section.quote}`);

      return {
        id: section.id,
        topicId: topic.id,
        grade,
        topicTitle: topic.title,
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        docPage: section.docPage,
        pdfPage: section.pdfPage,
        title: section.heading,
        content: [...section.content, ...extraParts].join('\n'),
        keywords: [...lesson.keywords, ...(section.figures ?? [])],
      };
    });

    const summaryChunk: SourcePageChunk = {
      id: `${lesson.id}-SUM`,
      topicId: topic.id,
      grade,
      topicTitle: topic.title,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      docPage: lesson.sections[0]?.docPage ?? 1,
      pdfPage: lesson.sections[0]?.pdfPage ?? (grade === 11 ? 5 : 1),
      title: `Tổng hợp trọng tâm: ${lesson.title}`,
      content: [
        lesson.summary,
        ...lesson.keyTakeaways,
        ...(lesson.reinforcementQuestions ?? []),
      ].join('\n'),
      keywords: lesson.keywords,
    };

    return [summaryChunk, ...sectionChunks];
  })
);
