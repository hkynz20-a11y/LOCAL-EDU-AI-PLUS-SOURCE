import type { GradeLevel, SourcePageChunk } from '../types/edu';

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

function inferGradeFromTopicId(topicId: number): GradeLevel {
  if (topicId >= 100 && topicId < 120) return 10;
  if (topicId >= 120) return 12;
  return 11;
}

export function detectRelevantTopicIds(query: string): number[] {
  const norm = normalizeVietnamese(query);
  const matched: number[] = [];

  // Lớp 11 (giữ nguyên 6 chủ đề 1..6)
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
    /van hoc.*1945|tac gia|tac pham|dap da o con lon|phan chau trinh|huynh thi bao hoa|tay phuong my nhon|ba na du ky|nguyen van xuan|phan khoi|tinh gia|thach lam|gio dau mua|pham hau|xuan tam|nam tran|hang phuong|chi thanh thong thanh/.test(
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

  // Lớp 10 (101..105)
  if (
    /vi tri dia li|hai van|hanh lang kinh te dong tay|ewec|tien sa|lien chieu|cang bien|cua ngo|15 55|16 20|hoang sa|duong bo|duong sat|san bay quoc te da nang/.test(
      norm
    )
  ) {
    matched.push(101);
  }
  if (
    /tin nguong|ton giao|cau ngu|ca ong|ba trao|linh ung|chua tam thai|nha tho con ga|cao dai|thanh that|tuy loan|an hai|dinh lang|tho cung/.test(
      norm
    )
  ) {
    matched.push(102);
  }
  if (
    /van hoa truyen thong|ma nhai|ngu hanh son|le hoi quan the am|duong tinh|ngu hanh|mi quang|banh trang tuy loan|goi ca nam o|hien hoa|nghia tinh|hieu khach/.test(
      norm
    )
  ) {
    matched.push(103);
  }
  if (
    /nganh nghe|da mi nghe|non nuoc|huynh ba quat|nuoc mam nam o|ca com than|banh trang|banh kho me|cam le|cong nghe cao|du lich dich vu|hoa vang/.test(
      norm
    )
  ) {
    matched.push(104);
  }
  if (
    /da dang sinh hoc|son tra|vooc cha va|cha va chan nau|ba na nui chua|ran san ho|co bien|nam hai van|phuong nam|khu bao ton thien nhien|loai nguy cap/.test(
      norm
    )
  ) {
    matched.push(105);
  }

  // Lớp 12 (121..125)
  if (
    /danh nhan|thoai ngoc hau|nguyen van thoai|vinh te|an hai tay|ong ich khiem|le van hien|bo truong tai chinh|do quang|tran quy cap|hoang dieu|nguyen ba thanh/.test(
      norm
    )
  ) {
    matched.push(121);
  }
  if (
    /van hoc.*1945|sau 1945|khang chien|nguyen chi trung|bui minh quoc|thai ba loi|nguyen nhat anh|thanh que|ngan thuong|tap chi non nuoc|huong dat quang|sau 1975/.test(
      norm
    )
  ) {
    matched.push(122);
  }
  if (
    /van nghe si|phan huynh dieu|doan ve quoc quan|thuyen va bien|luu quang vu|hon truong ba da hang thit|thuan yen|che lan vien|xuan dieu|hoang tuy/.test(
      norm
    )
  ) {
    matched.push(123);
  }
  if (
    /do thi hoa|1997|truc thuoc trung uong|do thi thong minh|cau rong|cau song han|thuan phuoc|ngap ung|giao thong cong cong|khong gian xanh|do thi ben vung/.test(
      norm
    )
  ) {
    matched.push(124);
  }
  if (
    /lao dong|viec lam|dinh huong nghe nghiep|ban dan|vi mach|logistics|du lich chat luong cao|ky nang so|ngoai ngu|chon nghe|khoi nghiep tre|thi truong lao dong/.test(
      norm
    )
  ) {
    matched.push(125);
  }

  return matched;
}

export function retrieveRelevantChunks(
  query: string,
  chunks: SourcePageChunk[],
  preferredTopicId?: number,
  topK = 5,
  gradeFilter?: GradeLevel | 'all'
): RagMatch[] {
  const cleanQuery = cleanVietnameseText(query);
  const normQuery = normalizeVietnamese(query);
  if (!normQuery) return [];

  const filteredChunks =
    gradeFilter && gradeFilter !== 'all'
      ? chunks.filter((c) => (c.grade ?? inferGradeFromTopicId(c.topicId)) === gradeFilter)
      : chunks;

  const terms = extractSearchTerms(query);
  const detectedTopics = detectRelevantTopicIds(query);

  const scored: RagMatch[] = filteredChunks.map((chunk) => {
    const cleanTitle = cleanVietnameseText(chunk.title);
    const cleanContent = cleanVietnameseText(chunk.content);
    const cleanKeywords = chunk.keywords.map((k) => cleanVietnameseText(k));
    const normTitle = normalizeVietnamese(chunk.title);
    const normContent = normalizeVietnamese(chunk.content);
    const normKeywords = chunk.keywords.map((k) => normalizeVietnamese(k));

    let score = 0;
    let hasStrongSignal = false;
    let bigramCount = 0;
    const matchedTerms: string[] = [];

    if (preferredTopicId && chunk.topicId === preferredTopicId) {
      score += 4;
      hasStrongSignal = true;
    }
    if (detectedTopics.includes(chunk.topicId)) {
      score += 5;
      hasStrongSignal = true;
    }

    if (cleanContent.includes(cleanQuery) || cleanTitle.includes(cleanQuery)) {
      score += 24;
      hasStrongSignal = true;
      matchedTerms.push(query.trim());
    } else if (normContent.includes(normQuery) || normTitle.includes(normQuery)) {
      score += 18;
      hasStrongSignal = true;
      matchedTerms.push(query.trim());
    }

    for (const kw of cleanKeywords) {
      if (kw && cleanQuery.includes(kw)) {
        score += 14;
        hasStrongSignal = true;
        matchedTerms.push(kw);
      }
    }
    for (const kw of normKeywords) {
      if (kw && normQuery.includes(kw) && !matchedTerms.includes(kw)) {
        score += 10;
        hasStrongSignal = true;
        matchedTerms.push(kw);
      }
    }

    // Vietnamese 2-word bigram matching catches compound meanings (e.g., "lượng tử" != "chất lượng")
    const queryWords = cleanQuery.split(' ').filter((w) => w.length >= 2);
    for (let i = 0; i < queryWords.length - 1; i++) {
      const bigram = `${queryWords[i]} ${queryWords[i + 1]}`;
      if (VIETNAMESE_STOPWORDS.has(queryWords[i]) && VIETNAMESE_STOPWORDS.has(queryWords[i + 1])) {
        continue;
      }
      if (cleanTitle.includes(bigram) || cleanKeywords.some((k) => k.includes(bigram))) {
        score += 8;
        bigramCount += 1;
        hasStrongSignal = true;
        matchedTerms.push(bigram);
      } else if (cleanContent.includes(bigram)) {
        score += 6;
        bigramCount += 1;
        matchedTerms.push(bigram);
      }
    }

    for (const term of terms) {
      const escapedExact = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const exactRegex = new RegExp(`(?:^|\\s)${escapedExact}(?:$|\\s)`);

      let termScore = 0;
      if (exactRegex.test(cleanTitle)) {
        termScore = Math.max(termScore, 5);
      }
      if (cleanKeywords.some((k) => exactRegex.test(k))) {
        termScore = Math.max(termScore, 4);
      }
      if (exactRegex.test(cleanContent)) {
        termScore = Math.max(termScore, 3);
      }

      if (termScore === 0) {
        const normTerm = normalizeVietnamese(term);
        if (normTerm.length >= 4) {
          const escapedNorm = normTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const normRegex = new RegExp(`(?:^|\\s)${escapedNorm}(?:$|\\s)`);
          if (normRegex.test(normTitle) || normRegex.test(normContent)) {
            termScore = 1.5;
          }
        }
      }

      if (termScore > 0) {
        score += termScore;
        matchedTerms.push(term);
      }
    }

    const minThreshold =
      terms.length >= 4 && !hasStrongSignal && bigramCount < 2 ? 15 : 10;

    return {
      chunk,
      score: score >= minThreshold ? score : 0,
      matchedTerms: Array.from(new Set(matchedTerms)),
    };
  });

  return scored
    .filter((item) => item.score >= 10)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}
