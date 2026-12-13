import type { GradeLevel } from '../types/edu';

export interface FigurePuzzle {
  id: string;
  name: string;
  topicId: number;
  grade?: GradeLevel;
  docPage: number;
  clues: [string, string, string];
  acceptedAnswers: string[];
  summary: string;
}

export interface MatchPair {
  id: string;
  left: string;
  right: string;
  topicId: number;
  grade?: GradeLevel;
  docPage: number;
}

export interface CrosswordClue {
  id: string;
  word: string; // uppercase without spaces for grid
  displayWord: string;
  clue: string;
  topicId: number;
  grade?: GradeLevel;
  docPage: number;
}

export interface TuongChallengeItem {
  id: string;
  category: 'Màu mặt nạ' | 'Thể loại' | 'Nhân vật – Nghệ nhân' | 'Nhạc cụ & Múa';
  prompt: string;
  options: string[];
  correct: string;
  explanation: string;
  docPage: number;
}

export const FIGURE_PUZZLES: FigurePuzzle[] = [
  {
    id: 'FIG-1',
    name: 'Nguyễn Tri Phương',
    topicId: 1,
    grade: 11,
    docPage: 2,
    clues: [
      'Ông giữ chức Tổng thống quân vụ do Vua Tự Đức chỉ đạo chỉ huy tại mặt trận Đà Nẵng năm 1858.',
      'Ông cùng dân binh thực hiện chiến thuật “vườn không nhà trống”, đào hào, đắp luỹ, dùng lưới và xích sắt ngăn tàu Tây.',
      'Nhờ sự chỉ huy của ông trong 18 tháng, liên quân Pháp – Tây Ban Nha thất bại âm mưu “đánh nhanh thắng nhanh”.',
    ],
    acceptedAnswers: ['nguyen tri phuong', 'nguyễn tri phương'],
    summary: 'Tổng thống quân vụ chỉ huy quân dân Đà Nẵng kháng chiến chống liên quân Pháp – Tây Ban Nha (1858–1860) (Trang 2–3 / PDF 6–7).',
  },
  {
    id: 'FIG-2',
    name: 'Nguyễn Duy Hiệu',
    topicId: 1,
    grade: 11,
    docPage: 3,
    clues: [
      'Ông đỗ phó bảng năm 1879, từng giảng dạy hoàng tử Ưng Đăng trước khi về quê tham gia chống Pháp.',
      'Ông lên làm Hội chủ Nghĩa hội Quảng Nam thay cho Trần Văn Dư từ năm 1885–1887.',
      'Trước khi ra pháp trường, ông thốt lên: “Chìm nổi trên đời ai đó tá / Chớ đem thành bại luận anh hùng”.',
    ],
    acceptedAnswers: ['nguyen duy hieu', 'nguyễn duy hiệu'],
    summary: 'Hội chủ Nghĩa hội Quảng Nam, tấm gương tiết liệt vì nghĩa lớn (Trang 3, 22 / PDF 7, 26).',
  },
  {
    id: 'FIG-3',
    name: 'Phan Châu Trinh',
    topicId: 3,
    grade: 11,
    docPage: 25,
    clues: [
      'Ông hiệu là Tây Hồ, Hy Mã, tự là Tử Cán, người làng Tây Lộc, khai sinh tư tưởng “Khai dân trí, chấn dân khí, hậu dân sinh”.',
      'Năm 1906, ông cùng Huỳnh Thúc Kháng, Trần Quý Cáp mở cuộc vận động Duy Tân và viết “Đầu Pháp chính phủ thư”.',
      'Năm 1908, khi bị đày ra Côn Đảo, ông sáng tác bài thơ chữ Nôm nổi tiếng “Đập đá ở Côn Lôn”.',
    ],
    acceptedAnswers: ['phan chau trinh', 'phan châu trinh', 'phan chu trinh'],
    summary: 'Nhà văn, nhà thơ, nhà cách mạng canh tân tiên phong đầu thế kỉ XX (Trang 4, 13, 25 / PDF 8, 17, 29).',
  },
  {
    id: 'FIG-4',
    name: 'Thái Phiên',
    topicId: 1,
    grade: 11,
    docPage: 5,
    clues: [
      'Ông giữ vai trò trọng yếu trong việc thành lập Việt Nam Quang phục hội Trung Kì.',
      'Đầu năm 1916, ông cùng Trần Cao Vân vận động vua Duy Tân tham gia cuộc khởi nghĩa chống Pháp.',
      'Tượng của ông hiện được đặt tại Trường THPT mang tên ông ở phường Thanh Khê, TP Đà Nẵng.',
    ],
    acceptedAnswers: ['thai phien', 'thái phiên'],
    summary: 'Thủ lĩnh cuộc vận động khởi nghĩa năm 1916 cùng Trần Cao Vân và vua Duy Tân (Trang 5–6 / PDF 9–10).',
  },
  {
    id: 'FIG-5',
    name: 'Huỳnh Thị Bảo Hoà',
    topicId: 3,
    grade: 11,
    docPage: 26,
    clues: [
      'Bà là nữ sĩ tiêu biểu của văn học viết đất Quảng giai đoạn 1920–1945.',
      'Tác phẩm “Bà Nà du ký” của bà đăng trên tạp chí Nam Phong số 163 tháng 6-1931.',
      'Bà là tác giả tiểu thuyết chữ Quốc ngữ đầu tiên in thành sách: “Tây phương mỹ nhơn” (1927).',
    ],
    acceptedAnswers: ['huynh thi bao hoa', 'huỳnh thị bảo hoà', 'huỳnh thị bảo hòa'],
    summary: 'Người phụ nữ Việt Nam đầu tiên viết tiểu thuyết bằng chữ Quốc ngữ và xuất bản thành sách (Trang 26 / PDF 30).',
  },
  {
    id: 'FIG-6',
    name: 'Nguyễn Hiển Dĩnh',
    topicId: 4,
    grade: 11,
    docPage: 33,
    clues: [
      'Ông sinh năm 1853 tại làng An Quán (Điện Bàn), từng làm quan đến chức Tuần vũ (cụ Tuần An Quán).',
      'Ông viết hơn 20 vở Tuồng bình dị, ít từ Hán Việt như Lý Mã Hiền, Phong Ba Đình, Trương Đồ Nhục.',
      'Ông được tôn vinh là “thầy của những bậc thầy trong nghệ thuật Tuồng” và được đặt tên cho Nhà hát Tuồng Đà Nẵng.',
    ],
    acceptedAnswers: ['nguyen hien dinh', 'nguyễn hiển dĩnh'],
    summary: 'Nghệ nhân, soạn giả Tuồng bậc thầy của đất Quảng (Trang 33 / PDF 37).',
  },
  {
    id: 'FIG-G10-1',
    name: 'Huỳnh Bá Quát',
    topicId: 104,
    grade: 10,
    docPage: 32,
    clues: [
      'Ông là nghệ nhân từ Thanh Hoá vào lập làng Quán Khái (Ngũ Hành Sơn, Đà Nẵng) vào thế kỉ XVII.',
      'Ông đã phát hiện giá trị đá cẩm thạch Ngũ Hành Sơn và truyền dạy kĩ thuật chạm khắc tinh xảo cho dân làng.',
      'Ông được tôn vinh là tổ nghề của làng điêu khắc đá mỹ nghệ Non Nước (DSVH phi vật thể quốc gia năm 2014).',
    ],
    acceptedAnswers: ['huynh ba quat', 'huỳnh bá quát'],
    summary: 'Tổ nghề điêu khắc đá mỹ nghệ Non Nước – Ngũ Hành Sơn (Lớp 10, Chủ đề 4, trang 32).',
  },
  {
    id: 'FIG-G12-1',
    name: 'Nguyễn Văn Thoại',
    topicId: 121,
    grade: 12,
    docPage: 2,
    clues: [
      'Ông sinh năm 1761 tại làng An Hải (nay thuộc quận Sơn Trà, TP Đà Nẵng), thường được gọi bằng tước hiệu Thoại Ngọc Hầu.',
      'Ông có công lớn trong công cuộc khẩn hoang và bảo vệ vùng biên giới Tây Nam Bộ đầu thế kỉ XIX.',
      'Ông là người trực tiếp chỉ huy đào hai tuyến kênh lịch sử là kênh Thoại Hà và kênh Vĩnh Tế.',
    ],
    acceptedAnswers: ['nguyen van thoai', 'nguyễn văn thoại', 'thoai ngoc hau', 'thoại ngọc hầu'],
    summary: 'Danh thần Thoại Ngọc Hầu (1761–1829) quê An Hải, Sơn Trà (Lớp 12, Chủ đề 1, trang 2).',
  },
  {
    id: 'FIG-G12-2',
    name: 'Phan Huỳnh Điểu',
    topicId: 123,
    grade: 12,
    docPage: 26,
    clues: [
      'Ông sinh năm 1924 tại Đà Nẵng, được mệnh danh là “Cánh chim vàng” của nền tân nhạc Việt Nam.',
      'Cuối năm 1945 tại Đà Nẵng, ông sáng tác bài hát “Đoàn Vệ quốc quân” và sau này nổi tiếng với “Bóng cây Kơ-nia”, “Thuyền và biển”.',
      'Năm 2000, ông vinh dự được trao tặng Giải thưởng Hồ Chí Minh về Văn học Nghệ thuật.',
    ],
    acceptedAnswers: ['phan huynh dieu', 'phan huỳnh điểu'],
    summary: 'Nhạc sĩ lớn của nền âm nhạc Việt Nam, người con ưu tú của Đà Nẵng (Lớp 12, Chủ đề 3, trang 26).',
  },
];

