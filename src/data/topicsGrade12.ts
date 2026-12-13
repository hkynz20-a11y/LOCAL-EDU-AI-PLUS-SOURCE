import type { Topic } from '../types/edu';

export const TOPICS_GRADE_12: Topic[] = [
  {
    id: 121,
    grade: 12,
    code: 'CD12-1',
    title: 'Danh nhân lịch sử tiêu biểu của Đất Quảng',
    shortTitle: 'Danh nhân lịch sử Đất Quảng',
    description:
      'Tìm hiểu cuộc đời, sự nghiệp và những đóng góp to lớn cho đất nước của các danh nhân lịch sử tiêu biểu vùng đất Quảng Nam – Đà Nẵng qua các thời kì từ công cuộc khẩn hoang, giữ nước đến đấu tranh giải phóng dân tộc.',
    docPageRange: '1–12',
    pdfPageRange: '1–12',
    imageUrl: '/src/assets/images/archive_van_chi_la_chau_1796226005008.jpg',
    accentTheme: 'sky',
    objectives: [
      'Trình bày được tiểu sử và đóng góp nổi bật của các danh nhân tiêu biểu: Thoại Ngọc Hầu (Nguyễn Văn Thoại), Ông Ích Khiêm, Phan Châu Trinh, Thái Phiên, Lê Văn Hiến...',
      'Phân tích được phẩm chất chung tạo nên truyền thống danh nhân đất Quảng: yêu nước, mưu lược, khai phá, liêm khiết và dấn thân vì dân.',
      'Biết tri ân các bậc tiền nhân và liên hệ con đường học tập, rèn luyện của bản thân.',
    ],
    lessons: [
      {
        id: 'CD12-1-B1',
        topicId: 121,
        grade: 12,
        code: 'Bài 12.1.1',
        title: 'Danh nhân thời khẩn hoang và chống xâm lược thế kỉ XIX (Nguyễn Văn Thoại, Ông Ích Khiêm)',
        docPageRange: '1–6',
        pdfPageRange: '1–6',
        objectives: [
          'Trình bày công lao khai mở đất phương Nam và đào kênh Thoại Hà, kênh Vĩnh Tế của danh tướng Thoại Ngọc Hầu (Nguyễn Văn Thoại).',
          'Nêu được tài năng quân sự, khí tiết thanh liêm và những chiến công chống thực dân Pháp của danh tướng Ông Ích Khiêm.',
        ],
        summary:
          'Từ mảnh đất Quảng giàu nghĩa khí đã sản sinh nhiều bậc hào kiệt làm rạng danh non sông. Danh thần Thoại Ngọc Hầu (Nguyễn Văn Thoại, quê làng An Hải, Sơn Trà, Đà Nẵng) có công lớn trong công cuộc khẩn hoang Nam Bộ và chỉ huy đào kênh Thoại Hà, kênh Vĩnh Tế; còn danh tướng Ông Ích Khiêm (quê Phong Lệ, Hoà Vang) nổi danh văn võ song toàn, quả cảm trên mặt trận Đà Nẵng và Bắc Kì.',
        keywords: [
          'Thoại Ngọc Hầu',
          'Nguyễn Văn Thoại',
          'Kênh Vĩnh Tế',
          'Ông Ích Khiêm',
          'Làng An Hải – Phong Lệ',
        ],
        keyTakeaways: [
          'Nguyễn Văn Thoại (1761–1829, tước Thoại Ngọc Hầu) sinh tại làng An Hải (nay thuộc quận Sơn Trà, TP Đà Nẵng), là người chỉ huy đào kênh Thoại Hà và kênh Vĩnh Tế gắn với công cuộc mở mang, bảo vệ biên cương Tây Nam.',
          'Ông Ích Khiêm (1829–1884) quê làng Phong Lệ (nay thuộc Cẩm Lệ/Hoà Vang, Đà Nẵng), là vị tướng mưu lược, thanh liêm từng chiến đấu bảo vệ Đà Nẵng năm 1858–1860 và giữ nhiều trọng trách triều Nguyễn.',
          'Tên tuổi của các ông được đặt cho những tuyến đường, ngôi trường và di tích quan trọng tại Đà Nẵng hôm nay.',
        ],
        sections: [
          {
            id: 'CD12-1-B1-S1',
            heading: 'I. Danh thần Thoại Ngọc Hầu (Nguyễn Văn Thoại) – người con làng An Hải',
            docPage: 2,
            pdfPage: 2,
            figures: ['Nguyễn Văn Thoại (Thoại Ngọc Hầu, 1761–1829)'],
            events: [
              'Năm 1818: Chỉ huy đào kênh Thoại Hà (kênh Đông Xuyên).',
              'Năm 1819–1824: Trực tiếp chỉ huy đào kênh Vĩnh Tế dài gần 90 km tại vùng biên giới Tây Nam.',
            ],
            content: [
              'Nguyễn Văn Thoại sinh năm 1761 tại làng An Hải (bờ Đông sông Hàn, nay thuộc quận Sơn Trà, TP Đà Nẵng). Từ nhỏ theo gia đình vào Nam, ông lập nhiều công trạng trong xây dựng thuỷ lợi, lập làng và giữ vững chủ quyền biên cương Tây Nam Bộ.',
              'Tại quê hương An Hải hiện còn nhà thờ tiền hiền và đền thờ Thoại Ngọc Hầu được xếp hạng Di tích lịch sử cấp quốc gia, ghi dấu lòng tri ân của hậu thế.',
            ],
          },
          {
            id: 'CD12-1-B1-S2',
            heading: 'II. Danh tướng Ông Ích Khiêm – khí phách trung liệt xứ Quảng',
            docPage: 5,
            pdfPage: 5,
            figures: ['Ông Ích Khiêm (1829–1884)'],
            content: [
              'Ông Ích Khiêm đỗ Cử nhân năm 18 tuổi (“Ông Cử Khiêm”), nổi tiếng thông minh, cương trực và giỏi binh pháp. Khi liên quân Pháp – Tây Ban Nha tấn công Đà Nẵng (1858), ông tham gia phòng tuyến Liên Trì – Nại Hiên trực tiếp đánh giặc.',
              'Ông luôn đứng về phía phe chủ chiến chống thực dân xâm lược, để lại tấm gương tiết tháo trung quân ái quốc sáng ngời tại quê hương Phong Lệ.',
            ],
          },
        ],
        reinforcementQuestions: [
          'Công trình kênh Thoại Hà và kênh Vĩnh Tế do Thoại Ngọc Hầu chỉ huy mang lại ý nghĩa lịch sử gì?',
          'Nêu những phẩm chất đáng quý của danh tướng Ông Ích Khiêm đối với quê hương và đất nước.',
        ],
        flashcards: [
          {
            id: 'FC12-121-1',
            front: 'Danh nhân quê làng An Hải (Sơn Trà, Đà Nẵng) trực tiếp chỉ huy đào kênh Thoại Hà và kênh Vĩnh Tế ở Nam Bộ là ai?',
            back: 'Thoại Ngọc Hầu (Nguyễn Văn Thoại, 1761–1829).',
            docPage: 2,
          },
          {
            id: 'FC12-121-2',
            front: 'Vị tướng quê làng Phong Lệ từng tham gia chiến đấu bảo vệ mặt trận Đà Nẵng 1858 và đỗ Cử nhân năm 18 tuổi là ai?',
            back: 'Ông Ích Khiêm (1829–1884).',
            docPage: 5,
          },
        ],
        mindmap: {
          id: 'MM12-1-1',
          label: 'Danh nhân Đất Quảng thế kỉ XIX',
          children: [
            { id: 'MM12-1-1a', label: 'Thoại Ngọc Hầu: Khai hoang, đào kênh Thoại Hà – Vĩnh Tế' },
            { id: 'MM12-1-1b', label: 'Ông Ích Khiêm: Danh tướng cương trực, chống Pháp' },
          ],
        },
      },
      {
        id: 'CD12-1-B2',
        topicId: 121,
        grade: 12,
        code: 'Bài 12.1.2',
        title: 'Danh nhân cách mạng và văn hoá tiêu biểu thế kỉ XX',
        docPageRange: '7–12',
        pdfPageRange: '7–12',
        objectives: [
          'Khái quát được đóng góp của các nhà cách mạng kiệt xuất như Phan Châu Trinh, Huỳnh Thúc Kháng, Thái Phiên, Lê Văn Hiến.',
          'Rút ra bài học về lí tưởng sống, tinh thần cống hiến của thế hệ thanh niên lớp 12 trước ngưỡng cửa tương lai.',
        ],
        summary:
          'Bước sang thế kỉ XX, đất Quảng tiếp tục ghi dấu ấn với những tên tuổi lớn của lịch sử cận – hiện đại Việt Nam: nhà tư tưởng canh tân Phan Châu Trinh, chí sĩ Huỳnh Thúc Kháng, thủ lĩnh khởi nghĩa Thái Phiên và nhà cách mạng – Bộ trưởng Tài chính đầu tiên Lê Văn Hiến (người con ưu tú của Đà Nẵng).',
        keywords: [
          'Phan Châu Trinh',
          'Huỳnh Thúc Kháng',
          'Thái Phiên',
          'Lê Văn Hiến',
          'Khai dân trí',
        ],
        keyTakeaways: [
          'Phan Châu Trinh khởi xướng đường lối canh tân “Khai dân trí, chấn dân khí, hậu dân sinh” đầu thế kỉ XX.',
          'Huỳnh Thúc Kháng kiên trung làm chủ bút báo Tiếng Dân (1927–1943) và giữ trọng trách Quyền Chủ tịch nước năm 1946.',
          'Đồng chí Lê Văn Hiến (1904–1997, người Đà Nẵng) là người giữ chức Bộ trưởng Bộ Lao động rồi Bộ trưởng Bộ Tài chính đầu tiên của nước Việt Nam Dân chủ Cộng hoà, đồng tác giả cuốn “Ngục Kon Tum”.',
        ],
        sections: [
          {
            id: 'CD12-1-B2-S1',
            heading: 'I. Từ tư tưởng Duy Tân đến chiến sĩ cách mạng kiên trung',
            docPage: 8,
            pdfPage: 8,
            figures: ['Phan Châu Trinh', 'Huỳnh Thúc Kháng', 'Lê Văn Hiến'],
            content: [
              'Nếu Phan Châu Trinh và Huỳnh Thúc Kháng đại diện cho trí tuệ canh tân và báo chí yêu nước công khai đầu thế kỉ XX, thì thế hệ thanh niên đất Quảng sau năm 1930 như Lê Văn Hiến đã nhanh chóng tiếp thu lí tưởng cộng sản, lãnh đạo phong trào đấu tranh tại Đà Nẵng – Quảng Nam.',
              'Đồng chí Lê Văn Hiến từng phụ trách Hiệu sách Việt Quảng tại Đà Nẵng làm cơ sở bí mật, sau Cách mạng tháng Tám năm 1945 được tin tưởng giao giữ nhiều trọng trách của Chính phủ.',
            ],
          },
          {
            id: 'CD12-1-B2-S2',
            heading: 'II. Giá trị tinh thần danh nhân đất Quảng đối với học sinh lớp 12',
            docPage: 11,
            pdfPage: 11,
            content: [
              'Điểm chung lớn nhất của các danh nhân đất Quảng là ham học hỏi, dám nghĩ dám làm, đặt lợi ích dân tộc lên trên lợi ích cá nhân và luôn gắn bó với quê hương.',
              'Thế hệ trẻ Đà Nẵng hôm nay học tập tấm gương ấy bằng tinh thần làm chủ tri thức khoa học – công nghệ, rèn luyện nhân cách và khát vọng dựng xây thành phố.',
            ],
          },
        ],
        reinforcementQuestions: [
          'Nêu đóng góp tiêu biểu của đồng chí Lê Văn Hiến đối với phong trào cách mạng Đà Nẵng và Chính phủ nước Việt Nam Dân chủ Cộng hoà.',
          'Từ cuộc đời các danh nhân đất Quảng, em rút ra bài học gì cho việc xác định lí tưởng sống của bản thân?',
        ],
        flashcards: [
          {
            id: 'FC12-121-3',
            front: 'Người con Đà Nẵng nào từng phụ trách Hiệu sách Việt Quảng và là Bộ trưởng Tài chính của Chính phủ lâm thời nước VNDCCH?',
            back: 'Đồng chí Lê Văn Hiến (1904–1997).',
            docPage: 9,
          },
        ],
        mindmap: {
          id: 'MM12-1-2',
          label: 'Danh nhân thế kỉ XX Đất Quảng',
          children: [
            { id: 'MM12-1-2a', label: 'Phan Châu Trinh & Huỳnh Thúc Kháng (Duy Tân – Báo Tiếng Dân)' },
            { id: 'MM12-1-2b', label: 'Thái Phiên (Khởi nghĩa 1916)' },
            { id: 'MM12-1-2c', label: 'Lê Văn Hiến (Cách mạng tháng Tám & Chính phủ VNDCCH)' },
          ],
        },
      },
    ],
  },
  {
    id: 122,
    grade: 12,
    code: 'CD12-2',
    title: 'Sơ lược về văn học viết Đất Quảng từ Cách mạng tháng Tám năm 1945 đến nay',
    shortTitle: 'Văn học viết Đất Quảng từ 1945',
    description:
      'Khái quát chặng đường phát triển sôi nổi của văn học viết Quảng Nam – Đà Nẵng từ 1945 đến nay qua hai thời kì lớn: văn học kháng chiến 1945–1975 và văn học thời kì thống nhất, đổi mới, hội nhập cùng các tác giả – tác phẩm tiêu biểu.',
    docPageRange: '13–24',
    pdfPageRange: '13–24',
    imageUrl: '/src/assets/images/archive_literature_manuscript_1796226005732.jpg',
    accentTheme: 'indigo',
    objectives: [
      'Phân kì được văn học viết Đất Quảng từ sau năm 1945 đến nay (1945–1975 và từ 1975 đến nay).',
      'Kể tên và nêu được đặc điểm nội dung – nghệ thuật một số tác phẩm tiêu biểu gắn với Đà Nẵng (Nguyễn Chí Trung, Nguyên Ngọc, Thu Bồn, Tế Hanh, Bùi Minh Quốc...).',
      'Cảm nhận được vẻ đẹp bi tráng, nhân văn và hơi thở đương đại của văn học địa phương.',
    ],
    lessons: [
      {
        id: 'CD12-2-B1',
        topicId: 122,
        grade: 12,
        code: 'Bài 12.2.1',
        title: 'Văn học viết Đất Quảng giai đoạn kháng chiến (1945–1975)',
        docPageRange: '13–18',
        pdfPageRange: '13–18',
        objectives: [
          'Hiểu được bối cảnh chiến trường ác liệt miền Trung – Khu V hun đúc nên dòng văn học cách mạng hào hùng.',
          'Nhớ được tên tuổi các nhà văn, nhà thơ trưởng thành từ chiến trường Quảng – Đà như Nguyễn Chí Trung, Nguyên Ngọc, Thu Bồn, Tế Hanh, Khương Hữu Dụng.',
        ],
        summary:
          'Từ sau Cách mạng tháng Tám năm 1945 đến ngày giải phóng hoàn toàn miền Nam 1975, văn học viết Đất Quảng mang âm hưởng sử thi bi tráng, bám sát hiện thực chiến đấu ở Liên khu V và đặc khu Quảng Đà. Tiêu biểu có tập truyện – kí và tiểu thuyết của Nguyễn Chí Trung, thơ ca Thu Bồn, Tế Hanh, Khương Hữu Dụng và văn xuôi Nguyên Ngọc.',
        keywords: [
          'Văn học kháng chiến Khu V',
          'Nguyễn Chí Trung',
          'Thu Bồn',
          'Tế Hanh',
          'Nguyên Ngọc',
        ],
        keyTakeaways: [
          'Văn học 1945–1975 gắn bó máu thịt với cuộc kháng chiến chống Pháp và chống Mỹ trên chiến trường Quảng Nam – Đà Nẵng.',
          'Nhà văn Nguyễn Chí Trung (1930–2016) sáng tác nhiều tác phẩm xuất sắc về đất và người chiến trường Quảng – Đà như “Bức thư làng Mực”, “Đà Nẵng vùng lên”, “Tiếng khóc của nàng Út”.',
          'Thơ ca giai đoạn này có giọng điệu hào hùng, thiết tha tình quê hương (Tế Hanh, Khương Hữu Dụng, Thu Bồn, Bùi Minh Quốc...).',
        ],
        sections: [
          {
            id: 'CD12-2-B1-S1',
            heading: 'I. Diện mạo chung của văn học kháng chiến 1945–1975',
            docPage: 14,
            pdfPage: 14,
            content: [
              'Đội ngũ cầm bút vừa trực tiếp tham gia chiến đấu vừa sáng tác trong điều kiện gian khổ tại chiến khu Hòn Tàu, Hoà Vang, Trà My... tạo nên một thế hệ “nhà văn – chiến sĩ” giàu trải nghiệm.',
              'Chủ đề trung tâm là lòng yêu nước, tinh thần quả cảm của quân dân Đà Nẵng và tình đồng chí, nghĩa đồng bào sâu nặng.',
            ],
          },
          {
            id: 'CD12-2-B1-S2',
            heading: 'II. Các tác giả, tác phẩm tiêu biểu gắn với Quảng Nam – Đà Nẵng',
            docPage: 16,
            pdfPage: 16,
            figures: ['Nguyễn Chí Trung', 'Tế Hanh', 'Thu Bồn', 'Nguyên Ngọc'],
            content: [
              'Nhà văn Nguyễn Chí Trung (người Điện Bàn, Giải thưởng Nhà nước về VHNT) khắc hoạ sinh động khí thế đấu tranh nội đô và vùng ven Đà Nẵng qua các trang viết “Bức thư làng Mực”, “Đà Nẵng vùng lên”.',
              'Nhà thơ Thu Bồn với trường ca “Bài ca chim Chơ-rao” và nhà văn Nguyên Ngọc với “Đất nước đứng lên”, “Rừng xà nu” cũng có thời gian gắn bó sâu sắc với phong trào văn nghệ Liên khu V.',
            ],
          },
        ],
        reinforcementQuestions: [
          'Đặc điểm nổi bật về cảm hứng và hình tượng nhân vật của văn học Đất Quảng giai đoạn 1945–1975 là gì?',
          'Kể tên một số tác phẩm viết về Quảng Nam – Đà Nẵng trong thời kì kháng chiến.',
        ],
        flashcards: [
          {
            id: 'FC12-122-1',
            front: 'Nhà văn nào là tác giả các tác phẩm “Bức thư làng Mực”, “Đà Nẵng vùng lên” gắn với chiến trường Quảng – Đà?',
            back: 'Nhà văn Nguyễn Chí Trung (1930–2016).',
            docPage: 16,
          },
        ],
        mindmap: {
          id: 'MM12-2-1',
          label: 'Văn học Đất Quảng 1945–1975',
          children: [
            { id: 'MM12-2-1a', label: 'Đội ngũ nhà văn – chiến sĩ Liên khu V' },
            { id: 'MM12-2-1b', label: 'Cảm hứng sử thi – anh hùng ca chiến trường Quảng Đà' },
            { id: 'MM12-2-1c', label: 'Nguyễn Chí Trung, Thu Bồn, Tế Hanh, Nguyên Ngọc' },
          ],
        },
      },
      {
        id: 'CD12-2-B2',
        topicId: 122,
        grade: 12,
        code: 'Bài 12.2.2',
        title: 'Văn học viết Đất Quảng từ sau năm 1975 đến thời kì đổi mới và hội nhập',
        docPageRange: '19–24',
        pdfPageRange: '19–24',
        objectives: [
          'Nhận biết được sự đổi mới về đề tài, bút pháp của văn học Đà Nẵng từ sau năm 1975 và đặc biệt từ công cuộc Đổi mới 1986 đến nay.',
          'Thấy được sự đa dạng thể loại (tiểu thuyết, truyện ngắn, thơ, phê bình, tản văn) và các cây bút trẻ tại Đà Nẵng.',
        ],
        summary:
          'Sau ngày thống nhất đất nước 1975 và nhất là từ thời kì Đổi mới (1986) đến khi Đà Nẵng trở thành thành phố trực thuộc Trung ương (1997), văn học viết Đất Quảng mở rộng biên độ phản ánh đời sống thế sự – đời tư, lịch sử văn hoá, đô thị biển năng động với sự đóng góp của nhiều tác giả như Thái Bá Lợi, Hồ Trung Tú, Nguyễn Nhã Tiên, Bùi Công Minh, Ngân Vịnh và lớp tác giả trẻ.',
        keywords: [
          'Đổi mới 1986',
          'Thế sự đời tư',
          'Thái Bá Lợi',
          'Văn học đô thị Đà Nẵng',
        ],
        keyTakeaways: [
          'Từ sau 1975 và đặc biệt sau 1986, văn học chuyển từ cảm hứng sử thi sang suy tư đa chiều về lịch sử, thân phận con người và đạo đức xã hội.',
          'Các tạp chí văn nghệ địa phương (như Tạp chí Non Nước – Đà Nẵng, Đất Quảng) là diễn đàn quy tụ nhiều cây bút tên tuổi và thế hệ viết trẻ.',
          'Nhiều tác phẩm nghiên cứu địa chí, văn hoá lịch sử xứ Quảng song hành cùng sáng tác thơ văn đương đại.',
        ],
        sections: [
          {
            id: 'CD12-2-B2-S1',
            heading: 'I. Chuyển động đề tài và phong cách từ sau 1975 đến nay',
            docPage: 20,
            pdfPage: 20,
            content: [
              'Bên cạnh hồi ức chiến tranh sâu sắc mang tính nhân bản (tiêu biểu như Thái Bá Lợi với “Minh sư”, “Khâu lại mảnh đời”), văn học Đà Nẵng đương đại tập trung khắc hoạ nhịp sống đô thị mới bên sông Hàn và những trăn trở trước tốc độ hiện đại hoá.',
              'Sự phát triển của Tạp chí Non Nước (Hội Nhà văn TP Đà Nẵng) cùng các cuộc thi sáng tác văn học góp phần nuôi dưỡng nhiều tài năng trẻ.',
            ],
          },
          {
            id: 'CD12-2-B2-S2',
            heading: 'II. Đọc hiểu và lan toả văn học địa phương trong nhà trường',
            docPage: 23,
            pdfPage: 23,
            content: [
              'Đọc và cảm thụ các trang văn, bài thơ về sông Hàn, Ngũ Hành Sơn, Bà Nà hay kí ức chiến tranh xứ Quảng giúp học sinh lớp 12 bồi đắp tâm hồn tinh tế, khả năng viết nghị luận văn học sâu sắc gắn với thực tiễn quê hương.',
            ],
          },
        ],
        reinforcementQuestions: [
          'So với giai đoạn 1945–1975, văn học viết Đất Quảng từ sau công cuộc Đổi mới 1986 có chuyển biến nào về đề tài?',
          'Nêu tên diễn đàn/tạp chí văn nghệ tiêu biểu gắn với đời sống văn học TP Đà Nẵng hiện nay.',
        ],
        flashcards: [
          {
            id: 'FC12-122-2',
            front: 'Tên tạp chí văn nghệ chính thức của Liên hiệp các Hội VHNT TP Đà Nẵng hiện nay là gì?',
            back: 'Tạp chí Non Nước (Hội Nhà văn / Liên hiệp các Hội VHNT thành phố Đà Nẵng).',
            docPage: 21,
          },
        ],
        mindmap: {
          id: 'MM12-2-2',
          label: 'Văn học Đất Quảng từ 1975 đến nay',
          children: [
            { id: 'MM12-2-2a', label: 'Đề tài hậu chiến, thế sự, đô thị hiện đại' },
            { id: 'MM12-2-2b', label: 'Sự nở rộ tản văn, nghiên cứu văn hoá – địa chí' },
            { id: 'MM12-2-2c', label: 'Tạp chí Non Nước & Đội ngũ cây bút trẻ' },
          ],
        },
      },
    ],
  },
  {
    id: 123,
    grade: 12,
    code: 'CD12-3',
    title: 'Văn nghệ sĩ tiêu biểu của Đất Quảng',
    shortTitle: 'Văn nghệ sĩ tiêu biểu Đất Quảng',
    description:
      'Giới thiệu chân dung, phong cách sáng tạo và di sản nghệ thuật của những văn nghệ sĩ lớn quê hương Đà Nẵng – Quảng Nam trong âm nhạc, sân khấu, hội hoạ và văn học nghệ thuật hiện đại.',
    docPageRange: '25–34',
    pdfPageRange: '25–34',
    imageUrl: '/src/assets/images/topic_tuong_opera_1796223914094.jpg',
    accentTheme: 'amber',
    objectives: [
      'Trình bày được thân thế, sự nghiệp và các sáng tác bất hủ của nhạc sĩ Phan Huỳnh Điểu.',
      'Giới thiệu được đóng góp của các văn nghệ sĩ tiêu biểu khác ở các loại hình nghệ thuật như âm nhạc, văn học, sân khấu, mỹ thuật đất Quảng.',
      'Bồi dưỡng tình yêu nghệ thuật dân tộc và lòng kính trọng các văn nghệ sĩ quê hương.',
    ],
    lessons: [
      {
        id: 'CD12-3-B1',
        topicId: 123,
        grade: 12,
        code: 'Bài 12.3.1',
        title: 'Nhạc sĩ Phan Huỳnh Điểu – “Cánh chim vàng” của nền tân nhạc Việt Nam',
        docPageRange: '25–29',
        pdfPageRange: '25–29',
        objectives: [
          'Nêu được tiểu sử nhạc sĩ Phan Huỳnh Điểu sinh ra và trưởng thành tại Đà Nẵng.',
          'Kể tên và cảm nhận được giá trị nghệ thuật các ca khúc kinh điển của ông qua hai cuộc kháng chiến và hoà bình.',
        ],
        summary:
          'Nhạc sĩ Phan Huỳnh Điểu (1924–2015), người con quê hương Đà Nẵng, là một trong những nhạc sĩ tiêu biểu nhất của nền âm nhạc cách mạng Việt Nam thế kỉ XX. Ông được trao Giải thưởng Hồ Chí Minh về Văn học Nghệ thuật năm 2000 với những ca khúc đi cùng năm tháng như “Đoàn Vệ quốc quân”, “Bóng cây Kơ-nia”, “Cuộc đời vẫn đẹp sao”, “Sợi nhớ sợi thương”, “Thuyền và biển”.',
        keywords: [
          'Phan Huỳnh Điểu',
          'Giải thưởng Hồ Chí Minh 2000',
          'Đoàn Vệ quốc quân',
          'Bóng cây Kơ-nia',
          'Thuyền và biển',
        ],
        keyTakeaways: [
          'Nhạc sĩ Phan Huỳnh Điểu (1924–2015) sinh ra tại Đà Nẵng trong gia đình gốc Điện Bàn; ngay từ năm 1945 đã sáng tác bài “Đoàn Vệ quốc quân” nổi tiếng toàn quốc.',
          'Âm nhạc của ông giàu chất trữ tình, lạc quan, kết hợp nhuần nhuyễn dân ca miền Trung – Tây Nguyên với ngôn ngữ âm nhạc hiện đại.',
          'Năm 2000, ông được Nhà nước trao tặng Giải thưởng Hồ Chí Minh về Văn học Nghệ thuật.',
        ],
        sections: [
          {
            id: 'CD12-3-B1-S1',
            heading: 'I. Quê hương Đà Nẵng và chặng đường âm nhạc Phan Huỳnh Điểu',
            docPage: 26,
            pdfPage: 26,
            figures: ['Nhạc sĩ Phan Huỳnh Điểu (1924–2015)'],
            events: [
              'Cuối năm 1945: Tại Đà Nẵng, Phan Huỳnh Điểu sáng tác ca khúc “Đoàn Vệ quốc quân”.',
              'Năm 2000: Được trao Giải thưởng Hồ Chí Minh về Văn học Nghệ thuật.',
            ],
            content: [
              'Sinh ra tại Đà Nẵng, Phan Huỳnh Điểu sớm say mê âm nhạc từ thuở học sinh. Những ngày đầu Nam Bộ kháng chiến và toàn quốc kháng chiến, giai điệu hào hùng của “Đoàn Vệ quốc quân” từ trái tim người nhạc sĩ trẻ Đà Nẵng đã ngân vang khắp mọi miền Tổ quốc.',
              'Suốt hơn 70 năm cầm bút, ông để lại hàng trăm ca khúc trữ tình sâu lắng mà tiêu biểu là “Bóng cây Kơ-nia” (phổ thơ Ngọc Anh), “Sợi nhớ sợi thương” (thơ Thúy Bắc), “Thuyền và biển” (thơ Xuân Quỳnh), “Cuộc đời vẫn đẹp sao” (thơ Dương Hương Ly).',
            ],
          },
        ],
        reinforcementQuestions: [
          'Kể tên 4 ca khúc tiêu biểu của nhạc sĩ Phan Huỳnh Điểu và nêu nét đặc sắc trong phong cách âm nhạc của ông.',
          'Bài hát đầu tay nào của nhạc sĩ Phan Huỳnh Điểu được sáng tác tại Đà Nẵng cuối năm 1945 và nhanh chóng trở thành khúc quân hành bất hủ?',
        ],
        flashcards: [
          {
            id: 'FC12-123-1',
            front: 'Nhạc sĩ nào người Đà Nẵng được trao Giải thưởng Hồ Chí Minh năm 2000, tác giả “Đoàn Vệ quốc quân” và “Thuyền và biển”?',
            back: 'Nhạc sĩ Phan Huỳnh Điểu (1924–2015).',
            docPage: 26,
          },
        ],
        mindmap: {
          id: 'MM12-3-1',
          label: 'Nhạc sĩ Phan Huỳnh Điểu',
          children: [
            { id: 'MM12-3-1a', label: 'Sinh tại Đà Nẵng (1924–2015), Giải thưởng HCM 2000' },
            { id: 'MM12-3-1b', label: 'Kháng chiến: Đoàn Vệ quốc quân, Bóng cây Kơ-nia' },
            { id: 'MM12-3-1c', label: 'Trữ tình: Thuyền và biển, Sợi nhớ sợi thương, Cuộc đời vẫn đẹp sao' },
          ],
        },
      },
      {
        id: 'CD12-3-B2',
        topicId: 123,
        grade: 12,
        code: 'Bài 12.3.2',
        title: 'Các văn nghệ sĩ tiên phong trên nhiều lĩnh vực nghệ thuật Đất Quảng',
        docPageRange: '30–34',
        pdfPageRange: '30–34',
        objectives: [
          'Biết được sự đóng góp đa ngành của văn nghệ sĩ đất Quảng trong sân khấu, nhiếp ảnh, hội hoạ và âm nhạc (Lưu Quang Vũ, Xuân Diệu – gắn bó quê ngoại, Hoàng Châu Ký, Tống Phước Phổ, Trần Hồng...).',
          'Nhận thức trách nhiệm bảo tồn di sản tác phẩm và không gian văn hoá nghệ thuật thành phố Đà Nẵng.',
        ],
        summary:
          'Bên cạnh nhạc sĩ Phan Huỳnh Điểu, vùng đất Quảng Nam – Đà Nẵng còn tự hào với nhiều văn nghệ sĩ tài hoa có tầm ảnh hưởng cả nước trong lĩnh vực sân khấu (Lưu Quang Vũ, Tống Phước Phổ, Hoàng Châu Ký), âm nhạc (Thuận Yến, Phan Văn Minh), điện ảnh và nhiếp ảnh chiến trường – nghệ thuật, góp phần làm giàu kho tàng văn hoá dân tộc.',
        keywords: [
          'Lưu Quang Vũ',
          'Thuận Yến',
          'Văn nghệ sĩ Đất Quảng',
          'Bảo tồn di sản nghệ thuật',
        ],
        keyTakeaways: [
          'Nhà viết kịch Lưu Quang Vũ (gốc Hải Châu, Đà Nẵng) là hiện tượng xuất sắc của sân khấu Việt Nam hiện đại với các vở “Hồn Trương Ba, da hàng thịt”, “Tôi và chúng ta”.',
          'Nhạc sĩ Thuận Yến (1932–2014, quê Duy Xuyên) được trao Giải thưởng Hồ Chí Minh (2022), nổi tiếng với “Bác Hồ một tình yêu bao la”, “Màu hoa đỏ”, “Chia tay hoàng hôn”.',
          'Tên các văn nghệ sĩ tiêu biểu được thành phố trân trọng lưu danh trên các tuyến đường và không gian văn hoá công cộng.',
        ],
        sections: [
          {
            id: 'CD12-3-B2-S1',
            heading: 'I. Những gương mặt nghệ sĩ tài hoa đa lĩnh vực',
            docPage: 31,
            pdfPage: 31,
            figures: ['Lưu Quang Vũ (1948–1988)', 'Nhạc sĩ Thuận Yến (1932–2014)'],
            content: [
              'Trong lĩnh vực kịch nói và thơ ca, Lưu Quang Vũ (quê gốc phường Hải Châu, Đà Nẵng) để lại hàng chục kịch bản giàu tính nhân văn và dự báo sâu sắc về trách nhiệm công dân.',
              'Trong âm nhạc, cùng với Phan Huỳnh Điểu, nhạc sĩ Thuận Yến ghi dấu ấn đậm nét bằng những bản tình ca chiến tranh – hoà bình giàu chất sử thi.',
            ],
          },
          {
            id: 'CD12-3-B2-S2',
            heading: 'II. Giữ gìn và phát huy di sản của các văn nghệ sĩ địa phương',
            docPage: 33,
            pdfPage: 33,
            content: [
              'Việc tìm hiểu tác phẩm, tổ chức các câu lạc bộ âm nhạc – kịch nghệ học đường và tham quan Bảo tàng Đà Nẵng giúp học sinh tiếp nối mạch nguồn sáng tạo thẩm mỹ từ thế hệ đi trước.',
            ],
          },
        ],
        reinforcementQuestions: [
          'Em biết gì về đóng góp của nhà viết kịch Lưu Quang Vũ hoặc nhạc sĩ Thuận Yến đối với nghệ thuật Việt Nam?',
          'Thành phố Đà Nẵng đã tôn vinh di sản của các văn nghệ sĩ tiêu biểu bằng những hình thức nào?',
        ],
        flashcards: [
          {
            id: 'FC12-123-2',
            front: 'Nhà viết kịch gốc Hải Châu (Đà Nẵng) nào nổi tiếng với vở “Hồn Trương Ba, da hàng thịt” và “Tôi và chúng ta”?',
            back: 'Nhà viết kịch, nhà thơ Lưu Quang Vũ (1948–1988).',
            docPage: 31,
          },
        ],
        mindmap: {
          id: 'MM12-3-2',
          label: 'Văn nghệ sĩ đa lĩnh vực Đất Quảng',
          children: [
            { id: 'MM12-3-2a', label: 'Sân khấu – Kịch nói: Lưu Quang Vũ, Tống Phước Phổ, Hoàng Châu Ký' },
            { id: 'MM12-3-2b', label: 'Âm nhạc: Phan Huỳnh Điểu, Thuận Yến' },
            { id: 'MM12-3-2c', label: 'Phát huy tại bảo tàng, đường phố & CLB học đường' },
          ],
        },
      },
    ],
  },
  {
    id: 124,
    grade: 12,
    code: 'CD12-4',
    title: 'Đô thị hoá ở Đà Nẵng',
    shortTitle: 'Đô thị hoá ở Đà Nẵng',
    description:
      'Phân tích quá trình đô thị hoá bứt phá của thành phố Đà Nẵng từ sau năm 1997 đến nay, các nhân tố thúc đẩy, diện mạo hạ tầng – không gian đô thị hiện đại và những định hướng quy hoạch đô thị thông minh, sinh thái, bền vững.',
    docPageRange: '35–44',
    pdfPageRange: '35–44',
    imageUrl: '/src/assets/images/hero_danang_skyline_1796223912813.jpg',
    accentTheme: 'cyan',
    objectives: [
      'Trình bày được các giai đoạn và đặc điểm nổi bật của quá trình đô thị hoá thành phố Đà Nẵng từ năm 1997 đến nay.',
      'Phân tích được tác động tích cực và thách thức của đô thị hoá đối với kinh tế, dân cư, xã hội và môi trường.',
      'Đề xuất được giải pháp góp phần xây dựng Đà Nẵng thành đô thị sinh thái, thông minh, đáng sống.',
    ],
    lessons: [
      {
        id: 'CD12-4-B1',
        topicId: 124,
        grade: 12,
        code: 'Bài 12.4.1',
        title: 'Quá trình và đặc điểm đô thị hoá tại thành phố Đà Nẵng',
        docPageRange: '35–39',
        pdfPageRange: '35–39',
        objectives: [
          'Nêu được mốc năm 1997 (Đà Nẵng trở thành thành phố trực thuộc Trung ương) tạo bước ngoặt chỉnh trang và mở rộng không gian đô thị.',
          'Phân tích được sự mở rộng đô thị từ lõi Hải Châu – Thanh Khê sang bờ Đông (Sơn Trà – Ngũ Hành Sơn) và Tây Bắc (Liên Chiểu – Hoà Vang).',
        ],
        summary:
          'Từ khi trở thành thành phố trực thuộc Trung ương (01-01-1997), Đà Nẵng đạt tỉ lệ đô thị hoá thuộc nhóm cao nhất cả nước (trên 87% dân số đô thị trước hợp nhất). Diện mạo thành phố đổi thay nhanh chóng với hàng loạt cây cầu biểu tượng bắc qua sông Hàn, các trục đại lộ ven biển Nguyễn Tất Thành – Võ Nguyên Giáp – Trường Sa và các khu đô thị mới hiện đại.',
        keywords: [
          'Đô thị hoá 1997',
          'Chỉnh trang đô thị',
          'Trục sông Hàn',
          'Mở rộng không gian đô thị',
        ],
        keyTakeaways: [
          'Mốc 01-01-1997 đánh dấu bước chuyển mình mạnh mẽ của Đà Nẵng với chủ trương “Nhà nước và nhân dân cùng làm” trong giải toả, chỉnh trang đô thị.',
          'Hệ thống cầu Sông Hàn (2000), cầu Thuận Phước, cầu Rồng (2013), cầu Trần Thị Lý đã kết nối đồng bộ đôi bờ Đông – Tây sông Hàn.',
          'Tốc độ đô thị hoá cao đi cùng sự gia tăng dân số cơ học và chuyển dịch không gian từ trung tâm ra vùng ven Hoà Vang – phía Nam.',
        ],
        sections: [
          {
            id: 'CD12-4-B1-S1',
            heading: 'I. Bước ngoặt đô thị hoá từ năm 1997 đến nay',
            docPage: 36,
            pdfPage: 36,
            events: [
              '01-01-1997: Thành phố Đà Nẵng chính thức trở thành thành phố trực thuộc Trung ương.',
              '2000–2013: Khánh thành hàng loạt cây cầu bắc qua sông Hàn (Cầu quay Sông Hàn, Cầu Rồng, Cầu Trần Thị Lý), mở toang không gian ven biển phía Đông.',
            ],
            content: [
              'Trước năm 1997, hạ tầng Đà Nẵng còn nhỏ hẹp, nhiều khu nhà chồ ven sông Hàn và vùng cát trắng Sơn Trà – Ngũ Hành Sơn chưa được khai thác.',
              'Nhờ quy hoạch bài bản, hệ thống giao thông, công viên, khu đô thị sinh thái Hoà Xuân, Tây Bắc Liên Chiểu nhanh chóng hình thành, đưa Đà Nẵng trở thành đô thị loại I cấp quốc gia văn minh, sạch đẹp.',
            ],
          },
          {
            id: 'CD12-4-B1-S2',
            heading: 'II. Những tác động về kinh tế – dân cư và hạ tầng xã hội',
            docPage: 38,
            pdfPage: 38,
            content: [
              'Đô thị hoá thúc đẩy chuyển dịch cơ cấu kinh tế tăng tỉ trọng dịch vụ, công nghệ, tạo thêm việc làm và nâng cao thu nhập, tiếp cận giáo dục – y tế chất lượng cao cho người dân.',
            ],
          },
        ],
        reinforcementQuestions: [
          'Những cây cầu bắc qua sông Hàn có vai trò như thế nào trong quá trình mở rộng không gian đô thị Đà Nẵng?',
          'Vì sao quá trình chỉnh trang đô thị từ sau năm 1997 lại tạo nên diện mạo mới cho thành phố?',
        ],
        flashcards: [
          {
            id: 'FC12-124-1',
            front: 'Mốc thời gian lịch sử nào mở ra giai đoạn đô thị hoá bứt phá của thành phố Đà Nẵng trực thuộc Trung ương?',
            back: 'Ngày 01-01-1997 (Đà Nẵng chính thức trở thành thành phố trực thuộc Trung ương).',
            docPage: 36,
          },
        ],
        mindmap: {
          id: 'MM12-4-1',
          label: 'Quá trình đô thị hoá Đà Nẵng',
          children: [
            { id: 'MM12-4-1a', label: 'Bước ngoặt 1997 & Chỉnh trang giải toả' },
            { id: 'MM12-4-1b', label: 'Kết nối Đông – Tây qua các cây cầu sông Hàn' },
            { id: 'MM12-4-1c', label: 'Mở rộng ra Liên Chiểu, Cẩm Lệ, Hoà Vang' },
          ],
        },
      },
      {
        id: 'CD12-4-B2',
        topicId: 124,
        grade: 12,
        code: 'Bài 12.4.2',
        title: 'Thách thức đô thị hoá và định hướng đô thị thông minh – sinh thái',
        docPageRange: '40–44',
        pdfPageRange: '40–44',
        objectives: [
          'Nhận diện được các vấn đề phát sinh của đô thị hoá nhanh (ngập úng cục bộ khi mưa lớn, áp lực giao thông, xử lí nước thải – rác thải, chênh lệch vùng ven).',
          'Nắm được mục tiêu xây dựng Đà Nẵng thành đô thị sinh thái, hiện đại, thông minh, trung tâm đổi mới sáng tạo.',
        ],
        summary:
          'Bên cạnh thành tựu nổi bật, đô thị hoá nhanh ở Đà Nẵng đối mặt với áp lực thoát nước mùa mưa bão, ùn tắc cục bộ giờ cao điểm, rác thải đô thị và nhu cầu nhà ở xã hội. Định hướng đến 2030 tầm nhìn 2045 là phát triển đô thị nén thông minh, giao thông công cộng xanh, quản trị số và bảo tồn không gian sinh thái.',
        keywords: [
          'Đô thị thông minh',
          'Đô thị sinh thái',
          'Hạ tầng thích ứng khí hậu',
          'Quản trị đô thị số',
        ],
        keyTakeaways: [
          'Các thách thức đô thị hoá gồm: ngập úng đô thị khi mưa cực đoan, áp lực hạ tầng giao thông, xử lí rác thải (bãi rác Khánh Sơn) và nhà ở công nhân.',
          'Định hướng tương lai: chuyển sang mô hình đô thị thông minh – sinh thái – thích ứng biến đổi khí hậu và liên kết vùng.',
          'Công dân trẻ góp phần bằng sử dụng giao thông công cộng, tiết kiệm điện nước và giữ gìn mỹ quan đô thị.',
        ],
        sections: [
          {
            id: 'CD12-4-B2-S1',
            heading: 'I. Những thách thức đặt ra trong quá trình đô thị hoá',
            docPage: 41,
            pdfPage: 41,
            content: [
              'Tốc độ bê tông hoá nhanh làm giảm diện tích thấm nước tự nhiên, gây áp lực lên hệ thống thoát nước khi xảy ra mưa lớn cực đoan.',
              'Gia tăng phương tiện cá nhân và dân số cơ học đòi hỏi thành phố đầu tư mạnh vào giao thông công cộng, trường học, bệnh viện và không gian công cộng xanh.',
            ],
          },
          {
            id: 'CD12-4-B2-S2',
            heading: 'II. Hướng tới đô thị sinh thái, thông minh và đáng sống',
            docPage: 43,
            pdfPage: 43,
            content: [
              'Đà Nẵng đẩy mạnh ứng dụng dữ liệu số (IoT, AI, trung tâm điều hành thông minh IOC) trong điều phối giao thông, quan trắc môi trường, dịch vụ công trực tuyến và quy hoạch đô thị xanh.',
            ],
          },
        ],
        reinforcementQuestions: [
          'Phân tích hai thách thức lớn về môi trường – hạ tầng phát sinh từ quá trình đô thị hoá nhanh tại Đà Nẵng.',
          'Em hiểu thế nào là “đô thị thông minh” và học sinh có thể trải nghiệm những tiện ích số nào của Đà Nẵng hiện nay?',
        ],
        flashcards: [
          {
            id: 'FC12-124-2',
            front: 'Mô hình phát triển đô thị định hướng lâu dài của Đà Nẵng kết hợp yếu tố nào?',
            back: 'Đô thị sinh thái – hiện đại – thông minh – mang bản sắc riêng và thích ứng biến đổi khí hậu.',
            docPage: 43,
          },
        ],
        mindmap: {
          id: 'MM12-4-2',
          label: 'Đô thị bền vững Đà Nẵng',
          children: [
            { id: 'MM12-4-2a', label: 'Thách thức: Thoát nước, giao thông, rác thải, nhà ở' },
            { id: 'MM12-4-2b', label: 'Giải pháp: Điều hành thông minh IOC & Giao thông xanh' },
          ],
        },
      },
    ],
  },
  {
    id: 125,
    grade: 12,
    code: 'CD12-5',
    title: 'Lao động, việc làm và định hướng nghề nghiệp',
    shortTitle: 'Lao động & Định hướng nghề nghiệp',
    description:
      'Phân tích đặc điểm nguồn lao động, chuyển dịch cơ cấu việc làm và nhu cầu nhân lực chất lượng cao tại thành phố Đà Nẵng, từ đó giúp học sinh lớp 12 tự đánh giá năng lực bản thân và lập kế hoạch lựa chọn ngành nghề, học tập phù hợp sau tốt nghiệp THPT.',
    docPageRange: '45–56',
    pdfPageRange: '45–56',
    imageUrl: '/src/assets/images/landmark_han_river_bridge_1796226002895.jpg',
    accentTheme: 'emerald',
    objectives: [
      'Phân tích được đặc điểm nguồn lao động và xu hướng dịch chuyển việc làm ở TP Đà Nẵng.',
      'Xác định được các nhóm ngành có nhu cầu nhân lực cao tại Đà Nẵng trong giai đoạn chuyển đổi số và hội nhập (CNTT – vi mạch bán dẫn/AI, du lịch chất lượng cao, logistics, y tế – giáo dục, kĩ thuật công nghệ cao).',
      'Xây dựng được lộ trình tự đánh giá năng lực, sở thích và chọn ngành học/nghề nghiệp phù hợp cho học sinh lớp 12.',
    ],
    lessons: [
      {
        id: 'CD12-5-B1',
        topicId: 125,
        grade: 12,
        code: 'Bài 12.5.1',
        title: 'Đặc điểm nguồn lao động và thị trường việc làm TP Đà Nẵng',
        docPageRange: '45–50',
        pdfPageRange: '45–50',
        objectives: [
          'Trình bày được thế mạnh và hạn chế của lực lượng lao động tại Đà Nẵng hiện nay.',
          'Hiểu được yêu cầu mới của thị trường lao động trước làn sóng chuyển đổi số và đầu tư công nghệ cao.',
        ],
        summary:
          'Đà Nẵng có lợi thế nguồn lao động trẻ, tỉ lệ qua đào tạo thuộc nhóm dẫn đầu khu vực miền Trung nhờ hệ thống trường đại học, cao đẳng và cơ sở giáo dục nghề nghiệp tập trung (Đại học Đà Nẵng cùng nhiều trường chuyên ngành). Tuy nhiên, thị trường lao động vẫn đòi hỏi nâng cao trình độ ngoại ngữ, kĩ năng mềm, kĩ năng số và năng lực thực hành chuẩn quốc tế.',
        keywords: [
          'Nguồn lao động trẻ',
          'Thị trường việc làm',
          'Nhân lực chất lượng cao',
          'Kĩ năng số & Ngoại ngữ',
        ],
        keyTakeaways: [
          'Đà Nẵng là trung tâm giáo dục đại học và đào tạo nghề lớn của khu vực miền Trung – Tây Nguyên.',
          'Cơ cấu lao động dịch chuyển rõ rệt sang nhóm ngành dịch vụ – du lịch, công nghiệp chế biến chế tạo và công nghệ thông tin.',
          'Nhu cầu nhân lực trình độ cao trong các lĩnh vực CNTT, thiết kế vi mạch bán dẫn, trí tuệ nhân tạo (AI), logistics và du lịch quốc tế tăng nhanh.',
        ],
        sections: [
          {
            id: 'CD12-5-B1-S1',
            heading: 'I. Thực trạng lực lượng lao động và hệ thống đào tạo tại Đà Nẵng',
            docPage: 46,
            pdfPage: 46,
            content: [
              'Nhờ chính sách thu hút nhân tài và mạng lưới trường đại học, cao đẳng nghề đa ngành (Đại học Đà Nẵng, ĐH Bách khoa, ĐH Kinh tế, ĐH Sư phạm, ĐH CNTT & Truyền thông Việt – Hàn...), tỉ lệ lao động qua đào tạo của thành phố ngày càng tăng.',
              'Tuy vậy, vẫn tồn tại sự chênh lệch giữa kiến thức lí thuyết và kĩ năng thực tế doanh nghiệp yêu cầu, nhất là năng lực ngoại ngữ chuyên ngành và tư duy giải quyết vấn đề.',
            ],
          },
          {
            id: 'CD12-5-B1-S2',
            heading: 'II. Những ngành nghề khát nhân lực chất lượng cao tại địa phương',
            docPage: 49,
            pdfPage: 49,
            content: [
              'Theo định hướng phát triển kinh tế số và khu thương mại tự do – cảng biển Liên Chiểu, Đà Nẵng ưu tiên nhân lực công nghệ thông tin, vi mạch bán dẫn, AI, logistics – chuỗi cung ứng, tài chính – thương mại điện tử và dịch vụ du lịch – y tế chất lượng cao.',
            ],
          },
        ],
        reinforcementQuestions: [
          'Nguồn lao động thành phố Đà Nẵng hiện có những lợi thế và điểm nghẽn nào?',
          'Nêu 4 lĩnh vực mũi nhọn đang có nhu cầu tuyển dụng nhân lực chất lượng cao tại Đà Nẵng.',
        ],
        flashcards: [
          {
            id: 'FC12-125-1',
            front: 'Những lĩnh vực công nghệ mới nào đang được Đà Nẵng chú trọng đào tạo nguồn nhân lực?',
            back: 'Công nghệ thông tin, trí tuệ nhân tạo (AI), thiết kế vi mạch bán dẫn và logistics thông minh.',
            docPage: 49,
          },
        ],
        mindmap: {
          id: 'MM12-5-1',
          label: 'Thị trường lao động Đà Nẵng',
          children: [
            { id: 'MM12-5-1a', label: 'Thế mạnh: Trẻ, mạng lưới ĐH – CĐ nghề tập trung' },
            { id: 'MM12-5-1b', label: 'Yêu cầu mới: Ngoại ngữ, kĩ năng số, thực hành' },
            { id: 'MM12-5-1c', label: 'Mũi nhọn: CNTT/AI/Bán dẫn, Logistics, Du lịch cao cấp' },
          ],
        },
      },
      {
        id: 'CD12-5-B2',
        topicId: 125,
        grade: 12,
        code: 'Bài 12.5.2',
        title: 'Phương pháp chọn nghề và lập kế hoạch nghề nghiệp cho học sinh lớp 12',
        docPageRange: '51–56',
        pdfPageRange: '51–56',
        objectives: [
          'Vận dụng được nguyên tắc “3 vòng tròn định hướng nghề nghiệp” (Sở thích/Đam mê – Năng lực bản thân – Nhu cầu thị trường địa phương).',
          'Lập được kế hoạch học tập – rèn luyện kĩ năng chuyển tiếp từ THPT lên đại học, cao đẳng hoặc trường nghề.',
        ],
        summary:
          'Chọn nghề đúng không chỉ dựa theo trào lưu mà cần kết hợp hài hoà ba yếu tố: điều mình yêu thích, năng lực thực chất của bản thân và nhu cầu nhân lực bền vững của thành phố Đà Nẵng – đất nước. Học sinh lớp 12 có nhiều con đường phát triển bình đẳng: đại học, cao đẳng thực hành, đào tạo nghề công nghệ cao và khởi nghiệp sáng tạo.',
        keywords: [
          'Định hướng nghề nghiệp',
          'Năng lực bản thân',
          'Phân luồng sau THPT',
          'Khởi nghiệp sáng tạo',
        ],
        keyTakeaways: [
          'Công thức chọn nghề bền vững gồm 3 trụ cột: (1) Sở thích – giá trị sống, (2) Năng lực – tính cách, (3) Nhu cầu thị trường lao động.',
          'Bên cạnh bậc đại học, hệ cao đẳng thực hành và trường nghề tại Đà Nẵng cũng mang lại cơ hội việc làm vững chắc với thời gian đào tạo ngắn.',
          'Học sinh cần rèn kĩ năng tự học suốt đời, tư duy phản biện và đạo đức nghề nghiệp.',
        ],
        sections: [
          {
            id: 'CD12-5-B2-S1',
            heading: 'I. Nguyên tắc định hướng nghề nghiệp khoa học cho học sinh lớp 12',
            docPage: 52,
            pdfPage: 52,
            concepts: [
              'Giao điểm nghề nghiệp tối ưu: Sở thích cá nhân × Năng lực thực tế × Nhu cầu xã hội địa phương.',
            ],
            content: [
              'Trước khi nộp hồ sơ xét tuyển, học sinh nên tìm hiểu kĩ chương trình đào tạo, cơ hội thực tập tại doanh nghiệp ở Đà Nẵng và xu hướng tự động hoá trong 5–10 năm tới.',
              'Tránh chọn ngành chỉ theo số đông hoặc áp lực bên ngoài mà thiếu đánh giá khách quan sở trường của bản thân.',
            ],
          },
          {
            id: 'CD12-5-B2-S2',
            heading: 'II. Kế hoạch hành động cá nhân chuẩn bị bước vào thị trường lao động',
            docPage: 54,
            pdfPage: 54,
            content: [
              'Ngay từ năm lớp 12, học sinh cần chủ động củng cố nền tảng kiến thức các môn học liên quan nghề lựa chọn, trau dồi tin học ứng dụng, tiếng Anh giao tiếp và tham gia các buổi tư vấn hướng nghiệp, trải nghiệm thực tế tại trường học – doanh nghiệp Đà Nẵng.',
            ],
          },
        ],
        reinforcementQuestions: [
          'Trình bày 3 yếu tố cần cân nhắc để lựa chọn ngành học/nghề nghiệp phù hợp sau tốt nghiệp THPT.',
          'Hãy viết một kế hoạch ngắn định hướng nghề nghiệp của bản thân gắn với nhu cầu phát triển thành phố Đà Nẵng.',
        ],
        flashcards: [
          {
            id: 'FC12-125-2',
            front: 'Ba yếu tố cốt lõi cần giao thoa khi học sinh lớp 12 lựa chọn nghề nghiệp tương lai là gì?',
            back: '(1) Sở thích/đam mê cá nhân, (2) Năng lực/sở trường bản thân, và (3) Nhu cầu nhân lực của thị trường xã hội.',
            docPage: 52,
          },
        ],
        mindmap: {
          id: 'MM12-5-2',
          label: 'Định hướng nghề nghiệp Lớp 12',
          children: [
            { id: 'MM12-5-2a', label: '3 vòng tròn: Sở thích × Năng lực × Nhu cầu Đà Nẵng' },
            { id: 'MM12-5-2b', label: 'Đa dạng lộ trình: ĐH, CĐ thực hành, Trường nghề, Khởi nghiệp' },
            { id: 'MM12-5-2c', label: 'Hành động lớp 12: Kĩ năng số, Ngoại ngữ, Trải nghiệm nghề' },
          ],
        },
      },
    ],
  },
];
