import type { SourcePageChunk } from '../types/edu';

export interface RagMatch {
  chunk: SourcePageChunk;
  score: number;
  matchedTerms: string[];
}

const VIETNAMESE_STOPWORDS = new Set([
  'là', 'gì', 'của', 'và', 'các', 'những', 'trong', 'cho', 'với', 'về', 'tại',
  'được', 'có', 'không', 'nào', 'khi', 'này', 'đó', 'như', 'thế', 'em',
  'hãy', 'trình', 'bày', 'nêu', 'giải', 'thích', 'biết', 'ở', 'đâu', 'từ',
  'đến', 'năm', 'ngày', 'tháng', 'người', 'làm', 'sao', 'vì', 'bởi', 'một',
  'hai', 'ba', 'nhiều', 'rất', 'còn', 'đã', 'sẽ', 'đang', 'theo', 'trên', 'dưới',
]);

export function normalizeVietnamese(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function cleanVietnameseText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractSearchTerms(query: string): string[] {
  const tokens = cleanVietnameseText(query)
    .split(' ')
    .filter((t) => t.length >= 2 && !VIETNAMESE_STOPWORDS.has(t));
  return Array.from(new Set(tokens));
}

export function detectRelevantTopicIds(query: string): number[] {
  const norm = normalizeVietnamese(query);
  const matched: number[] = [];

  if (
    /yeu nuoc|cach mang|dien hai|1858|nguyen tri phuong|nghia hoi|nguyen duy hieu|tran van du|dong du|duy tan|chong thue|thai phien|tran cao van|1916|dang bo|phan van dinh|viet quang|1945|bo bo|nui thanh|thuong duc|29 3 1975|me thu|ba me viet nam anh hung/.test(
      norm
    )
  ) {
    matched.push(1);
  }
  if (
    /hieu hoc|khoa cu|ngu phung te phi|tu ho|tu kiet|van chi|khong mieu|la chau|pham phu thu|do thuc tinh|le tan toan|nguyen dinh tuu|nguyen thuat|hoi khuyen hoc|nam chau|dat hoc/.test(
      norm
    )
  ) {
    matched.push(2);
  }
  if (
    /van hoc|tac gia|tac pham|dap da o con lon|phan chau trinh|huynh thi bao hoa|tay phuong my nhon|ba na du ky|nguyen van xuan|phan khoi|tinh gia|thach lam|gio dau mua|pham hau|xuan tam|nam tran|hang phuong|chi thanh thong thanh/.test(
      norm
    )
  ) {
    matched.push(3);
  }
  if (
    /tuong|hat boi|hat bo|nguyen hien dinh|tong phuoc pho|hoang chau ky|hoa trang|mat na|noi loi|hat nam|hat khach|di san phi vat the|nha hat tuong/.test(
      norm
    )
  ) {
    matched.push(4);
  }
  if (
    /an sinh|asxh|5 khong|3 co|4 an|bao hiem|bhxh|bhyt|giam ngheo|tro giup xa hoi|den on dap nghia|nha tinh nghia|ket nghia/.test(
      norm
    )
  ) {
    matched.push(5);
  }
  if (
    /kinh te|xa hoi|dinh huong|quy hoach|72 qd ttg|chu lai|cang ky ha|cua lo|chuyen doi so|ict|chinh quyen so|khoi nghiep|techfest|giao duc 2018|y te|trach nhiem xa hoi|sap nhap|94 don vi|grdp/.test(
      norm
    )
  ) {
    matched.push(6);
  }

  return matched;
}

export function retrieveRelevantChunks(
  query: string,
  chunks: SourcePageChunk[],
  preferredTopicId?: number,
  topK = 5
): RagMatch[] {
  const cleanQuery = cleanVietnameseText(query);
  const normQuery = normalizeVietnamese(query);
  if (!normQuery) return [];

  const terms = extractSearchTerms(query);
  const detectedTopics = detectRelevantTopicIds(query);

  const scored: RagMatch[] = chunks.map((chunk) => {
    const cleanTitle = cleanVietnameseText(chunk.title);
    const cleanContent = cleanVietnameseText(chunk.content);
    const cleanKeywords = chunk.keywords.map((k) => cleanVietnameseText(k));
    const normTitle = normalizeVietnamese(chunk.title);
    const normContent = normalizeVietnamese(chunk.content);
    const normKeywords = chunk.keywords.map((k) => normalizeVietnamese(k));

    let score = 0;
    const matchedTerms: string[] = [];

    if (preferredTopicId && chunk.topicId === preferredTopicId) {
      score += 4;
    }
    if (detectedTopics.includes(chunk.topicId)) {
      score += 5;
    }

    if (cleanContent.includes(cleanQuery) || cleanTitle.includes(cleanQuery)) {
      score += 24;
      matchedTerms.push(query.trim());
    } else if (normContent.includes(normQuery) || normTitle.includes(normQuery)) {
      score += 18;
      matchedTerms.push(query.trim());
    }

    for (const kw of cleanKeywords) {
      if (kw && cleanQuery.includes(kw)) {
        score += 14;
        matchedTerms.push(kw);
      }
    }
    for (const kw of normKeywords) {
      if (kw && normQuery.includes(kw) && !matchedTerms.includes(kw)) {
        score += 10;
        matchedTerms.push(kw);
      }
    }

    for (const term of terms) {
      const escapedExact = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const exactRegex = new RegExp(`(?:^|\\s)${escapedExact}(?:$|\\s)`);

      let hit = false;
      if (exactRegex.test(cleanTitle)) {
        score += 5;
        hit = true;
      }
      if (cleanKeywords.some((k) => exactRegex.test(k))) {
        score += 4;
        hit = true;
      }
      if (exactRegex.test(cleanContent)) {
        score += 3;
        hit = true;
      }

      if (!hit) {
        const normTerm = normalizeVietnamese(term);
        if (normTerm.length >= 3) {
          const escapedNorm = normTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const normRegex = new RegExp(`(?:^|\\s)${escapedNorm}(?:$|\\s)`);
          if (normRegex.test(normTitle) || normRegex.test(normContent)) {
            score += 1.5;
            hit = true;
          }
        }
      }

      if (hit) matchedTerms.push(term);
    }

    return {
      chunk,
      score,
      matchedTerms: Array.from(new Set(matchedTerms)),
    };
  });

  return scored
    .filter((item) => item.score >= 8)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}
