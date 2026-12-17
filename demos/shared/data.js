/* Dữ liệu mẫu cho demo LMS UXF. Toàn bộ là dữ liệu giả, không có backend. */
window.DATA = (function () {
  const me = { id: 'hv01', name: 'Nguyễn Minh Anh', email: 'minhanh@vidu.vn', avatar: 'MA' };

  const course = {
    id: 'uxk12', name: 'UX Design Foundation', cohort: 'K12', instructor: 'Trần Quốc Bảo',
    ta: 'Lê Thu Hà', start: '2026-11-03', end: '2027-01-12', progress: 0.46,
    gradRule: { exercisePct: 80, finalProject: true, extra: 'Tham gia ít nhất 1 buổi present' },
  };

  const modules = [
    { id: 'm1', name: 'Module 1: Nghiên cứu người dùng', unlock: '03/11', state: 'done' },
    { id: 'm2', name: 'Module 2: Định nghĩa vấn đề', unlock: '17/11', state: 'done' },
    { id: 'm3', name: 'Module 3: Ý tưởng và wireframe', unlock: '01/12', state: 'open' },
    { id: 'm4', name: 'Module 4: Prototype và kiểm thử', unlock: '22/12', state: 'locked' },
  ];

  const sessions = [
    { id: 's1', no: 1, module: 'm1', title: 'Nhập môn UX và quy trình Double Diamond', date: 'T3 03/11', attended: true, watched: 1 },
    { id: 's2', no: 2, module: 'm1', title: 'Phỏng vấn người dùng', date: 'T6 06/11', attended: true, watched: 1 },
    { id: 's3', no: 3, module: 'm1', title: 'Quan sát và nhật ký người dùng', date: 'T3 10/11', attended: false, watched: 0.6, makeup: true },
    { id: 's4', no: 4, module: 'm2', title: 'Persona và Jobs to be done', date: 'T3 17/11', attended: true, watched: 1 },
    { id: 's5', no: 5, module: 'm2', title: 'Customer Journey Map', date: 'T6 20/11', attended: true, watched: 0.35 },
    { id: 's6', no: 6, module: 'm2', title: 'Phát biểu vấn đề và HMW', date: 'T3 24/11', attended: true, watched: 0.8 },
    { id: 's7', no: 7, module: 'm3', title: 'Brainstorm và Crazy 8s', date: 'T3 01/12', attended: true, watched: 0.9 },
    { id: 's8', no: 8, module: 'm3', title: 'Information Architecture', date: 'T6 04/12', attended: true, watched: 0.2 },
    { id: 's9', no: 9, module: 'm3', title: 'Wireframe low-fi', date: 'T3 18/12', attended: null, watched: 0, next: true, time: '19:30', meet: 'meet.google.com/uxf-k12' },
    { id: 's10', no: 10, module: 'm4', title: 'Prototype tương tác trên Figma', date: 'T3 22/12', attended: null, watched: 0 },
    { id: 's11', no: 11, module: 'm4', title: 'Usability testing', date: 'T6 25/12', attended: null, watched: 0 },
    { id: 's12', no: 12, module: 'm4', title: 'Present bài cuối khóa', date: 'T3 12/01', attended: null, watched: 0 },
  ];

  // Video buổi 5: 3 giờ 42 phút. Mốc tự sinh từ bản chép lời, Trợ giảng sửa, Giảng viên duyệt phần chính.
  const video = {
    session: 's5', duration: 13320,
    chapters: [
      { t: 0, title: 'Mở đầu, điểm danh, nhắc BTVN buổi 4', type: 'Hậu cần', main: false },
      { t: 540, title: 'Customer Journey Map là gì', type: 'Lý thuyết', main: true },
      { t: 1980, title: 'Case study: hành trình mua bảo hiểm online', type: 'Case study', main: true },
      { t: 3600, title: 'Game: sắp xếp các bước hành trình', type: 'Tương tác', main: false },
      { t: 4320, title: 'Giải lao', type: 'Hậu cần', main: false },
      { t: 5220, title: 'Cảm xúc và điểm đau trên hành trình', type: 'Lý thuyết', main: true },
      { t: 6900, title: 'Case study: app đặt lịch khám của bệnh viện', type: 'Case study', main: true },
      { t: 8400, title: 'Workshop nhóm: vẽ journey cho đề tài', type: 'Thực hành', main: false },
      { t: 11100, title: 'Chữa nhanh bài nhóm 2 và nhóm 4', type: 'Chữa bài', main: true },
      { t: 12600, title: 'Hỏi đáp và giao BTVN buổi 5', type: 'Hậu cần', main: false },
    ],
    transcript: [
      { t: 610, text: 'Journey map không phải sơ đồ luồng màn hình, nó là câu chuyện của người dùng theo thời gian.' },
      { t: 1250, text: 'Mỗi giai đoạn cần có hành động, suy nghĩ, cảm xúc và điểm chạm.' },
      { t: 2105, text: 'Case study bảo hiểm: người dùng bỏ ngang ở bước khai sức khỏe vì quá dài.' },
      { t: 2760, text: 'Nhóm sản phẩm chia bước khai sức khỏe thành 3 màn, tỷ lệ hoàn thành tăng 18%.' },
      { t: 5400, text: 'Đường cảm xúc giúp mình thấy điểm đau ở đâu, đừng vẽ cho đẹp mà vẽ cho đúng dữ liệu.' },
      { t: 6010, text: 'Điểm đau phải có bằng chứng: trích dẫn phỏng vấn, số liệu, hoặc quan sát.' },
      { t: 7020, text: 'Case study bệnh viện: người bệnh không biết phải đến phòng nào sau khi lấy số.' },
      { t: 7700, text: 'Giải pháp là thông báo đẩy kèm bản đồ, không phải thêm màn hình mới.' },
      { t: 11300, text: 'Nhóm 2 đang nhầm persona với phân khúc khách hàng, cần quay lại dữ liệu phỏng vấn.' },
      { t: 11900, text: 'Nhóm 4 làm tốt phần cơ hội, nhưng thiếu cảm xúc ở giai đoạn sau mua.' },
      { t: 12800, text: 'BTVN: vẽ journey map cho đề tài cá nhân, nộp trước 23 giờ thứ Hai.' },
    ],
    questions: [
      { t: 1500, q: 'Một journey map tối thiểu cần có những lớp nào?', options: ['Chỉ các màn hình', 'Hành động, suy nghĩ, cảm xúc, điểm chạm', 'Chỉ cảm xúc'], answer: 1 },
      { t: 6200, q: 'Điểm đau trên journey map cần dựa vào đâu?', options: ['Cảm nhận của designer', 'Bằng chứng từ nghiên cứu', 'Ý kiến của sếp'], answer: 1 },
    ],
  };

  const assignments = [
    { id: 'a1', session: 's2', title: 'Kịch bản phỏng vấn 5 người dùng', due: '09/11', status: 'graded', score: 'Đạt', feedback: 'Câu hỏi mở tốt, bớt câu dẫn dắt ở câu 4.' },
    { id: 'a2', session: 's4', title: 'Persona cho đề tài cá nhân', due: '23/11', status: 'graded', score: 'Tốt', feedback: 'Persona có số liệu, rõ jobs.' },
    { id: 'a3', session: 's5', title: 'Customer Journey Map cho đề tài', due: '23/11', status: 'late', score: null },
    { id: 'a4', session: 's6', title: '3 câu HMW từ điểm đau', due: '30/11', status: 'received', score: null },
    { id: 'a5', session: 's7', title: 'Crazy 8s, chọn 1 ý tưởng', due: '07/12', status: 'received', score: null },
    { id: 'a6', session: 's8', title: 'Sitemap và user flow', due: '21/12', status: 'todo', score: null },
    { id: 'final', session: 's12', title: 'Bài cuối khóa: case study hoàn chỉnh', due: '10/01', status: 'todo', score: null, final: true },
  ];

  const notifications = [
    { t: '2 giờ trước', text: 'Buổi 9 "Wireframe low-fi" bắt đầu lúc 19:30 thứ Ba 18/12.', kind: 'Lịch', unread: true },
    { t: 'Hôm qua', text: 'Trợ giảng Thu Hà đã mở sớm Module 4 cho bạn để làm bài cuối.', kind: 'Lớp', unread: true },
    { t: 'Hôm qua', text: 'Bài "Crazy 8s" đã được nhận lúc 22:41.', kind: 'Bài tập', unread: false },
    { t: '3 ngày trước', text: 'Video buổi 8 đã có mục lục. Phần chính dài 52 phút.', kind: 'Video', unread: false },
  ];

  /* --- Dữ liệu cho dashboard C-level và Giảng viên --- */
  const cohorts = [
    { id: 'ux12', name: 'UX Foundation K12', status: 'Đang học', students: 48, attendance: 0.86, video: 0.71, submit: 0.78, game: 0.82, risk: 4, nps: 62 },
    { id: 'ui07', name: 'UI Design K07', status: 'Đang học', students: 36, attendance: 0.79, video: 0.64, submit: 0.69, game: 0.74, risk: 6, nps: 48 },
    { id: 'ur03', name: 'UX Research K03', status: 'Đang học', students: 22, attendance: 0.91, video: 0.8, submit: 0.88, game: 0.9, risk: 1, nps: 71 },
    { id: 'ux13', name: 'UX Foundation K13', status: 'Tuyển sinh', students: 31, attendance: null, video: null, submit: null, game: null, risk: 0, nps: null },
  ];

  // Tuyển sinh K13 theo tuần, so với K12 cùng thời điểm (tuần trước khai giảng)
  const enrolWeeks = ['T-8', 'T-7', 'T-6', 'T-5', 'T-4', 'T-3', 'T-2', 'T-1'];
  const enrolK13 = [4, 9, 15, 19, 24, 31, null, null];
  const enrolK12 = [3, 7, 12, 18, 25, 33, 41, 48];
  const enrolSources = [
    { name: 'Học viên cũ giới thiệu', value: 11 },
    { name: 'Facebook UXF', value: 8 },
    { name: 'Tìm kiếm Google', value: 6 },
    { name: 'Sự kiện, workshop', value: 4 },
    { name: 'Khác', value: 2 },
  ];
  const funnel = [
    { name: 'Để lại thông tin', value: 142 },
    { name: 'Được tư vấn', value: 88 },
    { name: 'Thanh toán', value: 31 },
  ];

  const learners = [
    { name: 'Nguyễn Minh Anh', absent: 1, late: 1, video: 0.62, submit: 0.71, game: 0.8, flag: null },
    { name: 'Phạm Gia Huy', absent: 2, late: 0, video: 0.31, submit: 0.57, game: 0.5, flag: 'Vắng 2 buổi liền (buổi 7, 8)' },
    { name: 'Đỗ Thảo Vy', absent: 0, late: 2, video: 0.74, submit: 0.57, game: 0.9, flag: 'Trễ 2 bài liền (bài 4, 5)' },
    { name: 'Trịnh Đức Long', absent: 3, late: 2, video: 0.12, submit: 0.43, game: 0.3, flag: 'Vắng 2 buổi liền và trễ 2 bài' },
    { name: 'Vũ Ngọc Lan', absent: 0, late: 0, video: 0.95, submit: 1, game: 0.95, flag: null },
    { name: 'Bùi Quang Khải', absent: 1, late: 0, video: 0.81, submit: 0.86, game: 0.85, flag: null },
    { name: 'Hoàng Mai Chi', absent: 2, late: 1, video: 0.4, submit: 0.71, game: 0.6, flag: 'Vắng 2 buổi liền (buổi 6, 7)' },
    { name: 'Lý Hải Nam', absent: 0, late: 1, video: 0.88, submit: 0.86, game: 0.75, flag: null },
  ];

  const feedback = [
    { session: 'Buổi 5', score: 4.6, n: 41, top: 'Case study bệnh viện rất thực tế' },
    { session: 'Buổi 6', score: 4.1, n: 39, top: 'Phần HMW hơi nhanh' },
    { session: 'Buổi 7', score: 4.7, n: 40, top: 'Crazy 8s vui, nhiều ý tưởng' },
    { session: 'Buổi 8', score: 3.8, n: 35, top: 'IA khó, cần thêm ví dụ' },
  ];

  // Kết quả cuối khóa của các khóa đã xong
  const finished = [
    { name: 'UX Foundation K10', students: 45, grad: 0.8, cert: 0.97, gift: 0.93, share: 0.42, referral: 9 },
    { name: 'UX Foundation K11', students: 50, grad: 0.84, cert: 1, gift: 0.96, share: 0.51, referral: 14 },
    { name: 'UI Design K06', students: 38, grad: 0.71, cert: 0.94, gift: 0.89, share: 0.34, referral: 6 },
  ];

  const games = [
    { name: 'Sắp xếp các bước Double Diamond', kind: 'Kéo thả', used: 3 },
    { name: 'Persona hay phân khúc?', kind: 'Trắc nghiệm', used: 2 },
    { name: 'Tìm điểm đau trên journey', kind: 'Chọn vùng', used: 2 },
    { name: 'Đúng hay sai: nguyên tắc wireframe', kind: 'Đúng sai', used: 1 },
  ];

  return { me, course, modules, sessions, video, assignments, notifications, cohorts, enrolWeeks, enrolK13, enrolK12, enrolSources, funnel, learners, feedback, finished, games };
})();
