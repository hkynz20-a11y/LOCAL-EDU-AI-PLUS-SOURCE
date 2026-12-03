import type { DigitalMaterial, Landmark } from '../types/edu';
import { PDF_DOCUMENT_URL } from './curriculum';

export const DANANG_LANDMARKS: Landmark[] = [
  {
    id: 'LM-01',
    name: 'Thành Điện Hải',
    category: 'di_tich',
    location: 'Số 24 Trần Phú, phường Thạch Thang, quận Hải Châu, TP Đà Nẵng',
    lat: 16.0772,
    lng: 108.2216,
    imageUrl: '/src/assets/images/topic_dien_hai_citadel_1796223913620.jpg',
    imageCaption: 'Tường thành gạch cổ và dãy đại bác phòng thủ tại Di tích Quốc gia đặc biệt Thành Điện Hải.',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=16.0772,108.2216',
    intro:
      'Di tích Quốc gia đặc biệt – pháo đài phòng thủ ven biển trọng yếu của triều Nguyễn bảo vệ cửa biển Đà Nẵng.',
    historicalValue:
      'Nơi diễn ra cuộc chiến đấu kiên cường suốt 18 tháng (từ 1-9-1858 đến 2-1860) dưới sự chỉ huy của Tổng thống quân vụ Nguyễn Tri Phương chống liên quân Pháp – Tây Ban Nha, làm thất bại âm mưu “đánh nhanh thắng nhanh”.',
    culturalValue:
      'Biểu tượng bất khuất mở đầu trang sử chống ngoại xâm thời cận đại của nhân dân Đà Nẵng và cả nước.',
    curriculumConnection: 'Chủ đề 1 (Hình 1.1, Trang 1–3 / PDF 5–7)',
    relatedTopicIds: [1],
    referenceSource: 'Tài liệu GDĐP TP Đà Nẵng lớp 11, Trang 1–3',
  },
  {
    id: 'LM-02',
    name: 'Cầu Rồng',
    category: 'hien_dai',
    location: 'Đường Nguyễn Văn Linh – Võ Văn Kiệt, bắc qua sông Hàn, TP Đà Nẵng',
    lat: 16.0611,
    lng: 108.2275,
    imageUrl: '/src/assets/images/hero_danang_skyline_1796223912813.jpg',
    imageCaption: 'Cầu Rồng vươn mình qua dòng sông Hàn nối trung tâm Hải Châu với bờ Đông Sơn Trà – Mỹ Khê.',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=16.0611,108.2275',
    intro:
      'Công trình cầu thép hình dáng rồng thời Lý vươn ra biển Đông, biểu tượng kiến trúc và khát vọng hội nhập của Đà Nẵng hiện đại.',
    historicalValue:
      'Khánh thành năm 2013 nhân dịp kỉ niệm giải phóng thành phố Đà Nẵng (29-3-1975), kết nối trực tiếp trục giao thông từ sân bay quốc tế ra biển Đông.',
    culturalValue:
      'Điểm nhấn du lịch và sinh hoạt văn hoá đô thị văn minh trong định hướng phát triển dịch vụ, du lịch của thành phố.',
    curriculumConnection: 'Chủ đề 5 (Đô thị văn minh) & Chủ đề 6 (Hạ tầng, du lịch, Trang 54–57)',
    relatedTopicIds: [5, 6],
    referenceSource: 'Định hướng hạ tầng – du lịch đô thị Đà Nẵng, Trang 48, 54–57',
  },
  {
    id: 'LM-03',
    name: 'Sông Hàn',
    category: 'danh_thang',
    location: 'Trục sông Bạch Đằng – Trần Hưng Đạo (Cầu quay Sông Hàn), TP Đà Nẵng',
    lat: 16.0721,
    lng: 108.2269,
    imageUrl: '/src/assets/images/landmark_han_river_bridge_1796226002895.jpg',
    imageCaption: 'Cầu quay Sông Hàn – cây cầu dây văng quay đầu tiên do kĩ sư Việt Nam thiết kế bắc qua sông Hàn.',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=16.0721,108.2269',
    intro:
      'Dòng sông trục cảnh quan, giao thương và lịch sử chảy qua lòng đô thị Đà Nẵng, gắn với công trình cầu quay Sông Hàn.',
    historicalValue:
      'Gắn với lịch sử mở cửa biển Đà Nẵng, các trận chiến bảo vệ thành phố năm 1858–1860, cuộc chiến đấu đô thị 12-1946 và ngày giải phóng 29-3-1975.',
    culturalValue:
      'Trung tâm lễ hội pháo hoa quốc tế, không gian văn hoá đô thị và phát triển kinh tế đêm – du lịch đường thuỷ.',
    curriculumConnection: 'Chủ đề 1 (Trang 2, 8, 11) & Chủ đề 6 (Kinh tế dịch vụ, Trang 55)',
    relatedTopicIds: [1, 6],
    referenceSource: 'Tài liệu GDĐP TP Đà Nẵng lớp 11, Trang 2, 8, 11',
  },
  {
    id: 'LM-04',
    name: 'Biển Mỹ Khê',
    category: 'danh_thang',
    location: 'Đường Võ Nguyên Giáp, phường Phước Mỹ – Mỹ An, ven biển phía Đông TP Đà Nẵng',
    lat: 16.0596,
    lng: 108.2481,
    imageUrl: '/src/assets/images/landmark_my_khe_beach_1796226003158.jpg',
    imageCaption: 'Bãi biển Mỹ Khê cát trắng mịn, nước biển xanh ngọc hướng nhìn về bán đảo Sơn Trà.',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=16.0596,108.2481',
    intro:
      'Bãi biển cát trắng mịn nổi tiếng nằm trên dải đô thị ven biển giàu tiềm năng du lịch biển của thành phố Đà Nẵng.',
    historicalValue:
      'Vùng cửa ngõ ven biển phía Đông chứng kiến sự chuyển mình từ làng chài truyền thống thành khu đô thị biển hiện đại.',
    culturalValue:
      'Gắn với lễ hội Cầu ngư của ngư dân, nghệ thuật diễn xướng Tuồng đầu năm và thế mạnh du lịch biển chất lượng cao.',
    curriculumConnection: 'Chủ đề 4 (Lễ hội Cầu ngư, Trang 35) & Chủ đề 6 (Du lịch biển, Trang 57)',
    relatedTopicIds: [4, 6],
    referenceSource: 'Tài liệu GDĐP TP Đà Nẵng lớp 11, Trang 35, 57',
  },
  {
    id: 'LM-05',
    name: 'Ngũ Hành Sơn',
    category: 'danh_thang',
    location: 'Đường Huyền Trân Công Chúa, phường Hoà Hải, quận Ngũ Hành Sơn, TP Đà Nẵng',
    lat: 16.0031,
    lng: 108.2636,
    imageUrl: '/src/assets/images/landmark_marble_mountains_1796223916108.jpg',
    imageCaption: 'Quần thể danh thắng Ngũ Hành Sơn với 5 ngọn núi đá vôi, chùa cổ và làng đá mỹ nghệ Non Nước.',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=16.0031,108.2636',
    intro:
      'Quần thể 5 ngọn núi đá vôi (Kim, Mộc, Thuỷ, Hoả, Thổ) kết hợp hang động, chùa cổ và làng đá mỹ nghệ Non Nước.',
    historicalValue:
      'Di tích Quốc gia đặc biệt, căn cứ cách mạng K20 trong kháng chiến và dấu tích văn hoá Chăm – Việt lâu đời.',
    culturalValue:
      'Lễ hội Quán Thế Âm và nghề điêu khắc đá truyền thống tạo bản sắc văn hoá – du lịch đặc sắc.',
    curriculumConnection: 'Chủ đề 1 (Truyền thống cách mạng) & Chủ đề 6 (Du lịch – Di sản, Trang 57)',
    relatedTopicIds: [1, 6],
    referenceSource: 'Tư liệu di tích và định hướng du lịch TP Đà Nẵng, Trang 57',
  },
  {
    id: 'LM-06',
    name: 'Cầu Vàng (Bà Nà)',
    category: 'hien_dai',
    location: 'Quần thể núi Bà Nà, xã Hoà Ninh, huyện Hoà Vang, TP Đà Nẵng',
    lat: 15.9951,
    lng: 107.9964,
    imageUrl: '/src/assets/images/landmark_golden_bridge_1796223914890.jpg',
    imageCaption: 'Cầu Vàng trên đỉnh núi Bà Nà ở độ cao hơn 1.400m phía Tây thành phố Đà Nẵng.',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=15.9951,107.9964',
    intro:
      'Cây cầu đi bộ kiến trúc độc đáo nằm trên đỉnh núi Bà Nà, vùng núi phía Tây Đà Nẵng.',
    historicalValue:
      'Tiếp nối hành trình khám phá Bà Nà từng được nữ sĩ Huỳnh Thị Bảo Hoà ghi lại trong tác phẩm “Bà Nà du ký” (đăng Nam Phong số 163, tháng 6-1931).',
    culturalValue:
      'Điểm nhấn kiến trúc du lịch quốc tế góp phần phát triển kinh tế du lịch sinh thái vùng Tây – Đông thành phố.',
    curriculumConnection: 'Chủ đề 3 (Bà Nà du ký – Huỳnh Thị Bảo Hoà, Trang 26) & Chủ đề 6',
    relatedTopicIds: [3, 6],
    referenceSource: 'Tài liệu GDĐP TP Đà Nẵng lớp 11, Trang 26 (Bà Nà du ký)',
  },
  {
    id: 'LM-07',
    name: 'Bảo tàng Điêu khắc Chăm',
    category: 'van_hoa',
    location: 'Số 02 đường 2 Tháng 9, phường Bình Hiên, quận Hải Châu, TP Đà Nẵng',
    lat: 16.0606,
    lng: 108.2235,
    imageUrl: '/src/assets/images/landmark_cham_museum_1796226004070.jpg',
    imageCaption: 'Kiến trúc tường vàng mái vòm Champa kết hợp khuôn viên hoa sứ tại Bảo tàng Điêu khắc Chăm.',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=16.0606,108.2235',
    intro:
      'Bảo tàng trưng bày bộ sưu tập điêu khắc Champa lớn nhất Việt Nam, thành lập đầu thế kỉ XX (tên cũ Cổ viện Chàm).',
    historicalValue:
      'Trong tài liệu lịch sử, khu vực Cổ viện Chàm là một trong những điểm nổ ra trận chiến đấu quyết liệt của quân dân Đà Nẵng cuối tháng 12-1946 (Trang 8 / PDF 12).',
    culturalValue:
      'Lưu giữ tinh hoa nghệ thuật điêu khắc Champa từ Trà Kiệu, Mỹ Sơn, Đồng Dương, kết nối lịch sử vùng đất từ hai châu Ô, Lý (1306).',
    curriculumConnection: 'Chủ đề 1 (Cổ viện Chàm, Trang 2, 8 / PDF 6, 12)',
    relatedTopicIds: [1],
    referenceSource: 'Tài liệu GDĐP TP Đà Nẵng lớp 11, Trang 2, 8',
  },
  {
    id: 'LM-08',
    name: 'Phố cổ Hội An',
    category: 'van_hoa',
    location: 'Phường Minh An – Hội An (Di sản văn hoá thế giới UNESCO)',
    lat: 15.8801,
    lng: 108.338,
    imageUrl: '/src/assets/images/topic_hoi_an_heritage_1796223914972.jpg',
    imageCaption: 'Không gian đô thị cổ Hội An bên dòng sông Hoài – thương cảng lịch sử xứ Quảng.',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=15.8801,108.338',
    intro:
      'Đô thị thương cảng cổ bên sông Thu Bồn, Di sản văn hoá thế giới được UNESCO công nhận và là đô thị sinh thái – văn hoá – du lịch.',
    historicalValue:
      'Là nơi nổ ra đoàn biểu tình chống thuế 11-3-1908 tại toà Công sứ Pháp; nơi có nhà lao Hội An giam cầm Huỳnh Thúc Kháng, Châu Thượng Văn (1908); và là nơi quần chúng giành chính quyền sớm ngày 18-8-1945.',
    culturalValue:
      'Quê hương của nhà văn Thạch Lam, GS Hoàng Châu Ký, có Khổng miếu Hội An, Văn chỉ Minh Hương và ẩm thực cao lầu, bánh đập.',
    curriculumConnection:
      'Chủ đề 1 (Trang 5, 8), Chủ đề 2 (Trang 18), Chủ đề 3 (Trang 27), Chủ đề 4 (Trang 34), Chủ đề 6 (Trang 55, 57)',
    relatedTopicIds: [1, 2, 3, 4, 6],
    referenceSource: 'Tài liệu GDĐP TP Đà Nẵng lớp 11, Trang 5, 8, 18, 27, 34, 55, 57',
    isHeritageDiscoveryNote:
      'Lưu ý học liệu: Hội An là địa danh khám phá di sản – văn hoá liên môn trong 6 chủ đề, không phải chủ đề chính thức thứ bảy của chương trình lớp 11.',
  },
  {
    id: 'LM-09',
    name: 'Thánh địa Mỹ Sơn',
    category: 'van_hoa',
    location: 'Thung lũng Mỹ Sơn, xã Duy Phú, huyện Duy Xuyên (cách Đà Nẵng ~45 km)',
    lat: 15.7642,
    lng: 108.1239,
    imageUrl: '/src/assets/images/landmark_my_son_sanctuary_1796226004495.jpg',
    imageCaption: 'Quần thể đền tháp gạch nung đỏ Champa cổ kính trong thung lũng núi Thánh địa Mỹ Sơn.',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=15.7642,108.1239',
    intro:
      'Khu đền tháp Champa cổ kính nằm trong thung lũng núi, Di sản văn hoá thế giới được UNESCO công nhận.',
    historicalValue:
      'Minh chứng rực rỡ cho nền văn minh Champa trước năm 1306 (thời điểm vua Chế Mân dâng hai châu Ô, Lý), được nhắc đến trong định hướng liên kết chuỗi di sản văn hoá thế giới của thành phố (Trang 57 / PDF 61).',
    culturalValue:
      'Di sản kiến trúc – điêu khắc đền tháp độc đáo, kết nối chuỗi di sản Huế – Đà Nẵng – Hội An – Mỹ Sơn.',
    curriculumConnection: 'Chủ đề 1 (Trang 2) & Chủ đề 6 (Di sản văn hoá UNESCO, Trang 57)',
    relatedTopicIds: [1, 6],
    referenceSource: 'Tài liệu GDĐP TP Đà Nẵng lớp 11, Trang 2, 57',
    isHeritageDiscoveryNote:
      'Lưu ý học liệu: Thánh địa Mỹ Sơn là nội dung khám phá di sản văn hoá, không phải chủ đề chính thức thứ bảy của chương trình lớp 11.',
  },
];