export const EVENT_FIGURE_PAIRS: MatchPair[] = [
  {
    id: 'MP-1',
    left: 'Chiến đấu bảo vệ Đà Nẵng (1858–1860)',
    right: 'Nguyễn Tri Phương',
    topicId: 1,
    grade: 11,
    docPage: 2,
  },
  {
    id: 'MP-2',
    left: 'Bí thư đầu tiên Đảng bộ Quảng Nam (28-3-1930)',
    right: 'Phan Văn Định',
    topicId: 1,
    grade: 11,
    docPage: 6,
  },
  {
    id: 'MP-3',
    left: 'Thành lập Hội khuyến học đầu tiên cả nước (1936)',
    right: 'Huỳnh Thúc Kháng',
    topicId: 2,
    grade: 11,
    docPage: 23,
  },
  {
    id: 'MP-4',
    left: 'Tác giả tập truyện ngắn “Gió đầu mùa” (1937)',
    right: 'Thạch Lam',
    topicId: 3,
    grade: 11,
    docPage: 27,
  },
  {
    id: 'MP-5',
    left: 'Cây bút hàng đầu Tuồng cách mạng, Giải thưởng HCM 1996',
    right: 'Tống Phước Phổ',
    topicId: 4,
    grade: 11,
    docPage: 33,
  },
  {
    id: 'MP-6',
    left: 'Gia đình 11 liệt sĩ ở Điện Thắng, Điện Bàn',
    right: 'Mẹ Việt Nam anh hùng Nguyễn Thị Thứ',
    topicId: 1,
    grade: 11,
    docPage: 13,
  },
  {
    id: 'MP-G10-1',
    left: 'Khởi dựng nghề đá mỹ nghệ Non Nước thế kỉ XVII',
    right: 'Tổ nghề Huỳnh Bá Quát',
    topicId: 104,
    grade: 10,
    docPage: 32,
  },
  {
    id: 'MP-G12-1',
    left: 'Chỉ huy đào kênh Thoại Hà – kênh Vĩnh Tế (Nam Bộ)',
    right: 'Thoại Ngọc Hầu (Nguyễn Văn Thoại)',
    topicId: 121,
    grade: 12,
    docPage: 2,
  },
  {
    id: 'MP-G12-2',
    left: 'Tác giả “Đoàn Vệ quốc quân”, Giải thưởng HCM 2000',
    right: 'Nhạc sĩ Phan Huỳnh Điểu',
    topicId: 123,
    grade: 12,
    docPage: 26,
  },
  {
    id: 'MP-G12-3',
    left: 'Tác giả tiểu thuyết – kí “Đà Nẵng vùng lên”, “Bức thư làng Mực”',
    right: 'Nhà văn Nguyễn Chí Trung',
    topicId: 122,
    grade: 12,
    docPage: 16,
  },
];

