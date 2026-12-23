/* ==========================================================================
   ĐÔ THỊ FM – FILE CẤU HÌNH
   --------------------------------------------------------------------------
   Mọi nội dung nhóm hay sửa đều nằm ở đây: tên kênh, tần số, hotline, lịch,
   thành viên, danh sách chương trình, mốc thời gian các phần, đường dẫn audio,
   chế độ phát trực tiếp...
   Dùng file .js (không dùng .json) để mở trực tiếp file HTML vẫn chạy.

   Lưu ý khi sửa:
   - Giữ nguyên dấu phẩy, dấu ngoặc. Chuỗi chữ đặt trong dấu nháy đơn '...'.
   - Thời gian trong ngày ghi dạng 'HH:MM' (24 giờ, giờ Việt Nam).
   - Mốc thời gian các phần trong chương trình tính bằng GIÂY.
   ========================================================================== */

window.DTFM_CONFIG = {

  /* ---------------- 1. Thông tin kênh ---------------- */
  STATION: {
    name: 'Đô Thị FM',
    frequency: '93.5',                 // tần số giả định
    frequencyLabel: 'FM 93.5 MHz',
    tagline: 'Kết nối nhịp đường phố',
    intro: 'Đô Thị FM là kênh phát thanh chuyên về giao thông, đô thị và đời sống người dân TP.HCM. ' +
           'Chúng tôi cập nhật tình hình đường sá từng giờ, chuyển phản ánh của thính giả tới cơ quan chức năng ' +
           'và kể những câu chuyện đang diễn ra trên từng con phố.',
    coverage: 'TP.HCM và vùng lân cận',
    hotline: '0901 234 567',           // số hiển thị trên web
    hotlineTel: '0901234567',          // số dùng cho nút bấm gọi trên điện thoại (viết liền, không dấu cách)
    email: 'radiowebproject@gmail.com',
    address: 'Số 8 Nguyễn Văn Tráng, phường Bến Thành, Thành phố Hồ Chí Minh',
    // Vị trí trụ sở kênh – hiện trên trang Bản đồ (lat, lng lấy từ Google Maps: chuột phải vào địa điểm)
    location: { lat: 10.7709, lng: 106.6917 },
    onAirHours: 'Phát sóng 24/7',
    // Thông tin bài tập – hiện ở chân trang và trang Giới thiệu
    course: 'Sản xuất chương trình giải trí phát thanh',
    className: 'Sản xuất chương trình giải trí phát thanh_1819',
    school: 'Đại học Hoa Sen',
    lecturer: 'Đỗ Minh Trí',
    year: '2026'
  },

  /* ---------------- 2. Chương trình trực tiếp (sản phẩm của nhóm) ---------------- */
  LIVE: {
    title: 'Bản tin sáng Đô Thị FM',
    slot: '8:00 sáng hằng ngày',
    // Chủ đề và người dẫn của số phát sóng (theo kịch bản bài cuối kì)
    topic: 'Thứ Bảy 5/12/2026: Festival OCOP ở Nguyễn Huệ, Giải Marathon quanh Thảo Cầm Viên và thi công Metro số 2',
    hosts: 'MC Hà Phương · Phóng viên Minh Khôi, Phúc Thành',
    // File thu âm bài cuối kì (v8, thay phỏng vấn trên bản xuất v7, đã nén 128 kbps)
    audio: 'audio/ban-tin-sang.mp3?v=8-2112',
    // Lời chạy chữ: tên file trong thư mục js/loi/ (không ghi .js). Để '' nếu không có.
    transcript: 'ban-tin-sang',
    // Trang nghe lại của chương trình (bấm tên chương trình ở trang chủ sẽ mở trang này)
    replayId: 'ban-tin-sang-05-12-2026',
    // Thời lượng dự phòng (giây) khi chưa đọc được file. Khi có file, web tự lấy thời lượng thật.
    durationFallback: 1487.88          // gần 24 phút 48 giây
  },

  /* Chế độ phát trực tiếp:
     - 'per-viewer' (mặc định): mỗi người xem bấm "Nghe trực tiếp" thì chương trình
        bắt đầu từ giây 0, như vừa lên sóng. Phù hợp để thầy và cả lớp mở link nghe.
     - 'scheduled': phát cố định lúc SCHEDULED_TIME hằng ngày theo giờ Việt Nam.
        Người vào trễ sẽ nghe từ giữa chương trình; ngoài giờ hiện "Chương trình tiếp theo lúc 8:00". */
  LIVE_MODE: 'per-viewer',
  SCHEDULED_TIME: '08:00',
  TIMEZONE_OFFSET: 7,                  // giờ Việt Nam = UTC+7

  /* ---------------- 3. Cấu trúc chương trình + mốc thời gian (giây) ----------------
     start: thời điểm bắt đầu phần đó trong file audio, tính bằng giây.
     Ví dụ 5 phút 30 giây = 330.
     Mốc dưới đây lấy từ dự án CapCut "DoThiFM_v8_Khoi_2112" (vị trí nhạc chuyển cảnh của từng scene),
     khớp với file audio/ban-tin-sang.mp3. Nếu dựng lại bản khác thì cập nhật theo bản mới. */
  SECTIONS: [
    { code: '01', start: 0,       name: 'Opening',               vi: 'Mở chương trình',
      desc: 'Nhạc hiệu, MC Hà Phương chào thính giả và giới thiệu các điểm nóng giao thông sáng thứ Bảy 5/12.' },
    { code: '02', start: 90.8,    name: 'Traffic update',        vi: 'Điểm tin giao thông',
      desc: 'Điểm nhanh vụ nổ nghi do khí gas gần vòng xoay Hàng Xanh, các tuyến cấm xe phục vụ Festival OCOP, Giải Marathon và thi công Metro số 2.' },
    { code: '03', start: 149.93,  name: 'Main story',            vi: 'Điểm nóng Cách Mạng Tháng Tám',
      desc: 'Chiều lưu thông mới trên trục Cách Mạng Tháng Tám và các hướng di chuyển vào trung tâm.' },
    { code: '04', start: 286.67,  name: 'Traffic update',        vi: 'Bình Thạnh, sân bay và các cửa ngõ',
      desc: 'Mở rộng điểm tin: khu vực Bình Thạnh, sân bay Tân Sơn Nhất và các cửa ngõ phía Tây, phía Nam, TP. Thủ Đức.' },
    { code: '05', start: 599.7,   name: 'Quảng cáo',             vi: 'Quảng cáo giữa chương trình',
      desc: 'Quảng cáo nước tăng lực Sting do nhóm tự thu.' },
    { code: '06', start: 649.83,  name: 'Voice report',          vi: 'Festival OCOP: Đồng Khởi, Nguyễn Huệ, Tôn Đức Thắng',
      desc: 'Gần chợ Bến Thành, một người đi xe máy kể với Minh Khôi vì sao chị chuyển từ đường Lê Lợi sang Hàm Nghi.' },
    { code: '07', start: 885.57,  name: 'Practical information', vi: 'Giải Marathon: các tuyến đường cần lưu ý',
      desc: 'Các tuyến hạn chế phương tiện quanh Thảo Cầm Viên và hướng đi thay thế trong hai ngày diễn ra giải.' },
    { code: '08', start: 1042.93, name: 'Voice report',          vi: 'Ảnh hưởng của thi công Metro số 2',
      desc: 'Phóng viên Phúc Thành kết nối từ công trường Metro số 2, có phỏng vấn người tham gia giao thông.' },
    { code: '09', start: 1150.7,  name: 'Listener interaction',  vi: 'Thính giả phản ánh tại Bình Thạnh',
      desc: 'Cuộc gọi của anh Minh về tình hình giao thông khu vực Bình Thạnh, sau đó MC đưa ra khuyến cáo.' },
    { code: '10', start: 1382.2,  name: 'Closing',               vi: 'Tổng hợp thông tin, chào kết',
      desc: 'Tóm tắt các lưu ý quan trọng trong ngày và nhạc kết chương trình.' }
  ],

  /* ---------------- 4. Chương trình đã phát (nghe lại) ----------------
     TODO: nhóm cập nhật – thay 5 mục mẫu bằng các bài tập đã làm trên lớp.
     - id: mã riêng, không trùng nhau, không dấu
     - date: 'YYYY-MM-DD'
     - duration: 'mm:ss' (chỉ để hiển thị, khi phát web dùng thời lượng thật)
     - audio: đường dẫn file mp3 trong thư mục audio/
     - cover: đường dẫn ảnh trong thư mục img/ (để trống '' thì web tự vẽ ảnh bìa)
     - tag: nhãn thể loại ngắn
     - transcript: tên file lời chạy chữ trong js/loi/ (không ghi .js), để '' nếu chưa có
     - host: người dẫn / người thực hiện (hiện ở trang riêng của chương trình)
     Mỗi chương trình có trang riêng: chuong-trinh.html?id=<id> */
  ARCHIVE: [
    // Bài cuối kì – dùng chung file với player trực tiếp
    {
      id: 'ban-tin-sang-05-12-2026',
      title: 'Bản tin sáng 5/12: Festival OCOP, Marathon và Metro số 2',
      tag: 'Bản tin sáng',
      date: '2026-12-05',
      duration: '24:48',
      description: 'MC Hà Phương cùng phóng viên Minh Khôi, Phúc Thành cập nhật các tuyến cấm xe quanh Festival OCOP, Giải Marathon, công trường Metro số 2 và phản ánh của thính giả tại Bình Thạnh.',
      audio: 'audio/ban-tin-sang.mp3?v=8-2112',
      cover: '',
      transcript: 'ban-tin-sang',
      host: 'MC Hà Phương · Phóng viên Minh Khôi, Phúc Thành',
      chapters: true      // hiện danh sách 10 phần (SECTIONS) ở trang riêng
    },
    {
      id: 'ban-tin-sang-rut-gon',
      title: 'Bản tin sáng 5/12 – Đi làm mất 20 hay 40 phút?',
      tag: 'Bản rút gọn',
      date: '2026-12-05',
      duration: '08:18',
      description: 'Gần chợ Bến Thành, một chị đi xe máy kể với Minh Khôi vì sao có hôm chị mất gấp đôi thời gian đi làm. Phúc Thành hỏi chuyện người dân bên công trường Metro số 2. Từ phòng thu, Hà Phương gọi cho anh Minh ở Bình Thạnh.',
      audio: 'audio/ban-tin-sang-rut-gon.mp3',
      cover: 'img/ban-tin-sang-rut-gon.svg',
      transcript: 'ban-tin-sang-rut-gon',
      host: 'MC Hà Phương · Phóng viên Minh Khôi, Phúc Thành',
      chapters: [
        { code: '01', start: 0,      vi: 'Từ 20 phút đến 40 phút đi làm', name: 'Tiếng nói người đi đường' },
        { code: '02', start: 15.76,  vi: 'Giao thông buổi sáng', name: 'Nhạc hiệu và lời chào của Hà Phương' },
        { code: '03', start: 35.58,  vi: 'Các điểm nóng sáng 5/12', name: 'Điểm tin giao thông' },
        { code: '04', start: 91.27,  vi: 'Chiều lưu thông mới trên đường Cách Mạng Tháng Tám', name: 'Gợi ý đường vào trung tâm' },
        { code: '05', start: 120.54, vi: 'Đón người thân ở Tân Sơn Nhất', name: 'Thông tin sân bay' },
        { code: '06', start: 139.34, vi: 'Sting', name: 'Trích quảng cáo do nhóm thực hiện' },
        { code: '07', start: 173.40, vi: 'Khi đường Lê Lợi tạm ngưng lưu thông', name: 'Minh Khôi phỏng vấn gần chợ Bến Thành' },
        { code: '08', start: 234.71, vi: 'Giải Marathon và lối vào Thảo Cầm Viên', name: 'Hướng dẫn đi lại' },
        { code: '09', start: 260.45, vi: 'Đi vòng mua đồ ăn', name: 'Phúc Thành phỏng vấn tại công trường Metro số 2' },
        { code: '10', start: 334.73, vi: 'Cuộc gọi từ Bình Thạnh', name: 'Thính giả phản ánh tình hình gần hẻm 294 Xô Viết Nghệ Tĩnh' },
        { code: '11', start: 461.72, vi: 'Chậm lại một chút', name: 'Lời nhắn cuối chương trình' }
      ]
    },
    // TODO: nhóm cập nhật – ngày phát và mô tả các bài dưới đây đang để tạm, sửa lại cho đúng nội dung từng bài
    {
      id: 'nhip-dap-giao-thong',
      title: 'Nhịp đập Giao thông',
      tag: 'Chương trình',
      date: '2026-11-20',
      duration: '11:26',
      description: 'Chương trình phát thanh về nhịp sống trên đường phố: thông tin giao thông, câu chuyện của người tham gia giao thông và những lời nhắc an toàn.',
      audio: 'audio/luu-tru/nhip-dap-giao-thong.mp3',
      cover: '',
      transcript: 'nhip-dap-giao-thong',
      host: 'MC Minh Anh · Phóng viên Hoàng Nam'   // TODO: nhóm cập nhật – kiểm tra lại tên người dẫn
    },
    {
      id: 'phong-su-lop-hoc-radio',
      title: 'Lớp học Radio',
      tag: 'Phóng sự',
      date: '2026-11-13',
      duration: '01:43',
      description: 'Phóng sự ngắn về một lớp học làm phát thanh, nơi những giọng đọc mới tập làm quen với micro.',
      audio: 'audio/luu-tru/phong-su-lop-hoc-radio.mp3',
      cover: '',
      transcript: 'phong-su-lop-hoc-radio',
      host: 'Phóng viên Quỳnh Anh'   // TODO: nhóm cập nhật – kiểm tra lại tên người dẫn
    },
    {
      id: 'talkshow-the-exception',
      title: 'The Exception',
      tag: 'Talkshow',
      date: '2026-11-06',
      duration: '29:52',
      description: 'Talkshow trò chuyện cùng khách mời, mở rộng góc nhìn quanh những câu chuyện "ngoại lệ" trong đời sống.',
      audio: 'audio/luu-tru/talkshow-the-exception.mp3',
      cover: '',
      transcript: 'talkshow-the-exception',
      host: 'Host Vy · Khách mời Minh (travel blogger)'   // TODO: nhóm cập nhật – kiểm tra lại tên người dẫn
    },
    {
      id: 'giai-dieu-duong-pho',
      title: 'Giai điệu đường phố',
      tag: 'Âm nhạc',
      date: '2026-10-30',
      duration: '13:37',
      description: 'Chương trình âm nhạc gửi tới thính giả những ca khúc về phố phường, đi cùng lời dẫn nhẹ nhàng.',
      audio: 'audio/luu-tru/giai-dieu-duong-pho.mp3',
      cover: '',
      transcript: 'giai-dieu-duong-pho'
    },
    {
      // Tập 2: nhạc phim "Love Story in the 1970s" (纯真年代的爱情), bản thu 17/12/2026 (D:\Video Capcut\1217.MP3, nén 128 kbps).
      // Lời dẫn mở đầu và lời kết dùng lại đoạn thu của Tập 1. TODO: nhóm cập nhật – ngày phát, mô tả nếu muốn
      id: 'giai-dieu-duong-pho-tap-2',
      title: 'Giai điệu đường phố – Tập 2',
      tag: 'Âm nhạc',
      date: '2026-12-17',
      duration: '19:47',
      description: 'Tập 2 dành cho nhạc phim Love Story in the 1970s (纯真年代的爱情): năm ca khúc của Phương Mục Dương, Đoàn Áo Quyên, Hồng Nhất Nặc, Mao Bất Dịch và Lưu Vũ.',
      audio: 'audio/luu-tru/giai-dieu-duong-pho-tap-2.mp3',
      cover: '',
      transcript: 'giai-dieu-duong-pho-tap-2'
    },
    {
      id: 'truyen-ma-dem-khuya',
      title: 'Truyện ma đêm khuya',
      tag: 'Truyện kể',
      date: '2026-10-23',
      duration: '03:59',
      description: 'Một câu chuyện rùng rợn kể lúc nửa đêm, dành cho thính giả thích cảm giác hồi hộp. Nên nghe bằng tai nghe.',
      audio: 'audio/luu-tru/truyen-ma-dem-khuya.mp3',
      cover: '',
      transcript: 'truyen-ma-dem-khuya'
    }
  ],

  /* ---------------- 5. Tin nhanh chạy ngang (ticker) ----------------
     Theo nội dung Bản tin sáng thứ Bảy 5/12/2026 (bài cuối kì). */
  TICKER: [
    'Nổ nghi do khí gas tại hẻm 294 Xô Viết Nghệ Tĩnh, gần vòng xoay Hàng Xanh: 6 người bị thương, xe qua khu vực cần giảm tốc',
    'Festival OCOP: tạm ngưng lưu thông Nguyễn Huệ (Lê Thánh Tôn – Tôn Đức Thắng) và Lê Lợi (Pasteur – Đồng Khởi) đến 18:00 ngày 6/12',
    'Giải Marathon: cấm xe Lê Duẩn, Nguyễn Bỉnh Khiêm quanh Thảo Cầm Viên đến 13:00 ngày 6/12; khách tham quan vào cổng Nguyễn Thị Minh Khai',
    'Metro số 2: Cách Mạng Tháng Tám (Nguyễn Du → Nguyễn Thị Minh Khai) chỉ lưu thông một chiều, không đi ngược chiều',
    'Sáng mai 6/12, từ 3:15: xe máy không đi làn xe máy Võ Văn Kiệt đoạn Cao Văn Lầu – hầm sông Sài Gòn, rẽ Cao Văn Lầu – Phạm Đình Hổ',
    'Sân bay Tân Sơn Nhất: ô tô cá nhân đón khách ga T1 vào làn B hoặc C; đón khách ga T3 gửi xe tại nhà xe PNA',
    'Hotline phản ánh giao thông Đô Thị FM: 0901 234 567',
    'Bản tin sáng phát lúc 8:00 hằng ngày trên FM 93.5 MHz'
  ],

  /* ---------------- 6. Lịch phát sóng (giờ Việt Nam) ----------------
     Mỗi ngày dùng một trong ba khung: weekday (Thứ Hai – Thứ Sáu), saturday, sunday.
     featured: true = chương trình của nhóm (được tô nổi bật). */
  SCHEDULE: {
    weekday: [
      { start: '00:00', end: '05:00', title: 'Phát lại trong ngày', desc: 'Phát lại các chương trình nổi bật hôm qua.' },
      { start: '05:00', end: '06:00', title: 'Chào ngày mới', desc: 'Thời tiết, tình hình đường sá đầu ngày và nhạc nhẹ.' },
      { start: '06:00', end: '08:00', title: 'Giờ cao điểm sáng', desc: 'Cập nhật liên tục các cửa ngõ, cầu và nút giao lớn.' },
      { start: '08:00', end: '08:25', title: 'Bản tin sáng Đô Thị FM', desc: 'Bản tin giao thông 20–25 phút: phóng sự, phỏng vấn, phản ánh thính giả.', featured: true },
      { start: '08:25', end: '09:00', title: 'Âm nhạc trên đường', desc: 'Nhạc Việt nhẹ nhàng xen thông tin giao thông nhanh.' },
      { start: '09:00', end: '10:30', title: 'Đô thị hôm nay', desc: 'Quy hoạch, dịch vụ công và chuyện sống ở thành phố.' },
      { start: '10:30', end: '11:30', title: 'Hỏi đáp luật giao thông', desc: 'Luật sư trả lời câu hỏi của thính giả qua tổng đài.' },
      { start: '11:30', end: '13:00', title: 'Trưa nay đường phố', desc: 'Tin tổng hợp buổi trưa và gợi ý lộ trình buổi chiều.' },
      { start: '13:00', end: '14:00', title: 'Chuyện người cầm lái', desc: 'Tài xế xe buýt, xe công nghệ, shipper kể chuyện nghề.' },
      { start: '14:00', end: '16:00', title: 'Nhịp sống đô thị', desc: 'Đời sống, môi trường, những sáng kiến nhỏ của người dân.' },
      { start: '16:00', end: '19:00', title: 'Giờ cao điểm chiều', desc: 'Trực tiếp tình hình tan tầm, phân luồng, điểm ngập.' },
      { start: '19:00', end: '20:00', title: 'Bản tin tối', desc: 'Tổng kết giao thông trong ngày và thông tin cho ngày mai.' },
      { start: '20:00', end: '22:00', title: 'Đêm thành phố', desc: 'Âm nhạc và câu chuyện của những người làm việc đêm.' },
      { start: '22:00', end: '24:00', title: 'Nhạc khuya', desc: 'Nhạc không lời, nhắc lái xe an toàn về đêm.' }
    ],
    saturday: [
      { start: '00:00', end: '06:00', title: 'Phát lại trong tuần', desc: 'Những số phát sóng được nghe nhiều nhất.' },
      { start: '06:00', end: '08:00', title: 'Sáng cuối tuần', desc: 'Thời tiết, đường đi chơi xa và các cửa ngõ ra khỏi thành phố.' },
      { start: '08:00', end: '08:25', title: 'Bản tin sáng Đô Thị FM', desc: 'Bản tin giao thông 20–25 phút: phóng sự, phỏng vấn, phản ánh thính giả.', featured: true },
      { start: '08:25', end: '10:00', title: 'Cuối tuần đi đâu', desc: 'Gợi ý điểm đến, cách đi bằng xe buýt, metro và xe đạp.' },
      { start: '10:00', end: '12:00', title: 'Gara cuối tuần', desc: 'Chăm sóc xe máy, ô tô và kiến thức lái xe an toàn.' },
      { start: '12:00', end: '14:00', title: 'Giai điệu đường phố', desc: 'Nhạc theo yêu cầu thính giả.' },
      { start: '14:00', end: '17:00', title: 'Sài Gòn cuối tuần', desc: 'Sự kiện, lễ hội và những tuyến đường cấm xe.' },
      { start: '17:00', end: '19:00', title: 'Giao thông chiều thứ Bảy', desc: 'Tình hình các tuyến về quê, ra bến xe, sân bay.' },
      { start: '19:00', end: '21:00', title: 'Tối thứ Bảy', desc: 'Âm nhạc, trò chuyện và kết nối thính giả.' },
      { start: '21:00', end: '24:00', title: 'Nhạc khuya', desc: 'Nhạc không lời, nhắc lái xe an toàn về đêm.' }
    ],
    sunday: [
      { start: '00:00', end: '06:00', title: 'Phát lại trong tuần', desc: 'Những số phát sóng được nghe nhiều nhất.' },
      { start: '06:00', end: '08:00', title: 'Chủ nhật thong thả', desc: 'Nhạc nhẹ và thông tin đường sá cuối tuần.' },
      { start: '08:00', end: '08:25', title: 'Bản tin sáng Đô Thị FM', desc: 'Bản tin giao thông 20–25 phút: phóng sự, phỏng vấn, phản ánh thính giả.', featured: true },
      { start: '08:25', end: '10:00', title: 'Tuần qua trên đường phố', desc: 'Nhìn lại những sự việc giao thông đáng chú ý trong tuần.' },
      { start: '10:00', end: '12:00', title: 'Gia đình và con đường', desc: 'An toàn giao thông cho trẻ em và người lớn tuổi.' },
      { start: '12:00', end: '15:00', title: 'Giai điệu đường phố', desc: 'Nhạc theo yêu cầu thính giả.' },
      { start: '15:00', end: '19:00', title: 'Chiều Chủ nhật về phố', desc: 'Cập nhật dòng xe trở lại thành phố sau cuối tuần.' },
      { start: '19:00', end: '21:00', title: 'Chuẩn bị tuần mới', desc: 'Lịch phân luồng, công trình và lời khuyên cho sáng thứ Hai.' },
      { start: '21:00', end: '24:00', title: 'Nhạc khuya', desc: 'Nhạc không lời, nhắc lái xe an toàn về đêm.' }
    ]
  },

  /* Lịch có đến hết ngày nào (trang Lịch phát sóng cho xem tới ngày này). TODO: nhóm cập nhật khi soạn thêm lịch */
  SCHEDULE_UNTIL: '2026-12-24',

  /* Tiết mục cố định hằng tuần, ghép đè lên khung lịch ở trên.
     Số ở đầu là thứ trong tuần: 0 = Chủ nhật, 1 = Thứ Hai, ... 6 = Thứ Bảy.
     Chương trình trùng giờ trong khung sẽ tự được cắt bớt hoặc thay thế. */
  SCHEDULE_WEEKLY: {
    3: [
      { start: '20:00', end: '21:00', title: 'Talkshow giữa tuần', desc: 'Trò chuyện cùng người trẻ thành phố về đi lại, việc làm và những lựa chọn rất riêng.' }
    ],
    5: [
      { start: '23:00', end: '23:30', title: 'Truyện ma đêm khuya', desc: 'Một câu chuyện rùng rợn trước giờ đi ngủ. Nên nghe bằng tai nghe.' }
    ]
  },

  /* Chương trình đặc biệt theo ngày ('YYYY-MM-DD'), ghép đè lên lịch của ngày đó.
     badge: nhãn nhỏ hiện cạnh tên chương trình. */
  SCHEDULE_SPECIAL: {
    '2026-11-28': [
      { start: '19:00', end: '21:00', title: 'Phát lại: Talkshow The Exception', desc: 'Phát lại số talkshow được nghe nhiều nhất tháng 11.', badge: 'Phát lại' }
    ],
    '2026-12-01': [
      { start: '09:00', end: '10:30', title: 'Chuyên đề: Mưa cuối mùa và những điểm ngập', desc: 'Các tuyến hay ngập khi mưa lớn, lộ trình thay thế và cách xử lý khi xe chết máy giữa đường.', badge: 'Chuyên đề' }
    ],
    '2026-12-06': [
      { start: '10:00', end: '12:00', title: 'Talkshow cuối tuần: Đi làm bằng metro', desc: 'Thính giả kể trải nghiệm đi metro số 1 mỗi ngày: tiện ở đâu, còn vướng ở đâu.', badge: 'Đặc biệt' }
    ],
    '2026-12-09': [
      { start: '10:30', end: '11:30', title: 'Hỏi đáp đặc biệt: Đã uống rượu bia, không lái xe', desc: 'Luật sư giải đáp quy định về nồng độ cồn khi tham gia giao thông, mùa tiệc cuối năm đang tới gần.', badge: 'Đặc biệt' }
    ],
    '2026-12-12': [
      { start: '19:00', end: '21:00', title: 'Gala Giai điệu đường phố', desc: 'Hai giờ âm nhạc về Sài Gòn theo yêu cầu của thính giả, có khách mời hát trực tiếp tại phòng thu.', badge: 'Gala' }
    ],
    '2026-12-15': [
      { start: '14:00', end: '16:00', title: 'Chuyên đề: An toàn giao thông mùa lễ cuối năm', desc: 'Lượng xe tăng, tiệc tùng nhiều: những điều cần nhớ để về nhà an toàn.', badge: 'Chuyên đề' }
    ],
    '2026-12-18': [
      { start: '16:00', end: '19:00', title: 'Giờ cao điểm chiều – cuối tuần trước Giáng sinh', desc: 'Cập nhật liên tục các cửa ngõ, bến xe và sân bay trong buổi chiều đông xe nhất tháng.', badge: 'Trực tiếp' }
    ],
    '2026-12-19': [
      { start: '08:25', end: '10:00', title: 'Cuối tuần đi đâu: Sài Gòn mùa Noel', desc: 'Gợi ý điểm vui chơi dịp Giáng sinh và cách đến đó bằng xe buýt, metro để khỏi lo chỗ gửi xe.', badge: 'Đặc biệt' }
    ],
    '2026-12-20': [
      { start: '08:25', end: '10:00', title: 'Nhìn lại giao thông TP.HCM năm 2026', desc: 'Những công trình, quy định mới và câu chuyện trên đường phố đáng nhớ nhất trong năm.', badge: 'Tổng kết' }
    ],
    '2026-12-23': [
      { start: '20:00', end: '22:00', title: 'Sẵn sàng cho đêm Giáng sinh', desc: 'Dự kiến phân luồng khu trung tâm, điểm gửi xe và lời khuyên cho gia đình có trẻ nhỏ.', badge: 'Đặc biệt' }
    ],
    '2026-12-24': [
      { start: '16:00', end: '19:00', title: 'Giờ cao điểm chiều – đêm Giáng sinh', desc: 'Dòng xe đổ về trung tâm từ sớm. Cập nhật các tuyến nên tránh và giờ cấm xe.', badge: 'Trực tiếp' },
      { start: '19:00', end: '23:00', title: 'Trực tiếp: Đêm Giáng sinh trên phố', desc: 'Phóng viên có mặt quanh khu trung tâm, cập nhật phân luồng, điểm kẹt xe và chỗ gửi xe còn trống.', badge: 'Trực tiếp' },
      { start: '23:00', end: '24:00', title: 'Nhạc Giáng sinh', desc: 'Những ca khúc Giáng sinh quen thuộc cho người đang trên đường về nhà.', badge: 'Đặc biệt' }
    ]
  },

  /* ---------------- 7. Tin giao thông ----------------
     Theo kịch bản và bản thu Bản tin sáng thứ Bảy 5/12/2026 (bài cuối kì).
     Đây là tình huống của bài tập, không phải tin giao thông thời gian thực.
     type: 'un-tac' | 'tai-nan' | 'phan-luong' | 'canh-bao'
     section: mã phần trong SECTIONS ('01'…'10') – web hiện nút "Nghe trong bản tin" phát đúng đoạn đó */
  NEWS: [
    { type: 'tai-nan', time: '05:20', section: '02', title: 'Nổ nghi do khí gas trong hẻm 294 Xô Viết Nghệ Tĩnh, 6 người bị thương',
      place: 'Hẻm 294 Xô Viết Nghệ Tĩnh, phường Thạnh Mỹ Tây (gần vòng xoay Hàng Xanh)',
      desc: 'Rạng sáng nay, căn nhà bị hư hại nghiêm trọng, nhiều công trình lân cận bị ảnh hưởng. Lực lượng chức năng đang xử lý hiện trường; người đi đường quan sát biển báo, không dừng xe theo dõi vụ việc.' },
    { type: 'un-tac', time: '07:52', section: '09', title: 'Thính giả phản ánh: Xô Viết Nghệ Tĩnh chậm gần khu vực xảy ra sự cố',
      place: 'Xô Viết Nghệ Tĩnh – đoạn gần hẻm 294, hướng ra vòng xoay Hàng Xanh',
      desc: 'Anh Minh, người dân sống gần hiện trường, cho biết xe phải giảm tốc vì phương tiện chức năng ra vào. Tuyến đường không bị chặn hoàn toàn. Nhường lối cho xe làm nhiệm vụ; nếu không cần thiết, nên chọn lộ trình khác.' },
    { type: 'phan-luong', time: '06:00', section: '06', title: 'Tạm ngưng lưu thông Nguyễn Huệ và Lê Lợi phục vụ Festival OCOP Việt Nam 2026',
      place: 'Nguyễn Huệ (Lê Thánh Tôn – Tôn Đức Thắng) · Lê Lợi (Pasteur – Đồng Khởi)',
      desc: 'Áp dụng từ 17:00 ngày 3/12 đến 18:00 ngày 6/12/2026. Lộ trình thay thế: Lê Duẩn – Công xã Paris – Đồng Khởi – Tôn Đức Thắng – Nguyễn Tất Thành; Đồng Khởi – Lê Thánh Tôn – Pasteur; Trần Hưng Đạo – Hàm Nghi – Hồ Tùng Mậu – Võ Văn Kiệt – Tôn Đức Thắng.' },
    { type: 'un-tac', time: '07:45', section: '06', title: 'Khu vực chợ Bến Thành đông xe và người đi bộ sáng cuối tuần',
      place: 'Chợ Bến Thành – Lê Lợi, Hàm Nghi',
      desc: 'Phóng viên Minh Khôi ghi nhận lượng xe và khách đi bộ về trung tâm tăng. Khi tiếp cận Lê Lợi, Nguyễn Huệ, chú ý không đi vào các đoạn đang cấm xe phục vụ Festival.' },
    { type: 'phan-luong', time: '06:05', section: '07', title: 'Cấm xe Lê Duẩn, Nguyễn Bỉnh Khiêm quanh Thảo Cầm Viên phục vụ Giải Marathon',
      place: 'Lê Duẩn (Đinh Tiên Hoàng – Nguyễn Bỉnh Khiêm) · Nguyễn Bỉnh Khiêm (Nguyễn Thị Minh Khai – Nguyễn Hữu Cảnh)',
      desc: 'Từ 0:00 ngày 5/12 đến 13:00 ngày 6/12, khu vực xuất phát của Giải Marathon Quốc tế TP.HCM Techcombank lần thứ 9. Khách tham quan Thảo Cầm Viên vào bằng cổng đường Nguyễn Thị Minh Khai.' },
    { type: 'canh-bao', time: '07:30', section: '07', title: 'Sáng mai 6/12: xe máy không đi làn xe máy Võ Văn Kiệt hướng về trung tâm',
      place: 'Đại lộ Võ Văn Kiệt, đoạn Cao Văn Lầu – hầm sông Sài Gòn (chiều Quận 6 cũ về Quận 1 cũ)',
      desc: 'Từ 3:15 đến khi vận động viên cự ly 42 km đi qua hết. Xe máy rẽ trái vào Cao Văn Lầu, đi Phạm Đình Hổ rồi chọn tuyến phù hợp vào trung tâm. Hôm nay 5/12 có chạy thiếu nhi buổi sáng và cự ly 5 km buổi chiều.' },
    { type: 'canh-bao', time: '07:32', section: '07', title: 'Ngày 6/12: hạn chế nút giao Trần Bạch Đằng – N12, gần đích Marathon',
      place: 'Công viên bờ sông Sài Gòn, TP. Thủ Đức',
      desc: 'Từ 2:45 đến 7:15. Muốn đến công viên: cầu Ba Son – R12 – Tố Hữu – N12, hoặc cầu Thủ Thiêm – Nguyễn Cơ Thạch – Tố Hữu – N12. Đi theo hướng dẫn của lực lượng chức năng.' },
    { type: 'phan-luong', time: '06:10', section: '03', title: 'Cách Mạng Tháng Tám một chiều đoạn Nguyễn Du – Nguyễn Thị Minh Khai',
      place: 'Cách Mạng Tháng Tám – khu vực ga Tao Đàn (thi công Metro số 2)',
      desc: 'Chỉ đi theo hướng Nguyễn Du → Nguyễn Thị Minh Khai. Hướng ngược lại: Cách Mạng Tháng Tám – Nguyễn Thị Minh Khai – Huyền Trân Công Chúa – Thủ Khoa Huân – Lê Thánh Tôn – Phạm Hồng Thái. Vào trung tâm có thể cân nhắc Võ Văn Tần, hoặc Nguyễn Trãi – Ngã sáu Phù Đổng – Lý Tự Trọng.' },
    { type: 'phan-luong', time: '06:15', section: '03', title: 'Nguyễn Thị Minh Khai một chiều đoạn Cao Thắng – Huyền Trân Công Chúa',
      place: 'Nguyễn Thị Minh Khai – gần công viên Tao Đàn',
      desc: 'Chỉ đi theo hướng Cao Thắng → Huyền Trân Công Chúa. Hướng ngược lại: Trương Định hoặc Bà Huyện Thanh Quan, qua Nguyễn Đình Chiểu hoặc Võ Văn Tần, rồi Cao Thắng – Nguyễn Thị Minh Khai.' },
    { type: 'un-tac', time: '07:48', section: '08', title: 'Giao lộ Cách Mạng Tháng Tám – Nguyễn Thị Minh Khai chậm vì rào chắn Metro số 2',
      place: 'Giao lộ Cách Mạng Tháng Tám – Nguyễn Thị Minh Khai',
      desc: 'Phóng viên Phúc Thành ghi nhận biển báo và hướng lưu thông đã thay đổi. Chú ý chiều đi, giảm tốc độ, không chuyển hướng đột ngột. Đi ngược chiều trên đường một chiều có thể bị phạt 4–6 triệu đồng (Nghị định 168/2024).' },
    { type: 'un-tac', time: '07:40', section: '04', title: 'Đông xe hướng vào sân bay qua Lăng Cha Cả, Cộng Hòa',
      place: 'Lăng Cha Cả – vòng xoay Hoàng Văn Thụ – Cộng Hòa, Trường Sơn',
      desc: 'Xe đưa đón tăng ở các hướng vào nhà ga T3. Ga quốc nội T1: ô tô cá nhân đón khách vào làn B hoặc C, không dừng ở làn A, D. Ga T3: gửi xe tại nhà xe PNA để chờ đón, không dừng trước sảnh.' },
    { type: 'canh-bao', time: '07:35', section: '04', title: 'Vòng xoay Hàng Xanh nhiều luồng xe nhập, tách làn',
      place: 'Vòng xoay Hàng Xanh, Bình Thạnh',
      desc: 'Mật độ xe đáng kể ở các hướng. Chọn làn từ sớm, tránh chuyển hướng đột ngột và làm theo hướng dẫn của lực lượng điều tiết.' },
    { type: 'un-tac', time: '07:38', section: '04', title: 'Dồn xe nút giao Nguyễn Hữu Thọ – Nguyễn Văn Linh hướng Nhà Bè về trung tâm',
      place: 'Nguyễn Hữu Thọ – Nguyễn Văn Linh, cầu Kênh Tẻ',
      desc: 'Có thể đi Lê Văn Lương – cầu Rạch Đỉa ra Nguyễn Văn Linh, hoặc đường Nguyễn Bình. Từ Quận 7 cũ về Quận 4, cân nhắc cầu Tân Thuận thay cầu Kênh Tẻ. Không dừng đỗ ở đầu cầu.' },
    { type: 'canh-bao', time: '07:25', section: '04', title: 'Cửa ngõ phía Tây: chú ý các giao lộ Kinh Dương Vương, Võ Văn Kiệt',
      place: 'Kinh Dương Vương – đại lộ Võ Văn Kiệt (Bình Tân, Quận 6 cũ)',
      desc: 'Nhiều xe tải, xe buýt chuyển hướng. Lộ trình thay thế: An Dương Vương – đường số 7 – Tên Lửa; chiều ngược lại: Hồ Học Lãm – Võ Văn Kiệt – An Dương Vương.' }
  ],

  /* ---------------- 8. Điểm nóng trên bản đồ ----------------
     Theo Bản tin sáng 5/12/2026. Tọa độ là vị trí gần đúng.
     level: 'un-tac' | 'cam-xe' | 'dong' | 'thong-thoang'
     section: mã phần trong SECTIONS – popup trên bản đồ có nút nghe đúng đoạn đó
     lat, lng: tọa độ (có thể lấy bằng cách bấm chuột phải trên Google Maps) */
  HOTSPOTS: [
    { name: 'Hẻm 294 Xô Viết Nghệ Tĩnh', road: 'Gần vòng xoay Hàng Xanh, Bình Thạnh', level: 'un-tac', section: '09', lat: 10.8032, lng: 106.7118,
      note: 'Hiện trường vụ nổ nghi do khí gas. Xe chức năng ra vào, xe qua lại phải giảm tốc.', updated: '07:52' },
    { name: 'Vòng xoay Hàng Xanh', road: 'Xô Viết Nghệ Tĩnh – Điện Biên Phủ', level: 'dong', section: '04', lat: 10.8014, lng: 106.7114,
      note: 'Nhiều luồng xe nhập, tách làn. Chọn làn từ sớm.', updated: '07:35' },
    { name: 'Nguyễn Huệ', road: 'Đoạn Lê Thánh Tôn – Tôn Đức Thắng', level: 'cam-xe', section: '06', lat: 10.7730, lng: 106.7046,
      note: 'Tạm ngưng lưu thông phục vụ Festival OCOP, đến 18:00 ngày 6/12.', updated: '06:00' },
    { name: 'Lê Lợi', road: 'Đoạn Pasteur – Đồng Khởi', level: 'cam-xe', section: '06', lat: 10.7751, lng: 106.7018,
      note: 'Tạm ngưng lưu thông phục vụ Festival OCOP, đến 18:00 ngày 6/12.', updated: '06:00' },
    { name: 'Khu vực chợ Bến Thành', road: 'Lê Lợi – Hàm Nghi', level: 'dong', section: '06', lat: 10.7725, lng: 106.6985,
      note: 'Đông xe và người đi bộ về trung tâm sáng cuối tuần.', updated: '07:45' },
    { name: 'Lê Duẩn', road: 'Đoạn Đinh Tiên Hoàng – Nguyễn Bỉnh Khiêm', level: 'cam-xe', section: '07', lat: 10.7862, lng: 106.7040,
      note: 'Cấm xe phục vụ Giải Marathon, đến 13:00 ngày 6/12.', updated: '06:05' },
    { name: 'Nguyễn Bỉnh Khiêm', road: 'Đoạn Nguyễn Thị Minh Khai – Nguyễn Hữu Cảnh', level: 'cam-xe', section: '07', lat: 10.7858, lng: 106.7065,
      note: 'Cấm xe phục vụ Giải Marathon, đến 13:00 ngày 6/12.', updated: '06:05' },
    { name: 'Cổng Thảo Cầm Viên (Nguyễn Thị Minh Khai)', road: 'Lối vào thay thế cho khách tham quan', level: 'thong-thoang', section: '07', lat: 10.7896, lng: 106.7046,
      note: 'Trong hai ngày diễn ra giải chạy, khách vào Thảo Cầm Viên bằng cổng này.', updated: '06:05' },
    { name: 'Cách Mạng Tháng Tám (ga Tao Đàn)', road: 'Đoạn Nguyễn Du – Nguyễn Thị Minh Khai', level: 'dong', section: '03', lat: 10.7730, lng: 106.6910,
      note: 'Một chiều Nguyễn Du → Nguyễn Thị Minh Khai do thi công Metro số 2.', updated: '07:20' },
    { name: 'Giao lộ CMT8 – Nguyễn Thị Minh Khai', road: 'Công trường Metro số 2', level: 'un-tac', section: '08', lat: 10.7739, lng: 106.6896,
      note: 'Rào chắn thu hẹp mặt đường, hướng lưu thông đã thay đổi.', updated: '07:48' },
    { name: 'Nguyễn Thị Minh Khai', road: 'Đoạn Cao Thắng – Huyền Trân Công Chúa', level: 'dong', section: '03', lat: 10.7712, lng: 106.6866,
      note: 'Một chiều Cao Thắng → Huyền Trân Công Chúa.', updated: '07:20' },
    { name: 'Nút giao Lăng Cha Cả', road: 'Hoàng Văn Thụ – Cộng Hòa – Trường Sơn', level: 'dong', section: '04', lat: 10.8002, lng: 106.6607,
      note: 'Xe đưa đón ra sân bay tăng, di chuyển chậm.', updated: '07:40' },
    { name: 'Đường vào nhà ga T3', road: 'Trần Quốc Hoàn, từ nút giao Lăng Cha Cả', level: 'un-tac', section: '04', lat: 10.8108, lng: 106.6543,
      note: 'Dễ ùn ứ khi xe đưa đón tăng. Người đón khách gửi xe tại nhà xe PNA.', updated: '07:40' },
    { name: 'Nhà ga quốc nội T1', road: 'Sân bay Tân Sơn Nhất', level: 'dong', section: '04', lat: 10.8138, lng: 106.6621,
      note: 'Ô tô cá nhân đón khách vào làn B hoặc C, không dừng làn A, D.', updated: '07:40' },
    { name: 'Vòng xoay Phú Lâm', road: 'Kinh Dương Vương – Hồng Bàng', level: 'dong', section: '04', lat: 10.7533, lng: 106.6335,
      note: 'Cửa ngõ phía Tây, nhiều xe tải và xe buýt chuyển hướng.', updated: '07:25' },
    { name: 'Vòng xoay An Lạc', road: 'Kinh Dương Vương – Quốc lộ 1', level: 'dong', section: '04', lat: 10.7236, lng: 106.6012,
      note: 'Có thể đi An Dương Vương – đường số 7 – Tên Lửa để tránh Kinh Dương Vương.', updated: '07:25' },
    { name: 'Võ Văn Kiệt – Cao Văn Lầu', road: 'Làn xe máy hướng về trung tâm', level: 'thong-thoang', section: '07', lat: 10.7444, lng: 106.6508,
      note: 'Hôm nay thông thoáng. Sáng mai 6/12 từ 3:15 cấm xe máy tới hầm sông Sài Gòn, rẽ Cao Văn Lầu – Phạm Đình Hổ.', updated: '07:30' },
    { name: 'Nguyễn Hữu Thọ – Nguyễn Văn Linh', road: 'Hướng Nhà Bè về trung tâm', level: 'un-tac', section: '04', lat: 10.7280, lng: 106.7006,
      note: 'Dồn xe tại nút giao. Có thể đi Lê Văn Lương – cầu Rạch Đỉa hoặc Nguyễn Bình.', updated: '07:38' },
    { name: 'Cầu Kênh Tẻ', road: 'Nguyễn Hữu Thọ', level: 'dong', section: '04', lat: 10.7525, lng: 106.7022,
      note: 'Đông xe ở đường dẫn lên cầu. Không chuyển làn đột ngột.', updated: '07:38' },
    { name: 'Cầu Tân Thuận', road: 'Huỳnh Tấn Phát – Nguyễn Tất Thành', level: 'thong-thoang', section: '04', lat: 10.7552, lng: 106.7229,
      note: 'Hướng thay thế cầu Kênh Tẻ từ Quận 7 cũ về Quận 4.', updated: '07:38' },
    { name: 'Cầu Ba Son', road: 'Tôn Đức Thắng – Thủ Thiêm', level: 'thong-thoang', section: '07', lat: 10.7804, lng: 106.7085,
      note: 'Hướng đến Công viên bờ sông Sài Gòn: R12 – Tố Hữu – N12.', updated: '07:32' },
    { name: 'Trần Bạch Đằng – N12', road: 'Công viên bờ sông Sài Gòn, TP. Thủ Đức', level: 'thong-thoang', section: '07', lat: 10.7768, lng: 106.7141,
      note: 'Ngày 6/12 hạn chế lưu thông 2:45–7:15 (đích Marathon).', updated: '07:32' }
  ],

  /* ---------------- 9. Nhóm thực hiện ----------------
     Theo bảng phân công trong kịch bản "[Radio] Final assignment". */
  TEAM: [
    { name: 'Hà Phương',   role: 'MC dẫn chương trình',      task: 'Thu âm toàn bộ phần dẫn, kiểm soát chất lượng âm thanh.' },
    { name: 'Minh Khôi',   role: 'Phóng viên hiện trường',   task: 'Kết nối và phỏng vấn tại khu vực Festival OCOP (phần 06).' },
    { name: 'Phúc Thành',  role: 'Phóng viên hiện trường',   task: 'Kết nối và phỏng vấn tại công trường Metro số 2 (phần 08).' },
    { name: 'Quỳnh Anh',   role: 'Biên kịch – Hậu cần',      task: 'Viết kịch bản, mượn micro và đặt phòng thu ở trường.' },
    { name: 'Quỳnh Hương', role: 'Biên kịch',                task: 'Viết kịch bản chương trình.' },
    { name: 'Gia Minh',    role: 'Biên kịch – Lồng tiếng',   task: 'Viết kịch bản, lồng tiếng quảng cáo Sting, thu âm vai thính giả gọi điện báo tình hình (phần 09).' },
    { name: 'Bảo Khang',   role: 'Proposal',                 task: 'Làm proposal.' },
    { name: 'Hoàn Vy',     role: 'Proposal – Lồng tiếng',    task: 'Làm proposal, lồng tiếng quảng cáo Sting.' },
    { name: 'Nhật Tiến',   role: 'Website – Dựng âm thanh',  task: 'Làm website, dựng và biên tập bản thu.' }
  ]
};