export const DIGITAL_MATERIALS: DigitalMaterial[] = [
  {
    id: 'MAT-00',
    title: 'Tài liệu Giáo dục địa phương TP Đà Nẵng – Lớp 11 (Bản PDF chính thức)',
    type: 'pdf',
    topicId: 1,
    description:
      'Toàn văn 70 trang tài liệu lưu hành nội bộ gồm 6 chủ đề chính thức do Sở GD&ĐT TP Đà Nẵng – Trường THPT Bắc Trà My biên soạn.',
    source: 'Tài liệu GDĐP TP Đà Nẵng lớp 11',
    provider: 'Sở GD&ĐT TP Đà Nẵng – Trường THPT Bắc Trà My',
    period: 'Năm học 2025–2026',
    usageRights: 'Lưu hành nội bộ phục vụ giảng dạy và học tập',
    docPage: 1,
    pdfPage: 1,
    url: PDF_DOCUMENT_URL,
  },
  {
    id: 'MAT-01',
    title: 'Ảnh tư liệu Thành Điện Hải và Diễn biến trận tập kích Bồ Bồ (19-7-1954)',
    type: 'historical',
    topicId: 1,
    description:
      'Tư liệu ảnh Thành Điện Hải (Hình 1.1), liên quân Pháp – Tây Ban Nha 1858 (Hình 1.2), sơ đồ trận Bồ Bồ (Trang 9) và xe tăng tiến vào Đà Nẵng 29-3-1975 (Hình 1.7–1.8).',
    source: 'Tài liệu GDĐP TP Đà Nẵng lớp 11 – Chủ đề 1',
    provider: 'Trường THPT Bắc Trà My / Tư liệu lịch sử',
    period: '1858–1975',
    usageRights: 'Học liệu giáo dục chính thức',
    docPage: 1,
    pdfPage: 5,
    previewImage: '/src/assets/images/topic_dien_hai_citadel_1796223913620.jpg',
    imageCaption: 'Di tích Thành Điện Hải – cứ điểm mở đầu kháng chiến chống Pháp 1858–1860.',
  },
  {
    id: 'MAT-02',
    title: 'Hệ thống Văn chỉ La Châu, Khổng miếu Tam Kỳ và Bảng vàng Khoa cử',
    type: 'image',
    topicId: 2,
    description:
      'Tư liệu hình ảnh Văn chỉ La Châu do tiến sĩ Đỗ Thúc Tịnh chủ trương xây dựng, Khổng miếu Tam Kỳ, chân dung Phạm Phú Thứ, Huỳnh Thúc Kháng và tư liệu “Chi Bằng Học” của Phan Châu Trinh.',
    source: 'Tài liệu GDĐP TP Đà Nẵng lớp 11 – Chủ đề 2',
    provider: 'Quốc sử quán triều Nguyễn / Địa chí QN–ĐN',
    period: 'Thế kỉ XV – 1945',
    usageRights: 'Học liệu giáo dục chính thức',
    docPage: 18,
    pdfPage: 22,
    previewImage: '/src/assets/images/archive_van_chi_la_chau_1796226005008.jpg',
    imageCaption: 'Không gian Văn chỉ cổ mái ngói âm dương và văn bia tôn vinh truyền thống hiếu học đất Quảng.',
  },
  {
    id: 'MAT-03',
    title: 'Toàn văn bài thơ “Đập đá ở Côn Lôn” & Tư liệu văn học 1900–1945',
    type: 'literary',
    topicId: 3,
    description:
      'Văn bản bài thơ Đập đá ở Côn Lôn (dẫn theo Phan Tây Hồ di thảo, NXB Thuỵ Ký 1926), bìa sách Gió đầu mùa (Thạch Lam) và sách nghiên cứu Huỳnh Thị Bảo Hoà.',
    source: 'Tài liệu GDĐP TP Đà Nẵng lớp 11 – Chủ đề 3',
    provider: 'Phan Tây Hồ di thảo / NXB Đời Nay / NXB Đà Nẵng',
    period: '1900–1945',
    usageRights: 'Học liệu giáo dục chính thức',
    docPage: 28,
    pdfPage: 32,
    previewImage: '/src/assets/images/archive_literature_manuscript_1796226005732.jpg',
    imageCaption: 'Ấn bản sách Quốc ngữ và bản thảo thơ văn giai đoạn đầu thế kỉ XX – 1945.',
  },
  {
    id: 'MAT-04',
    title: 'Bộ tư liệu Mặt nạ, Phục trang & Nghệ nhân Tuồng Nguyễn Hiển Dĩnh',
    type: 'art',
    topicId: 4,
    description:
      'Tư liệu phục trang, mặt nạ Tuồng (Hình 4.1–4.2), Nhà hát Tuồng Nguyễn Hiển Dĩnh tại 155 Phan Châu Trinh, chân dung Nguyễn Hiển Dĩnh, Tống Phước Phổ, GS Hoàng Châu Ký.',
    source: 'Tài liệu GDĐP TP Đà Nẵng lớp 11 – Chủ đề 4',
    provider: 'Nhà hát Tuồng Nguyễn Hiển Dĩnh / Bộ VHTTDL (QĐ 1877)',
    period: '1853–2022',
    usageRights: 'Học liệu giáo dục chính thức',
    docPage: 30,
    pdfPage: 34,
    previewImage: '/src/assets/images/topic_tuong_opera_1796223914094.jpg',
    imageCaption: 'Nghệ thuật hoá trang, mặt nạ và phục trang biểu diễn Tuồng truyền thống đất Quảng.',
  },
  {
    id: 'MAT-05',
    title: 'Tổng hợp Nghị quyết Chính sách An sinh xã hội & Chương trình “5 Không, 3 Có, 4 An”',
    type: 'policy',
    topicId: 5,
    description:
      'Trích lục Nghị quyết 03-NQ/TU (BHXH, BHYT), Nghị quyết 41/2021/NQ-HĐND, Nghị quyết 43/2021/NQ-HĐND, Nghị quyết 02 (29/7/2025) và tư liệu chương trình 5 Không, 3 Có, 4 An, Đền ơn đáp nghĩa.',
    source: 'Tài liệu GDĐP TP Đà Nẵng lớp 11 – Chủ đề 5',
    provider: 'Thành uỷ & HĐND TP Đà Nẵng',
    period: '2000–2025',
    usageRights: 'Học liệu giáo dục chính thức',
    docPage: 44,
    pdfPage: 48,
  },
  {
    id: 'MAT-06',
    title: 'Sơ đồ Quy hoạch TP Đà Nẵng 2021–2030 & Dữ liệu sáp nhập 01/7/2025',
    type: 'diagram',
    topicId: 6,
    description:
      'Tư liệu Quyết định 72/QĐ-TTg (2 vùng, 2 cụm động lực, 3 hành lang phát triển), Nghị quyết 202/2025/QH15 (94 ĐVHC cấp xã), chỉ tiêu Y tế – Giáo dục – Khởi nghiệp TechFest.',
    source: 'Tài liệu GDĐP TP Đà Nẵng lớp 11 – Chủ đề 6',
    provider: 'Thủ tướng Chính phủ / UBND & Sở GD&ĐT TP Đà Nẵng',
    period: '2021–2050',
    usageRights: 'Học liệu giáo dục chính thức',
    docPage: 55,
    pdfPage: 59,
    previewImage: '/src/assets/images/hero_danang_skyline_1796223912813.jpg',
    imageCaption: 'Không gian đô thị – hạ tầng chiến lược sông Hàn và cầu Rồng tại trung tâm Đà Nẵng.',
  },
  {
    id: 'MAT-07',
    title: 'Bản đồ Không gian Di sản & Địa danh Lịch sử Đà Nẵng',
    type: 'map',
    topicId: 1,
    description:
      'Bản đồ tương tác 9 địa danh tiêu biểu kết nối từ Thành Điện Hải, Sông Hàn, Cầu Rồng, Ngũ Hành Sơn đến Phố cổ Hội An và Thánh địa Mỹ Sơn.',
    source: 'LOCAL EDU AI+ Digital Discovery',
    provider: 'Tổng hợp từ Tài liệu GDĐP lớp 11',
    period: 'Lịch sử – Hiện đại',
    usageRights: 'Học liệu số hoá nội bộ',
    docPage: 1,
    pdfPage: 5,
  },
];