export const CROSSWORD_CLUES: CrosswordClue[] = [
  {
    id: 'CW-1',
    word: 'DIENHAI',
    displayWord: 'ĐIỆN HẢI',
    clue: 'Tên ngôi thành cổ phòng thủ cửa biển Đà Nẵng gắn với cuộc kháng chiến 1858–1860 (7 chữ cái).',
    topicId: 1,
    grade: 11,
    docPage: 1,
  },
  {
    id: 'CW-2',
    word: 'DUYTAN',
    displayWord: 'DUY TÂN',
    clue: 'Phong trào cải cách giáo dục – văn hoá – kinh tế do Phan Châu Trinh, Huỳnh Thúc Kháng, Trần Quý Cáp phát động năm 1906 (6 chữ cái).',
    topicId: 1,
    grade: 11,
    docPage: 4,
  },
  {
    id: 'CW-3',
    word: 'NGUPHUNG',
    displayWord: 'NGŨ PHỤNG',
    clue: 'Hai chữ đầu trong danh hiệu khoa cử năm Mậu Tuất 1898 khi 5 người đất Quảng cùng đỗ đại khoa (8 chữ cái).',
    topicId: 2,
    grade: 11,
    docPage: 21,
  },
  {
    id: 'CW-4',
    word: 'CONLON',
    displayWord: 'CÔN LÔN',
    clue: 'Địa danh trong nhan đề bài thơ nổi tiếng năm 1908 của Phan Châu Trinh: “Đập đá ở ...” (6 chữ cái).',
    topicId: 3,
    grade: 11,
    docPage: 28,
  },
  {
    id: 'CW-5',
    word: 'TUONGVAN',
    displayWord: 'TUỒNG VĂN',
    clue: 'Dòng Tuồng mà nghệ thuật Tuồng xứ Quảng đặc biệt ưa chuộng với động tác nhẹ nhàng, uyển chuyển (8 chữ cái).',
    topicId: 4,
    grade: 11,
    docPage: 30,
  },
  {
    id: 'CW-6',
    word: 'CHULAI',
    displayWord: 'CHU LAI',
    clue: 'Tên sân bay định hướng nâng cấp đạt chuẩn quốc tế cấp 4F và khu kinh tế động lực gắn với cảng biển (6 chữ cái).',
    topicId: 6,
    grade: 11,
    docPage: 57,
  },
  {
    id: 'CW-G10-1',
    word: 'NAMO',
    displayWord: 'NAM Ô',
    clue: 'Làng nghề nước mắm truyền thống hơn 400 năm tuổi ở Liên Chiểu, Đà Nẵng (4 chữ cái).',
    topicId: 104,
    grade: 10,
    docPage: 34,
  },
  {
    id: 'CW-G10-2',
    word: 'SONTRA',
    displayWord: 'SƠN TRÀ',
    clue: 'Bán đảo được mệnh danh là “lá phổi xanh” của Đà Nẵng, nơi sinh sống của Voọc chà vá chân nâu (6 chữ cái).',
    topicId: 105,
    grade: 10,
    docPage: 42,
  },
  {
    id: 'CW-G12-1',
    word: 'VINHTE',
    displayWord: 'VĨNH TẾ',
    clue: 'Tên con kênh đào nổi tiếng vùng biên giới Tây Nam do Thoại Ngọc Hầu chỉ huy thực hiện (6 chữ cái).',
    topicId: 121,
    grade: 12,
    docPage: 2,
  },
  {
    id: 'CW-G12-2',
    word: 'NONNUOC',
    displayWord: 'NON NƯỚC',
    clue: 'Tên tạp chí văn nghệ của Hội Nhà văn TP Đà Nẵng và cũng là tên làng đá mỹ nghệ Ngũ Hành Sơn (7 chữ cái).',
    topicId: 122,
    grade: 12,
    docPage: 21,
  },
];

