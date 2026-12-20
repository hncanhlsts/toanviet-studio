// Hỗ trợ soạn bài: Icon, thẻ đề mục, khung hoạt động dạy học chuẩn SGK GDPT 2018 (CV 5512)
(function (root) {
  'use strict';

  // ---------------- BẢNG MÀU CHUẨN SÁCH GIÁO KHOA ----------------
  const THEMES = {
    xanhduong: { main: '#1a5fb4', bg: '#f0f6ff', border: '#7cb5f9', dark: '#0d47a1', text: '#0d3c61' },
    cam:       { main: '#d97706', bg: '#fffbeb', border: '#fcd34d', dark: '#b45309', text: '#78350f' },
    xanhla:    { main: '#16a34a', bg: '#f0fdf4', border: '#86efac', dark: '#15803d', text: '#14532d' },
    tim:       { main: '#7c3aed', bg: '#faf5ff', border: '#d8b4fe', dark: '#6d28d9', text: '#4c1d95' },
    do:        { main: '#dc2626', bg: '#fef2f2', border: '#fca5a5', dark: '#b91c1c', text: '#7f1d1d' },
    ngoc:      { main: '#0891b2', bg: '#ecfeff', border: '#67e8f9', dark: '#0e7490', text: '#164e63' },
    vang:      { main: '#ca8a04', bg: '#fefce8', border: '#fde047', dark: '#a16207', text: '#713f12' },
    xam:       { main: '#334155', bg: '#f8fafc', border: '#cbd5e1', dark: '#1e293b', text: '#0f172a' },
  };

  // ---------------- KHO BIỂU TƯỢNG VECTOR (SVG PATHS SẮC NÉT) ----------------
  // Vẽ trong viewbox 0 0 24 24
  const ICONS = {
    // Cuốn sách mở: Khái niệm, Định nghĩa, Đọc hiểu
    book: (c) => `<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5A2.5 2.5 0 0 0 6.5 22H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15zM8 6h8M8 10h6" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
    // Bóng đèn phát sáng: Định lý, Tính chất, Ý tưởng
    lightbulb: (c) => `<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-7 7c0 2.6 1.4 4.8 3.5 6h7c2.1-1.2 3.5-3.4 3.5-6a7 7 0 0 0-7-7z" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="9" r="1.5" fill="${c}"/>`,
    // Tên lửa: Khởi động, Mở đầu bài học
    rocket: (c) => `<path d="M4.5 16.5c-1.5 1.5-2 5.5-2 5.5s4-.5 5.5-2c1-1 1.5-2.5 1.5-3.5L5 12c-1 0-2.5.5-3.5 1.5zM12 15l-3-3 6-6c1.5-1.5 4.5-2 6-2 0 1.5-.5 4.5-2 6l-7 5z" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16.5" cy="7.5" r="1" fill="${c}"/>`,
    // Kính lúp: Khám phá, Tìm tòi, Ví dụ mẫu
    magnifier: (c) => `<circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="${c}" stroke-width="2.2"/><path d="M15.5 15.5L21 21" fill="none" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/>`,
    // Compa / Thước: Quy tắc, Công thức, Phương pháp
    compass: (c) => `<circle cx="12" cy="5" r="2" fill="none" stroke="${c}" stroke-width="2"/><path d="M11 7L6 21M13 7l5 14M8.5 15h7" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`,
    // Cây bút viết: Lời giải, Luyện tập, Tự luận
    pencil: (c) => `<path d="M18 2l4 4-13 13H5v-4L18 2zM15 5l4 4" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
    // Tờ giấy bài tập & bút: Bài tập, Phiếu học tập, Trắc nghiệm
    paper: (c) => `<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 2v6h6M8 13h8M8 17h5" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`,
    // Hồng tâm / Bia bắn: Mục tiêu bài học, Yêu cầu cần đạt
    target: (c) => `<circle cx="12" cy="12" r="9" fill="none" stroke="${c}" stroke-width="2"/><circle cx="12" cy="12" r="5" fill="none" stroke="${c}" stroke-width="2"/><circle cx="12" cy="12" r="1.5" fill="${c}"/>`,
    // Tam giác chấm than: Chú ý, Lưu ý, Cảnh báo sai lầm
    warning: (c) => `<path d="M10.3 3.2L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.2a2 2 0 0 0-3.4 0z" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/><path d="M12 9v4" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="16.5" r="1.2" fill="${c}"/>`,
    // Chìa khóa: Phương pháp giải, Bí quyết
    key: (c) => `<circle cx="8" cy="12" r="5" fill="none" stroke="${c}" stroke-width="2"/><path d="M13 12h8M18 12v3M21 12v2" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`,
    // Đinh ghim: Ghi nhớ, Tóm tắt trọng tâm
    pin: (c) => `<path d="M16 3l5 5-2 2-1-1-4 4v5l-2-2-4 4-1-1 4-4-2-2h5l4-4-1-1 2-2z" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="15" r="1" fill="${c}"/>`,
    // Lá cờ: Chủ đề, Chuyên đề, Bài học
    flag: (c) => `<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
    // Nhóm người thảo luận: Hoạt động nhóm
    users: (c) => `<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/><circle cx="9" cy="7" r="4" fill="none" stroke="${c}" stroke-width="2"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`,
    // Cúp vinh quang: Trò chơi, Thử thách, Vận dụng
    trophy: (c) => `<path d="M6 9H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3M18 9h3a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-3M6 3h12v7a6 6 0 0 1-12 0V3zM12 16v4M8 20h8" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
    // Dấu hỏi bo tròn: Câu hỏi, Thắc mắc
    question: (c) => `<circle cx="12" cy="12" r="9" fill="none" stroke="${c}" stroke-width="2"/><path d="M9.5 9a2.5 2.5 0 0 1 4.5 1.5c0 1.5-2 2-2 3.5" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="17" r="1.2" fill="${c}"/>`,
    // Ngôi sao: Vận dụng, Điểm sáng
    star: (c) => `<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  };

  // ---------------- DANH MỤC MẪU THẺ SOẠN BÀI SGK ----------------
  const GROUPS = [
    ['4 Hoạt động dạy học (Công văn 5512)', 'all', {
      khoidong: ['Khởi động', { ve: 'badge', kieu: 'pill', icon: 'rocket', tieuDe: 'Khởi động', so: '', mau: 'cam', noiDung: '', w: 145, h: 42 }],
      khampha:  ['Khám phá',  { ve: 'badge', kieu: 'pill', icon: 'magnifier', tieuDe: 'Khám phá', so: '1', mau: 'xanhla', noiDung: '', w: 145, h: 42 }],
      luyentap: ['Luyện tập', { ve: 'badge', kieu: 'pill', icon: 'pencil', tieuDe: 'Luyện tập', so: '1', mau: 'xanhduong', noiDung: '', w: 145, h: 42 }],
      vandung:  ['Vận dụng',  { ve: 'badge', kieu: 'pill', icon: 'star', tieuDe: 'Vận dụng', so: '1', mau: 'tim', noiDung: '', w: 145, h: 42 }],
    }],
    ['Đề mục, hoạt động như SGK Toán', 'all', {
      sgkmuc:   ['Đề mục đánh số (1 · TÊN MỤC)', { ve: 'badge', kieu: 'muc', icon: 'flag', tieuDe: 'Tên mục của bài học', so: '1', mau: 'tim', noiDung: '', w: 620, h: 40 }],
      sgkkhung: ['Khung hoạt động khám phá (HĐ1, HĐ2)', { ve: 'badge', kieu: 'khung', icon: 'magnifier', tieuDe: 'Hiệu của hai đa thức', so: '', mau: 'do', noiDung: 'Cho hai đa thức $P = 2x^2 + x - 3$ và $Q = x^2 - 4x + 1$.\nHĐ1 Tính $P - Q$ bằng cách bỏ dấu ngoặc rồi thu gọn.\nHĐ2 Tính $P - Q$ bằng cách đặt tính theo cột.', chuyi: '', coChu: 16, w: 620, h: 165 }],
      sgkhd:    ['Nhãn hoạt động HĐ', { ve: 'badge', kieu: 'tag', icon: 'pencil', tieuDe: 'HĐ', so: '1', mau: 'do', noiDung: '', w: 70, h: 30 }],
      sgklt:    ['Nhãn Luyện tập', { ve: 'badge', kieu: 'tag', icon: 'pencil', tieuDe: 'Luyện tập', so: '1', mau: 'tim', noiDung: '', w: 135, h: 32 }],
      sgkvd:    ['Nhãn Vận dụng', { ve: 'badge', kieu: 'tag', icon: 'star', tieuDe: 'Vận dụng', so: '1', mau: 'cam', noiDung: '', w: 135, h: 32 }],
    }],
    ['Khung trình bày như sách', 'all', {
      khtenbai: ['Tên bài học (số bài lớn)', { ve: 'badge', kieu: 'tenbai', icon: 'book', tieuDe: 'Phương trình quy về bậc nhất', so: '4', mau: 'tim', noiDung: '', chuyi: '', coChu: 16, w: 620, h: 70 }],
      khbaivong: ['Tên bài học (vòng tròn số bài)', { ve: 'badge', kieu: 'baivong', icon: 'book', tieuDe: 'Phép cộng và phép trừ số nguyên', so: '14', mau: 'xanhduong', noiDung: '', chuyi: '', coChu: 16, w: 620, h: 90 }],
      khbang: ['Băng LUYỆN TẬP CHUNG / BÀI TẬP', { ve: 'badge', kieu: 'bang', icon: 'pencil', tieuDe: 'Luyện tập chung', so: '', mau: 'xanhla', noiDung: '', chuyi: '', coChu: 16, w: 620, h: 54 }],
      khmuctieu: ['Bảng thuật ngữ | kiến thức, kĩ năng', { ve: 'badge', kieu: 'haicot', icon: 'target', tieuDe: 'Thuật ngữ|Kiến thức, kĩ năng', so: '', mau: 'cam', noiDung: '• Phương trình tích\n• Phương trình chứa ẩn ở mẫu', chuyi: '• Giải phương trình tích dạng $(ax+b)(cx+d)=0$.\n• Giải phương trình chứa ẩn ở mẫu quy về bậc nhất.', coChu: 16, w: 620, h: 150 }],
      khvidu: ['Khung Ví dụ (viền chấm, có Giải)', { ve: 'badge', kieu: 'vidu', icon: 'magnifier', tieuDe: 'Ví dụ', so: '1', mau: 'cam', noiDung: 'Giải phương trình $(2x+1)(3x-1)=0$.\nGiải\nTa có $2x+1=0$ hoặc $3x-1=0$.\nVậy $x=-\\dfrac{1}{2}$ hoặc $x=\\dfrac{1}{3}$.', chuyi: '', coChu: 16, w: 620, h: 175 }],
      khquytac: ['Khung quy tắc nền màu', { ve: 'badge', kieu: 'nen', icon: 'compass', tieuDe: '', so: '', mau: 'cam', noiDung: 'Để giải phương trình tích $(ax+b)(cx+d)=0$, ta giải hai phương trình $ax+b=0$ và $cx+d=0$, rồi lấy tất cả các nghiệm.', chuyi: '', coChu: 16, w: 620, h: 90 }],
      khkienthuc: ['Khung kiến thức viền tròn có biểu tượng', { ve: 'badge', kieu: 'tron', icon: 'lightbulb', tieuDe: '', so: '', mau: 'xanhduong', noiDung: 'Tổng ba góc trong một tam giác bằng $180^\\circ$.', chuyi: '', coChu: 16, w: 620, h: 90 }],
      khbaitoan: ['Khung Bài toán', { ve: 'badge', kieu: 'baitoan', icon: 'question', tieuDe: 'Bài toán', so: '', mau: 'do', noiDung: 'Một mảnh vườn hình chữ nhật có chu vi $52$ m. Tính kích thước mảnh vườn, biết chiều dài hơn chiều rộng $4$ m.', chuyi: '', coChu: 16, w: 620, h: 110 }],
      khtinhchat: ['Khung tính chất đánh số ❶ ❷', { ve: 'badge', kieu: 'soto', icon: 'key', tieuDe: 'Tính chất', so: '', mau: 'xanhla', noiDung: 'Nếu $a<b$ thì $a+c<b+c$.\nNếu $a<b$ và $c>0$ thì $ac<bc$.\nNếu $a<b$ và $c<0$ thì $ac>bc$.', chuyi: '', coChu: 16, w: 620, h: 140 }],
      khbongbong: ['Bong bóng lời thoại', { ve: 'badge', kieu: 'bong', icon: 'users', tieuDe: '', so: '', mau: 'ngoc', noiDung: 'Theo bạn, có thể chia cả hai vế cho $x$ được không?', chuyi: '', coChu: 16, w: 260, h: 100 }],
      khhoi: ['Câu hỏi ? (gợi suy nghĩ)', { ve: 'badge', kieu: 'hoi', icon: 'question', tieuDe: '', so: '', mau: 'tim', noiDung: 'Nhận xét gì về nghiệm của hai phương trình trên?', chuyi: '', coChu: 16, w: 620, h: 48 }],
      khtranhluan: ['Tranh luận / Thử thách nhỏ / Chú ý', { ve: 'badge', kieu: 'nhanhop', icon: 'users', tieuDe: 'Tranh luận', so: '', mau: 'cam', noiDung: 'Vuông nói: "$x^2=9$ thì $x=3$". Em có đồng ý không? Vì sao?', chuyi: '', coChu: 16, w: 620, h: 95 }],
      khbaitap: ['Lưới bài tập hai cột (số bài màu đỏ)', { ve: 'badge', kieu: 'baitap2', icon: 'paper', tieuDe: 'Bài tập', so: '', mau: 'do', noiDung: '2.1. Giải phương trình $x(x-2)=0$.\n2.2. Giải phương trình $(x+1)(2x-3)=0$.\n2.3. Giải phương trình $x^2-4=0$.\n2.4. Giải phương trình $\\dfrac{2}{x+1}=1$.', chuyi: '', coChu: 16, w: 620, h: 150 }],
    }],
    ['Cấu trúc bài giảng & Chuyên đề', 'all', {
      chude:   ['Chủ đề',            { ve: 'badge', kieu: 'ribbon', icon: 'flag', tieuDe: 'Chủ đề', so: '1', mau: 'xanhduong', noiDung: '', w: 160, h: 44 }],
      bai:     ['Bài học',           { ve: 'badge', kieu: 'ribbon', icon: 'book', tieuDe: 'Bài', so: '1', mau: 'ngoc', noiDung: '', w: 140, h: 44 }],
      muctieu: ['Mục tiêu bài học',  { ve: 'badge', kieu: 'pill', icon: 'target', tieuDe: 'Mục tiêu', so: '', mau: 'xanhduong', noiDung: '', w: 135, h: 42 }],
    }],
    ['Đơn vị lý thuyết SGK', 'all', {
      khainiem: ['Khái niệm / Định nghĩa', { ve: 'badge', kieu: 'box', icon: 'book', tieuDe: 'Định nghĩa', so: '', mau: 'xanhduong', noiDung: 'Cho tam giác $ABC$ vuông tại $A$. Cạnh huyền là $BC$, hai cạnh góc vuông là $AB$ và $AC$.', chuyi: '', coChu: 15, w: 380, h: 120 }],
      dinhly:   ['Định lý / Tính chất',     { ve: 'badge', kieu: 'box', icon: 'lightbulb', tieuDe: 'Định lý', so: '1', mau: 'cam', noiDung: 'Trong một tam giác vuông, bình phương của cạnh huyền bằng tổng các bình phương của hai cạnh góc vuông:\n$$a^2 = b^2 + c^2$$', chuyi: 'Định lý này còn được gọi là Định lý Pythagore.', coChu: 15, w: 380, h: 165 }],
      quytac:   ['Quy tắc / Công thức',    { ve: 'badge', kieu: 'box', icon: 'compass', tieuDe: 'Quy tắc', so: '', mau: 'ngoc', noiDung: 'Muốn nhân hai luỹ thừa cùng cơ số, ta giữ nguyên cơ số và cộng các số mũ:\n$$a^m \\cdot a^n = a^{m+n}\\quad (a \\ne 0)$$', chuyi: 'Quy ước: $a^0 = 1$ với mọi $a \\ne 0$.', coChu: 15, w: 380, h: 165 }],
      chuy:     ['Chú ý / Lưu ý',          { ve: 'badge', kieu: 'pill', icon: 'warning', tieuDe: 'Chú ý', so: '', mau: 'do', noiDung: '', chuyi: '', w: 125, h: 42 }],
      ghinho:   ['Ghi nhớ / Trọng tâm',     { ve: 'badge', kieu: 'box', icon: 'pin', tieuDe: 'Ghi nhớ', so: '', mau: 'vang', noiDung: 'Phương trình bậc hai $ax^2 + bx + c = 0\\ (a \\ne 0)$ có biệt thức:\n$$\\Delta = b^2 - 4ac$$', chuyi: 'Nếu $\\Delta > 0$: 2 nghiệm phân biệt; $\\Delta = 0$: nghiệm kép; $\\Delta < 0$: vô nghiệm.', coChu: 15, w: 380, h: 165 }],
    }],
    ['Thực hành, Bài tập & Đề thi', 'all', {
      vidu:     ['Ví dụ mẫu',        { ve: 'badge', kieu: 'pill', icon: 'magnifier', tieuDe: 'Ví dụ', so: '1', mau: 'xanhla', noiDung: '', chuyi: '', w: 125, h: 42 }],
      cau:      ['Câu hỏi (Câu 1, Câu 2...)', { ve: 'badge', kieu: 'pill', icon: 'question', tieuDe: 'Câu', so: '1', mau: 'xanhduong', noiDung: '', chuyi: '', w: 120, h: 42 }],
      baitap:   ['Bài tập (Bài 1, Bài 2...)', { ve: 'badge', kieu: 'pill', icon: 'paper', tieuDe: 'Bài', so: '1', mau: 'xanhduong', noiDung: '', chuyi: '', w: 120, h: 42 }],
      hoatdong: ['Hoạt động nhóm / Thảo luận', { ve: 'badge', kieu: 'pill', icon: 'users', tieuDe: 'Hoạt động nhóm', so: '', mau: 'tim', noiDung: '', chuyi: '', w: 175, h: 42 }],
      trochoi:  ['Trò chơi / Thử thách', { ve: 'badge', kieu: 'pill', icon: 'trophy', tieuDe: 'Thử thách', so: '', mau: 'cam', noiDung: '', chuyi: '', w: 145, h: 42 }],
    }],
    ['Hướng dẫn & Lời giải', 'all', {
      loigiai:    ['Lời giải',          { ve: 'badge', kieu: 'pill', icon: 'pencil', tieuDe: 'Lời giải', so: '', mau: 'xanhla', noiDung: '', chuyi: '', w: 130, h: 42 }],
      phuongphap: ['Phương pháp giải',  { ve: 'badge', kieu: 'box', icon: 'key', tieuDe: 'Phương pháp', so: '', mau: 'cam', noiDung: 'Bước 1: Tìm tập xác định của phương trình.\nBước 2: Biến đổi về dạng cơ bản $f(x) = g(x)$.\nBước 3: Giải và đối chiếu điều kiện.', chuyi: 'Luôn luôn kiểm tra điều kiện trước khi kết luận nghiệm.', coChu: 15, w: 380, h: 165 }],
    }],
  ];

  // nội dung mẫu thay cho bản cấp trên khi chèn ở môn Tiểu học
  const TIEUHOC = {
    sgkmuc: { tieuDe: 'Khám phá' },
    sgkkhung: { tieuDe: 'Gộp hai nhóm đồ vật', noiDung: 'Mai có 8 cái kẹo, Nam có 5 cái kẹo.\nHĐ1 Lấy que tính thay cho số kẹo của mỗi bạn.\nHĐ2 Gộp lại rồi đếm: $8 + 5 = ?$', h: 165 },
    khainiem: { tieuDe: 'Ghi nhớ', noiDung: 'Trung điểm của đoạn thẳng là điểm ở giữa và chia đoạn thẳng thành hai phần bằng nhau.' },
    dinhly: { tieuDe: 'Tính chất', so: '', noiDung: 'Đổi chỗ các số hạng trong một tổng thì tổng không đổi:\n$$a + b = b + a$$', chuyi: 'Ví dụ: $3 + 5 = 5 + 3$.' },
    quytac: { h: 195, noiDung: 'Muốn tính diện tích hình chữ nhật, ta lấy chiều dài nhân với chiều rộng:\n$$S = a \\times b$$', chuyi: 'Chiều dài và chiều rộng phải cùng đơn vị đo.' },
    ghinho: { noiDung: 'Biểu thức có cộng, trừ, nhân, chia: làm nhân, chia trước; cộng, trừ sau.', chuyi: 'Có dấu ngoặc thì làm trong ngoặc trước.' },
    phuongphap: { tieuDe: 'Các bước giải', noiDung: 'Bước 1: Đọc đề, tóm tắt bài toán.\nBước 2: Tìm phép tính phù hợp.\nBước 3: Viết bài giải và đáp số.', chuyi: 'Nhớ ghi đơn vị.' },
    khtenbai: { so: '25', tieuDe: 'Điểm, đoạn thẳng, đường thẳng' },
    khbaivong: { so: '7', tieuDe: 'Phép cộng qua 10 trong phạm vi 20' },
    khmuctieu: { tieuDe: 'Từ cần nhớ|Em học được gì', noiDung: '• Điểm\n• Đoạn thẳng', chuyi: '• Nhận biết điểm, đoạn thẳng.\n• Đọc tên đoạn thẳng.' },
    khvidu: { noiDung: 'Lan có 15 quyển vở, mẹ cho thêm 7 quyển. Hỏi Lan có bao nhiêu quyển vở?\nGiải\nSố quyển vở Lan có là:\n$15 + 7 = 22$ (quyển)\nĐáp số: 22 quyển vở.', h: 200 },
    khquytac: { noiDung: 'Muốn tính chu vi hình vuông, ta lấy độ dài một cạnh nhân với 4.' },
    khkienthuc: { noiDung: 'Một giờ có 60 phút. Một ngày có 24 giờ.' },
    khbaitoan: { noiDung: 'Một sợi dây dài 36 cm được cắt thành 4 đoạn bằng nhau. Hỏi mỗi đoạn dài bao nhiêu xăng-ti-mét?' },
    khtinhchat: { tieuDe: 'Em cần nhớ', noiDung: 'Số nào cộng với 0 cũng bằng chính số đó.\nSố nào nhân với 1 cũng bằng chính số đó.\nSố nào nhân với 0 cũng bằng 0.' },
    khbongbong: { noiDung: 'Theo bạn, làm thế nào để tính nhẩm $9 + 6$ thật nhanh?' },
    khhoi: { noiDung: 'Em thấy đồ vật nào có dạng hình tròn?' },
    khtranhluan: { tieuDe: 'Thử thách nhỏ', noiDung: 'Dùng 6 que tính, em xếp được mấy hình tam giác bằng nhau?' },
    khbaitap: { noiDung: '1. Tính nhẩm: $7 + 8$\n2. Tính: $43 + 29$\n3. Tính: $62 - 27$\n4. Đặt tính: $25 + 46$' },
  };
  const KINDS = {}, MON = {};
  GROUPS.forEach((g) => {
    for (const k in g[2]) {
      KINDS[k] = g[2][k];
      MON[k] = g[1];
    }
  });

  // ---------------- THUỘC TÍNH CHỈNH SỬA Ở KHUNG PHẢI ----------------
  const FIELDS = {
    badge: [
      ['tieuDe', 'Tiêu đề thẻ (vd: Định nghĩa, Định lý, Khởi động...)'],
      ['so', 'Số thứ tự (để trống nếu không có số)'],
      ['kieu', 'Kiểu dáng hiển thị', 'sel', {
        pill: 'Thẻ viên thuốc (Pill Badge)',
        ribbon: 'Thẻ ruy băng vạt cờ (Ribbon)',
        box: 'Khung kiến thức SGK (có viền trái & nội dung)',
        icon: 'Icon độc lập (kèm vòng tròn)',
        muc: 'Đề mục đánh số như SGK',
        tag: 'Nhãn đặc (HĐ, Luyện tập…)',
        khung: 'Khung hoạt động viền chấm',
        tenbai: 'Tên bài học (số bài lớn)', baivong: 'Tên bài học (vòng tròn)', bang: 'Băng tiêu đề', haicot: 'Bảng hai cột', vidu: 'Khung Ví dụ',
        nen: 'Khung nền màu', tron: 'Khung viền tròn', baitoan: 'Khung Bài toán', soto: 'Khung tính chất đánh số', bong: 'Bong bóng lời thoại',
        hoi: 'Câu hỏi ?', nhanhop: 'Khung có nhãn', baitap2: 'Lưới bài tập',
      }],
      ['mau', 'Màu nhận diện SGK', 'sel', {
        xanhduong: 'Xanh dương (Kết Nối Tri Thức)',
        cam: 'Vàng cam (Cánh Diều)',
        xanhla: 'Xanh lá cây (Khám phá / Luyện tập)',
        tim: 'Tím hoa cà (Vận dụng / Chuyên đề)',
        do: 'Đỏ gạch (Chú ý / Cảnh báo)',
        ngoc: 'Xanh ngọc (Chân Trời Sáng Tạo)',
        vang: 'Vàng nắng (Ghi nhớ / Trọng tâm)',
        xam: 'Đơn sắc (Bản in đen trắng)',
      }],
      ['icon', 'Biểu tượng (Icon)', 'sel', {
        book: '📖 Cuốn sách (Khái niệm, Định nghĩa)',
        lightbulb: '💡 Bóng đèn (Định lý, Tính chất)',
        rocket: '🚀 Tên lửa (Khởi động, Mở đầu)',
        magnifier: '🔍 Kính lúp (Khám phá, Ví dụ)',
        compass: '📐 Thước êke (Quy tắc, Công thức)',
        pencil: '✏️ Cây bút (Lời giải, Luyện tập)',
        paper: '📝 Tờ giấy bút (Bài tập, Phiếu học)',
        target: '🎯 Bia bắn (Mục tiêu bài học)',
        warning: '⚠️ Tam giác chấm than (Chú ý)',
        key: '🔑 Chìa khóa (Phương pháp giải)',
        pin: '📌 Đinh ghim (Ghi nhớ, Tóm tắt)',
        flag: '🚩 Lá cờ (Chủ đề, Chuyên đề)',
        users: '👥 Nhóm người (Hoạt động nhóm)',
        trophy: '🏆 Cúp vàng (Trò chơi, Thử thách)',
        question: '❓ Dấu hỏi (Câu hỏi)',
        star: '⭐ Ngôi sao (Vận dụng)',
      }],
      ['noiDung', 'Nội dung kiến thức (gõ công thức giữa $...$ hoặc $$...$$)', 'area'],
      ['chuyi', 'Chú ý / Lưu ý / Nhận xét (tùy chọn, gõ công thức giữa $...$)', 'area'],
      ['coChu', 'Cỡ chữ nội dung (px)', 'num'],
      ['dam', 'Chữ tiêu đề in đậm', 'chk'],
    ],
  };

  const HELP = {
    badge: '<b>Thẻ đề mục & Icon bài học chuẩn SGK GDPT 2018</b>: Hỗ trợ gõ công thức toán học giữa hai dấu <code>$...$</code> (trong dòng) hoặc <code>$$...$$</code> (dòng riêng căn giữa), chèn phần <b>Chú ý / Lưu ý</b> trang nhã và đồng bộ màu sắc chuẩn SGK.',
  };

  // kiểu có phần nội dung gõ được (nhấp đúp để sửa)
  const coNoiDung = (kieu) => /^(box|khung|haicot|vidu|nen|tron|baitoan|soto|bong|hoi|nhanhop|baitap2)$/.test(kieu);
  const fieldUse = (o, k) => {
    if (k === 'noiDung' || k === 'coChu') return coNoiDung(o.kieu);
    if (k === 'chuyi') return /^(box|khung|haicot)$/.test(o.kieu);
    return true;
  };
  const fieldLabel = (o, k, d) => {
    if (o.kieu === 'haicot') return k === 'noiDung' ? 'Cột trái (mỗi dòng một ý)' : k === 'chuyi' ? 'Cột phải (mỗi dòng một ý)' : k === 'tieuDe' ? 'Hai tên cột, cách nhau dấu |' : d;
    if (o.kieu === 'baitap2' && k === 'noiDung') return 'Mỗi dòng một bài, mở đầu bằng số (vd: 2.1. …)';
    if (o.kieu === 'vidu' && k === 'noiDung') return 'Đề bài, dòng "Giải", rồi lời giải';
    return d;
  };

  // ---------------- HÀM ĐỊNH DẠNG CÔNG THỨC TOÁN HỌC ----------------
  function formatMathHtml(str, texFn) {
    if (!str) return '';
    const lines = String(str).split(/\r?\n/);
    const getTex = (expr, inline) => {
      if (texFn) return texFn(expr, inline);
      if (typeof window !== 'undefined' && typeof window.tex === 'function') return window.tex(expr, inline);
      if (typeof MathLive !== 'undefined' && MathLive.convertLatexToMarkup) {
        try { return MathLive.convertLatexToMarkup(expr, { defaultMode: inline ? 'inline-math' : 'math' }); } catch (_) {}
      }
      return '<span class="tex-raw">' + String(expr).replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</span>';
    };

    const outLines = lines.map((line) => {
      const trimmed = line.trim();
      // Toàn bộ dòng là công thức display $$...$$
      const mDisp = trimmed.match(/^\$\$([\s\S]+?)\$\$$/);
      if (mDisp) {
        return `<div class="sb-disp-fx ifx disp" data-tex="${encodeURIComponent(mDisp[1])}" title="Nhấp đúp để sửa công thức" style="display:block;width:100%;text-align:center;margin:8px 0;clear:both;">${getTex(mDisp[1], false)}</div>`;
      }
      // Tách $...$ và $$...$$ trong dòng
      let out = '', last = 0;
      const rx = /\$\$([\s\S]+?)\$\$|\$([^$]*)\$/g;
      let m;
      while ((m = rx.exec(line))) {
        if (m.index > last) out += line.slice(last, m.index).replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const isD = m[1] !== undefined;
        const code = isD ? m[1] : m[2];
        if (isD) {
          out += `<div class="sb-disp-fx ifx disp" data-tex="${encodeURIComponent(code)}" title="Nhấp đúp để sửa công thức" style="display:block;width:100%;text-align:center;margin:8px 0;clear:both;">${getTex(code, false)}</div>`;
        } else {
          out += `<span class="ifx" data-tex="${encodeURIComponent(code)}" title="Nhấp đúp để sửa công thức">${getTex(code, true)}</span>`;
        }
        last = m.index + m[0].length;
      }
      if (last < line.length) out += line.slice(last).replace(/</g, '&lt;').replace(/>/g, '&gt;');
      return out;
    });

    return outLines.join('<br>');
  }

  // ---------------- HÀM VẼ (RENDER SVG & HTML) ----------------
  // bề rộng thật của dòng chữ (đo bằng canvas; ngoài trình duyệt thì ước lượng)
  let cv = null;
  function doRong(s, fs, dam) {
    try {
      if (!cv && typeof document !== 'undefined') cv = document.createElement('canvas').getContext('2d');
      if (cv) { cv.font = (dam ? '700 ' : '600 ') + fs + 'px "Segoe UI", Roboto, sans-serif'; return cv.measureText(s).width; }
    } catch (e) { /* bỏ qua */ }
    return String(s).length * fs * 0.6;
  }
  function render(o, w, h, opt) {
    const W = Math.max(40, w || o.w || 140);
    const H = Math.max(28, h || o.h || 42);
    const th = THEMES[o.mau] || THEMES.xanhduong;
    const kieu = o.kieu || 'pill';
    const iconKey = o.icon || 'book';
    const drawIcon = ICONS[iconKey] || ICONS.book;
    const tieuDe = (o.tieuDe || '').trim();
    const so = (o.so || '').trim();
    const textStr = tieuDe + (so ? ' ' + so : '');
    const isBold = o.dam !== false;
    const errors = [];
    const labels = [];
    let svg = '';
    let html = '';

    // 1. KIỂU VIÊN THUỐC (PILL BADGE) - Rất trang nhã, chuẩn mực
    if (kieu === 'pill') {
      const r = Math.min(H / 2, 22);
      svg += `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="${r}" fill="${th.bg}" stroke="${th.border}" stroke-width="1.6"/>`;
      const iconPad = 4;
      const iconDiam = H - iconPad * 2;
      const iconRadius = iconDiam / 2;
      const iconCX = iconPad + iconRadius;
      const iconCY = H / 2;
      svg += `<circle cx="${iconCX}" cy="${iconCY}" r="${iconRadius}" fill="#ffffff" stroke="${th.border}" stroke-width="1.2"/>`;
      const scaleIcon = (iconDiam * 0.6) / 24;
      const tx = iconCX - 12 * scaleIcon;
      const ty = iconCY - 12 * scaleIcon;
      svg += `<g transform="translate(${tx}, ${ty}) scale(${scaleIcon})">${drawIcon(th.main)}</g>`;
      let fontSize = Math.max(12, Math.min(18, Math.round(H * 0.42)));
      const textX = iconCX + iconRadius + 8;
      // chữ dài hơn chỗ trống trong thẻ (vd "Hoạt động nhóm"): thu nhỏ cỡ chữ cho vừa, không tràn ra ngoài viền
      const conCho = W - textX - Math.max(10, r * 0.6);
      const rong = doRong(textStr, fontSize, isBold);
      if (rong > conCho && rong > 0) fontSize = Math.max(9, Math.floor(fontSize * conCho / rong * 10) / 10);
      const textY = H / 2 + fontSize * 0.36;
      svg += `<text x="${textX}" y="${textY}" font-family="Segoe UI, -apple-system, Roboto, sans-serif" font-size="${fontSize}" font-weight="${isBold ? '700' : '600'}" fill="${th.text}">${textStr}</text>`;
    }

    // 2. KIỂU RUY BĂNG VẠT CỜ (RIBBON BANNER) - Thích hợp cho Chủ đề, Bài học
    else if (kieu === 'ribbon') {
      const r = 6;
      const vCut = 12;
      const p = `M 1,1 L ${W - vCut},1 L ${W - 2},${H / 2} L ${W - vCut},${H - 1} L 1,${H - 1} Z`;
      svg += `<path d="${p}" fill="${th.main}" stroke="${th.dark}" stroke-width="1.2"/>`;
      svg += `<path d="M 5,1 L 1,${H / 2} L 5,${H - 1}" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.4"/>`;
      const iconDiam = H - 12;
      const iconCX = 10 + iconDiam / 2;
      const iconCY = H / 2;
      svg += `<circle cx="${iconCX}" cy="${iconCY}" r="${iconDiam / 2}" fill="#ffffff"/>`;
      const scaleIcon = (iconDiam * 0.65) / 24;
      svg += `<g transform="translate(${iconCX - 12 * scaleIcon}, ${iconCY - 12 * scaleIcon}) scale(${scaleIcon})">${drawIcon(th.main)}</g>`;
      const fontSize = Math.max(12, Math.min(18, Math.round(H * 0.4)));
      const textX = iconCX + iconDiam / 2 + 8;
      const textY = H / 2 + fontSize * 0.36;
      svg += `<text x="${textX}" y="${textY}" font-family="Segoe UI, -apple-system, Roboto, sans-serif" font-size="${fontSize}" font-weight="${isBold ? '700' : '600'}" fill="#ffffff" letter-spacing="0.3">${textStr.toUpperCase()}</text>`;
    }

    // 3. KIỂU KHUNG KIẾN THỨC SGK (CALLOUT BOX WITH ACCENT BAR)
    else if (kieu === 'box') {
      const r = 8;
      const accentW = 6;
      svg += `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="${r}" fill="${th.bg}" stroke="${th.border}" stroke-width="1.2"/>`;
      svg += `<path d="M 1,${r} Q 1,1 ${r},1 L ${accentW + 1},1 L ${accentW + 1},${H - 1} L ${r},${H - 1} Q 1,${H - 1} 1,${H - r} Z" fill="${th.main}"/>`;
      const headerY = 24;
      const scaleIcon = 0.85;
      svg += `<g transform="translate(${accentW + 10}, ${headerY - 17}) scale(${scaleIcon})">${drawIcon(th.main)}</g>`;
      svg += `<text x="${accentW + 36}" y="${headerY}" font-family="Segoe UI, -apple-system, Roboto, sans-serif" font-size="15" font-weight="700" fill="${th.dark}">${textStr}</text>`;
      svg += `<line x1="${accentW + 8}" y1="35" x2="${W - 14}" y2="35" stroke="${th.border}" stroke-width="1" stroke-dasharray="3 3"/>`;

      // HTML Overlay cho nội dung văn bản + công thức toán học + chú ý
      const texFn = opt && opt.tex;
      const fs = o.coChu || 15;
      const bodyHtml = formatMathHtml(o.noiDung || '', texFn);
      const chuyiHtml = o.chuyi ? formatMathHtml(o.chuyi, texFn) : '';

      html = `<div class="sb-body" style="position:absolute;left:${accentW + 14}px;top:42px;right:14px;bottom:10px;overflow-y:auto;pointer-events:auto;user-select:text;font-family:'Times New Roman',Cambria,serif;font-size:${fs}px;line-height:1.55;color:${th.text};">` +
        `<div class="sb-noidung">${bodyHtml}</div>` +
        (chuyiHtml ? `<div class="sb-chuyi" style="margin-top:8px;padding:5px 10px;background:${th.border}33;border-left:3.5px solid ${th.main};border-radius:4px;font-size:${Math.max(12, fs - 1.5)}px;color:${th.dark};line-height:1.45;"><span style="font-weight:700;margin-right:5px;">⚠️ Chú ý:</span><span>${chuyiHtml}</span></div>` : '') +
        `</div>`;
    }

    // đề mục đánh số như SGK: ô số màu đậm, tên mục viết hoa trên dải màu nhạt
    else if (kieu === 'muc') {
      const fs = Math.round(H * 0.46), oso = so ? H : 0, chu = tieuDe.toUpperCase();
      svg += `<rect x="${oso}" y="3" width="${W - oso}" height="${H - 6}" fill="${th.bg}"/>`;
      if (so) svg += `<path d="M2,6Q2,1 8,1H${oso - 2}V${H - 8}L2,${H - 1}Z" fill="${th.main}"/><text x="${oso / 2}" y="${H / 2 + fs * 0.36}" text-anchor="middle" font-family="Segoe UI, Roboto, sans-serif" font-size="${fs + 2}" font-weight="800" fill="#ffffff">${so}</text>`;
      const rong = doRong(chu, fs, true), cho = W - oso - 24;
      svg += `<text x="${oso + 12}" y="${H / 2 + fs * 0.36}" font-family="Segoe UI, Roboto, sans-serif" font-size="${rong > cho ? Math.max(10, fs * cho / rong) : fs}" font-weight="800" fill="${th.dark}">${chu}</text>`;
    }
    // nhãn đặc: HĐ1, Luyện tập 2…
    else if (kieu === 'tag') {
      const nhan = /^HĐ$/i.test(tieuDe) ? tieuDe + so : textStr, rong = doRong(nhan, 16, true), fs = Math.min(Math.round(H * 0.55), rong ? 16 * (W - 14) / rong : 16);
      svg += `<path d="M1,1H${W - H * 0.35}Q${W - 1},1 ${W - 1},${H * 0.4}V${H - 1}H1Z" fill="${th.main}"/><text x="${W / 2}" y="${H / 2 + fs * 0.36}" text-anchor="middle" font-family="Segoe UI, Roboto, sans-serif" font-size="${fs}" font-weight="800" fill="#ffffff">${nhan}</text>`;
    }
    // khung hoạt động: viền chấm, vạch chấm tròn bên trái; dòng mở đầu bằng "HĐ1 " thành nhãn
    else if (kieu === 'khung') {
      svg += `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" fill="none" stroke="${THEMES.tim.border}" stroke-width="1.4" stroke-dasharray="4 4"/>`;
      svg += `<line x1="14" y1="12" x2="14" y2="${H - 10}" stroke="${th.main}" stroke-width="7" stroke-linecap="round" stroke-dasharray="0 9"/>`;
      svg += `<g transform="translate(26, 8)">${drawIcon(th.main)}</g><text x="58" y="26" font-family="Segoe UI, Roboto, sans-serif" font-size="16" font-weight="800" fill="#111111">${textStr}</text>`;
      const texFn = opt && opt.tex, fs = o.coChu || 16;
      const dong = String(o.noiDung || '').split(/\r?\n/).map((d) => {
        const m = d.match(/^\s*(HĐ\s?\d*)\s+(.*)$/);
        if (!m) return `<div>${formatMathHtml(d, texFn) || '&nbsp;'}</div>`;
        return `<div style="display:flex;gap:8px;align-items:flex-start"><span style="background:${th.main};color:#fff;font-weight:800;border-radius:0 8px 0 0;padding:0 6px;font-size:${fs - 1}px;margin-left:-22px;flex:none">${m[1]}</span><span>${formatMathHtml(m[2], texFn)}</span></div>`;
      }).join('');
      html = `<div class="sb-body" style="position:absolute;left:40px;top:36px;right:14px;bottom:6px;overflow-y:auto;pointer-events:auto;user-select:text;font-family:'Segoe UI',Roboto,sans-serif;font-size:${fs}px;line-height:1.6;color:#111111;"><div class="sb-noidung">${dong}</div></div>`;
    }

    // ---------- khung trình bày như sách ----------
    else if (/^(tenbai|baivong|bang)$/.test(kieu) || coNoiDung(kieu)) {
      const texFn = opt && opt.tex, fs = o.coChu || 16, font = "font-family:'Segoe UI',Roboto,sans-serif;";
      const thoat = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const chu = (x, y, t, co, mau, giua, rong) => { const r = doRong(t, co, true), f = rong && r > rong ? Math.max(9, co * rong / r) : co; svg += `<text x="${x}" y="${y}" ${giua ? 'text-anchor="middle" ' : ''}font-family="Segoe UI, Roboto, sans-serif" font-size="${f}" font-weight="800" fill="${mau}">${thoat(t)}</text>`; };
      const hinh = (x, y, c, co) => { svg += `<g transform="translate(${x}, ${y}) scale(${co || 1})">${drawIcon(c)}</g>`; };
      const dong = () => String(o.noiDung || '').split(/\r?\n/);
      const toan = (t) => formatMathHtml(t, texFn) || '&nbsp;';
      const than = (x, y, phai, duoi, inner, them) => { html = `<div class="sb-body" style="position:absolute;left:${x}px;top:${y}px;right:${phai}px;bottom:${duoi}px;overflow-y:auto;pointer-events:auto;user-select:text;${font}font-size:${fs}px;line-height:1.6;color:#111111;${them || ''}"><div class="sb-noidung">${inner}</div></div>`; };
      const thuong = () => dong().map((d) => `<div>${toan(d)}</div>`).join('');
      if (kieu === 'tenbai') {
        const o1 = H * 1.05;
        svg += `<rect x="${o1}" y="${H * 0.16}" width="${W - o1 - 1}" height="${H * 0.68}" fill="${th.bg}"/><path d="M2,2H${o1}V${H - 2}L${o1 / 2 + 1},${H - 12}L2,${H - 2}Z" fill="${th.main}"/>`;
        chu(o1 / 2 + 1, H * 0.24, 'Bài', H * 0.17, '#ffffff', true); chu(o1 / 2 + 1, H * 0.66, so, H * 0.42, '#ffffff', true);
        chu(o1 + 14, H * 0.5 + H * 0.11, tieuDe.toUpperCase(), H * 0.3, th.dark, false, W - o1 - 24);
      } else if (kieu === 'baivong') {
        const r = H / 2 - 3, cx = r + 3;
        svg += `<rect x="${cx}" y="${H * 0.22}" width="${W - cx - 2}" height="${H * 0.56}" rx="8" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.6"/><rect x="${cx}" y="${H * 0.78 + 3}" width="${(W - cx) * 0.55}" height="4" rx="2" fill="${th.main}"/><circle cx="${cx}" cy="${H / 2}" r="${r}" fill="${th.main}" stroke="#ffffff" stroke-width="3"/>`;
        chu(cx, H * 0.38, 'BÀI', H * 0.15, '#ffffff', true); chu(cx, H * 0.72, so, H * 0.34, '#ffffff', true);
        chu(cx + r + 14, H * 0.5 + H * 0.085, tieuDe.toUpperCase(), H * 0.24, th.dark, false, W - cx - r - 26);
      } else if (kieu === 'bang') {
        const t = (tieuDe + (so ? ' ' + so : '')).toUpperCase(), co = H * 0.4, r = Math.min(doRong(t, co, true) + 60, W - 80);
        svg += `<rect x="1" y="${H * 0.42}" width="${W - 2}" height="${H * 0.16}" fill="${th.border}" opacity="0.55"/><rect x="${(W - r) / 2}" y="3" width="${r}" height="${H - 6}" rx="${(H - 6) / 2}" fill="${th.main}"/>`;
        [(W - r) / 2 - 18, (W + r) / 2 + 18].forEach((x, i) => { svg += `<circle cx="${x}" cy="${H / 2}" r="9" fill="${th.main}"/><circle cx="${x + (i ? 18 : -18)}" cy="${H / 2}" r="5" fill="${th.border}"/>`; });
        chu(W / 2, H / 2 + co * 0.36, t, co, '#ffffff', true, r - 36);
      } else if (kieu === 'haicot') {
        const g = Math.round(W * 0.34), ten = tieuDe.split('|');
        svg += `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="8" fill="none" stroke="${th.main}" stroke-width="1.4"/><path d="M1,9Q1,1 9,1H${W - 9}Q${W - 1},1 ${W - 1},9V34H1Z" fill="${th.bg}"/><line x1="1" y1="34" x2="${W - 1}" y2="34" stroke="${th.main}"/><line x1="${g}" y1="1" x2="${g}" y2="${H - 1}" stroke="${th.main}"/>`;
        chu(g / 2, 23, (ten[0] || '').trim(), 15, th.dark, true, g - 12); chu((g + W) / 2, 23, (ten[1] || '').trim(), 15, th.dark, true, W - g - 12);
        const cot = (t) => String(t || '').split(/\r?\n/).map((d) => `<div>${toan(d)}</div>`).join('');
        html = `<div class="sb-body" style="position:absolute;left:0;top:38px;right:0;bottom:4px;overflow-y:auto;pointer-events:auto;user-select:text;display:flex;${font}font-size:${fs}px;line-height:1.55;color:#111111;"><div class="sb-noidung" style="width:${g}px;box-sizing:border-box;padding:0 10px;flex:none">${cot(o.noiDung)}</div><div style="padding:0 12px;flex:1">${cot(o.chuyi)}</div></div>`;
      } else if (kieu === 'vidu') {
        svg += `<path d="M10,30V${H - 16}Q10,${H - 4} 24,${H - 4}H${W - 10}" fill="none" stroke="${th.main}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="0 6"/><circle cx="${W - 7}" cy="${H - 4}" r="4.5" fill="${th.main}"/>`;
        const t = tieuDe + (so ? ' ' + so : ''), r = doRong(t, 15, true) + 28;
        svg += `<path d="M1,4H${r - 12}Q${r},4 ${r},18V28H1Z" fill="#16a34a"/>`; chu(14, 21, t, 15, '#ffffff');
        than(24, 34, 12, 14, dong().map((d) => (/^\s*Giải\s*:?\s*$/i.test(d) ? `<div style="color:${th.dark};font-weight:800">Giải</div>` : `<div>${toan(d)}</div>`)).join(''));
      } else if (kieu === 'nen') {
        svg += `<path d="M10,1H${W - 14}Q${W - 1},1 ${W - 1},14V${H - 14}Q${W - 1},${H - 1} ${W - 14},${H - 1}H10Z" fill="#fde7bd"/><rect x="1" y="1" width="9" height="${H - 2}" fill="${th.main}"/>`;
        than(22, 8, 14, 6, thuong());
      } else if (kieu === 'tron') {
        svg += `<rect x="14" y="14" width="${W - 16}" height="${H - 16}" rx="14" fill="${th.bg}" stroke="${th.main}" stroke-width="2"/><circle cx="18" cy="18" r="17" fill="#ffffff" stroke="${th.main}" stroke-width="2"/>`;
        hinh(7.2, 7.2, th.main, 0.9);
        than(44, 22, 14, 8, thuong());
      } else if (kieu === 'baitoan') {
        const t = tieuDe + (so ? ' ' + so : ''), r = doRong(t, 15, true) + 44;
        svg += `<rect x="1" y="14" width="${W - 2}" height="${H - 15}" rx="12" fill="#fdf2f8" stroke="#ec4899" stroke-width="1.6"/><rect x="18" y="2" width="${r}" height="26" rx="13" fill="#db2777"/>`;
        hinh(26, 6, '#ffffff', 0.75); chu(48, 20, t, 15, '#ffffff');
        than(16, 34, 14, 8, thuong());
      } else if (kieu === 'soto') {
        svg += `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="10" fill="${th.bg}" stroke="${th.border}" stroke-width="1.4"/>`;
        hinh(12, 8, th.main); chu(42, 26, tieuDe + (so ? ' ' + so : ''), 16, th.dark);
        than(14, 36, 12, 6, dong().filter((d) => d.trim()).map((d, i) => `<div style="display:flex;gap:9px;align-items:baseline"><span style="background:${th.main};color:#fff;border-radius:50%;width:1.35em;height:1.35em;line-height:1.35em;text-align:center;font-weight:800;font-size:${fs - 2}px;flex:none">${i + 1}</span><span>${toan(d)}</span></div>`).join(''));
      } else if (kieu === 'bong') {
        const b = H - 18;
        svg += `<path d="M14,1H${W - 14}Q${W - 1},1 ${W - 1},14V${b - 13}Q${W - 1},${b} ${W - 14},${b}H${W * 0.42}L${W * 0.22},${H - 1}L${W * 0.28},${b}H14Q1,${b} 1,${b - 13}V14Q1,1 14,1Z" fill="${th.bg}" stroke="${th.border}" stroke-width="1.6"/>`;
        than(14, 8, 12, 22, thuong());
      } else if (kieu === 'hoi') {
        const r = 16;
        svg += `<circle cx="${r + 2}" cy="${H / 2}" r="${r}" fill="${th.main}"/><line x1="${r * 2 + 10}" y1="${H - 3}" x2="${W - 2}" y2="${H - 3}" stroke="${th.border}" stroke-width="1.6" stroke-dasharray="2 4"/>`;
        chu(r + 2, H / 2 + 8, '?', 23, '#ffffff', true);
        than(r * 2 + 12, 8, 6, 5, thuong());
      } else if (kieu === 'nhanhop') {
        const t = tieuDe + (so ? ' ' + so : ''), r = doRong(t, 15, true) + 44;
        svg += `<rect x="1" y="13" width="${W - 2}" height="${H - 14}" rx="8" fill="none" stroke="${th.main}" stroke-width="1.5" stroke-dasharray="6 3"/><rect x="14" y="1" width="${r}" height="26" rx="6" fill="${th.bg}" stroke="${th.main}" stroke-width="1.5"/>`;
        hinh(21, 5, th.main, 0.75); chu(43, 19, t, 15, th.dark);
        than(16, 33, 14, 6, thuong());
      } else if (kieu === 'baitap2') {
        const t = (tieuDe + (so ? ' ' + so : '')).toUpperCase(), r = doRong(t, 16, true) + 34;
        svg += `<rect x="1" y="12" width="${W - 2}" height="3" fill="${th.main}"/><path d="M1,1H${r - 10}L${r + 6},27H1Z" fill="${th.main}"/>`; chu(12, 20, t, 16, '#ffffff');
        than(10, 36, 10, 4, dong().filter((d) => d.trim()).map((d) => { const m = d.match(/^\s*(\d+(?:\.\d+)?)[.)]?\s+(.*)$/); return `<div style="break-inside:avoid;margin-bottom:5px">${m ? `<b style="color:${th.main};margin-right:6px">${m[1]}.</b>${toan(m[2])}` : toan(d)}</div>`; }).join(''), 'column-count:2;column-gap:26px;column-rule:1px solid #e5e7eb;');
      } else if (kieu === 'box' || kieu === 'khung') { /* đã vẽ ở trên */ }
    }

    // 4. KIỂU ICON ĐỘC LẬP (STANDALONE ICON)
    else if (kieu === 'icon') {
      const size = Math.min(W, H);
      const cx = W / 2;
      const cy = H / 2;
      const r = size / 2 - 2;
      svg += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${th.bg}" stroke="${th.border}" stroke-width="1.8"/>`;
      const scaleIcon = (size * 0.58) / 24;
      svg += `<g transform="translate(${cx - 12 * scaleIcon}, ${cy - 12 * scaleIcon}) scale(${scaleIcon})">${drawIcon(th.main)}</g>`;
    }

    return { svg, html, labels, errors };
  }

  root.SoanBai = {
    render,
    GROUPS,
    KINDS,
    MON,
    FIELDS,
    HELP,
    THEMES,
    ICONS,
    fieldUse,
    fieldLabel,
    coNoiDung,
    TIEUHOC,
  };
})(typeof window !== 'undefined' ? window : global);
