import type { Lesson, SourcePageChunk, Topic } from '../types/edu';
import { TOPICS_1_TO_3 } from './topics1to3';
import { TOPICS_4_TO_6 } from './topics4to6';

export const PDF_DOCUMENT_URL =
  '/assets/aistudio/Tai_lieu_GD_P_lop_11_nam_25-26_THPTBTM_chinh_thuc_1__162b6e66.pdf';

export const PDF_METADATA = {
  title: 'Tài liệu Giáo dục địa phương thành phố Đà Nẵng – Lớp 11',
  issuer: 'Sở Giáo dục và Đào tạo TP Đà Nẵng – Trường THPT Bắc Trà My',
  year: '2025–2026',
  totalPdfPages: 70,
  totalTopics: 6,
};

export const OFFICIAL_TOPICS: Topic[] = [...TOPICS_1_TO_3, ...TOPICS_4_TO_6];

export function getAllLessons(): Lesson[] {
  return OFFICIAL_TOPICS.flatMap((t) => t.lessons);
}

export function getLessonsByTopicMap(): Record<number, string[]> {
  const map: Record<number, string[]> = {};
  for (const topic of OFFICIAL_TOPICS) {
    map[topic.id] = topic.lessons.map((l) => l.id);
  }
  return map;
}

export function findTopicById(topicId: number): Topic | undefined {
  return OFFICIAL_TOPICS.find((t) => t.id === topicId);
}

export function findLessonById(lessonId: string): Lesson | undefined {
  return getAllLessons().find((l) => l.id === lessonId);
}

export const SOURCE_PAGE_CHUNKS: SourcePageChunk[] = OFFICIAL_TOPICS.flatMap((topic) =>
  topic.lessons.flatMap((lesson) => {
    const sectionChunks: SourcePageChunk[] = lesson.sections.map((section) => {
      const extraParts: string[] = [];
      if (section.concepts?.length) extraParts.push(`Khái niệm: ${section.concepts.join(' ')}`);
      if (section.events?.length) extraParts.push(`Sự kiện: ${section.events.join(' | ')}`);
      if (section.figures?.length) extraParts.push(`Nhân vật: ${section.figures.join(', ')}`);
      if (section.quote) extraParts.push(`Trích dẫn: ${section.quote}`);

      return {
        id: section.id,
        topicId: topic.id,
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
      topicTitle: topic.title,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      docPage: lesson.sections[0]?.docPage ?? 1,
      pdfPage: lesson.sections[0]?.pdfPage ?? 5,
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