export const TUONG_CHALLENGES: TuongChallengeItem[] = [
  {
    id: 'TC-1',
    category: 'Màu mặt nạ',
    prompt: 'Nghệ thuật hoá trang Tuồng sử dụng 3 màu chủ đạo nào để “tạo khối” phân biệt nhân vật trung – gian, thiện – ác?',
    options: ['Trắng – Đen – Đỏ', 'Vàng – Lục – Tím', 'Xanh lam – Trắng – Xám', 'Đen – Nâu – Vàng'],
    correct: 'Trắng – Đen – Đỏ',
    explanation: 'Ba màu chủ đạo là trắng, đen, đỏ với thủ pháp “tạo khối” đặc trưng (Trang 30 / PDF 34).',
    docPage: 30,
  },
  {
    id: 'TC-2',
    category: 'Thể loại',
    prompt: 'Theo tài liệu, kịch bản Tuồng được chia thành 4 loại nào?',
    options: [
      'Tuồng cổ, Tuồng hàn lâm (cung đình), Tuồng dân gian, Tuồng hài',
      'Tuồng lịch sử, Tuồng hiện đại, Tuồng chèo, Tuồng cải lương',
      'Tuồng võ, Tuồng kiếm hiệp, Tuồng ca trù, Tuồng rối',
      'Tuồng cung đình, Tuồng dân ca, Tuồng bài chòi, Tuồng hò',
    ],
    correct: 'Tuồng cổ, Tuồng hàn lâm (cung đình), Tuồng dân gian, Tuồng hài',
    explanation: 'Kịch bản Tuồng chia 4 loại và thường có 3 hồi hoặc 4 hồi (Trang 30 / PDF 34).',
    docPage: 30,
  },
  {
    id: 'TC-3',
    category: 'Nhạc cụ & Múa',
    prompt: 'Các nhà nghiên cứu xác định múa Tuồng có bao nhiêu động tác cơ bản từ đơn giản đến phức tạp?',
    options: ['10 động tác cơ bản', '5 động tác cơ bản', '24 động tác cơ bản', '36 động tác cơ bản'],
    correct: '10 động tác cơ bản',
    explanation: 'Từ 10 động tác múa cơ bản, người nghệ sĩ sáng tạo ra hàng trăm động tác múa khác nhau (Trang 30 / PDF 34).',
    docPage: 30,
  },
  {
    id: 'TC-4',
    category: 'Nhân vật – Nghệ nhân',
    prompt: 'GS Hoàng Châu Ký – “cánh chim đầu đàn của nghệ thuật Tuồng Việt Nam hiện đại” – sinh ra tại làng nghề truyền thống nào?',
    options: [
      'Làng Kim Bồng, Hội An (nay thuộc phường Hội An, TP Đà Nẵng)',
      'Làng An Quán, Điện Bàn',
      'Làng Quán Khái, Hoà Hải',
      'Làng Phong Lệ, Hoà Xuân',
    ],
    correct: 'Làng Kim Bồng, Hội An (nay thuộc phường Hội An, TP Đà Nẵng)',
    explanation: 'GS Hoàng Châu Ký (1921–2008) sinh tại làng Kim Bồng, Cẩm Kim, Hội An (Trang 34 / PDF 38).',
    docPage: 34,
  },
];
