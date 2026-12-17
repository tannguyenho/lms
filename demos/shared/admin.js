/* Khu quản trị dùng chung cho Trợ giảng và Vận hành (không nằm trong App 1/App 2, theo quyết định 17/12).
   Mọi thao tác lưu trong trình duyệt; đây là dữ liệu mẫu. */
(function () {
  const D = window.DATA, { esc, pct, fmtT, toast, store, modal, hBars } = window.U;
  const role = () => (store.get('auth', {}) || {}).role || 'ta';
  const back = (href, label) => `<div class="small muted" style="margin-bottom:6px"><a href="#${href}">← ${label}</a></div>`;
  const now = () => new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' hôm nay';
  const get = (k, def) => store.get(k, def), set = (k, v) => store.set(k, v);
  const LOG = (text) => set('audit', [{ at: now(), who: role() === 'ta' ? 'Trợ giảng Thu Hà' : 'Vận hành Bảo Ngọc', text }].concat(get('audit', [])));

  /* ---------- Dữ liệu riêng của khu quản trị ---------- */
  const STAFF = ['Trần Quốc Bảo', 'Phạm Thanh Tâm', 'Lê Thu Hà', 'Đặng Hữu Phúc', 'Ngô Bảo Ngọc', 'Chu Văn An'];
  const defClasses = () => [
    { id: 'ux12', course: 'UX Design Foundation', name: 'K12', start: '03/11/2026', end: '12/01/2027', gv: 'Trần Quốc Bảo', ta: 'Lê Thu Hà', students: 48, status: 'Đang học', expire: '12/03/2027' },
    { id: 'ui07', course: 'UI Design', name: 'K07', start: '10/11/2026', end: '19/01/2027', gv: 'Phạm Thanh Tâm', ta: 'Đặng Hữu Phúc', students: 36, status: 'Đang học', expire: '19/03/2027' },
    { id: 'ur03', course: 'UX Research', name: 'K03', start: '17/11/2026', end: '20/01/2027', gv: 'Phạm Thanh Tâm', ta: 'Lê Thu Hà', students: 22, status: 'Đang học', expire: '20/03/2027' },
    { id: 'ux11', course: 'UX Design Foundation', name: 'K11', start: '04/08/2026', end: '13/10/2026', gv: 'Trần Quốc Bảo', ta: 'Lê Thu Hà', students: 50, status: 'Đã kết thúc', expire: '13/12/2026' },
    { id: 'ux13', course: 'UX Design Foundation', name: 'K13', start: '12/01/2027', end: '23/03/2027', gv: 'Trần Quốc Bảo', ta: '', students: 31, status: 'Tuyển sinh', expire: '23/05/2027' },
  ];
  const classes = () => get('adClasses', defClasses());
  const ORDERS0 = [
    { id: 'DH-2412', name: 'Hoàng Văn Tú', email: 'tu.hv@vidu.vn', course: 'UX Design Foundation K13', amount: 6900000, code: '', at: '08:12 hôm nay', state: 'Đã ghi danh' },
    { id: 'DH-2411', name: 'Mai Thùy Linh', email: 'linh.mt@vidu.vn', course: 'UX Design Foundation K13', amount: 6210000, code: 'UXF-VNL10', at: 'Hôm qua 21:40', state: 'Đã ghi danh' },
    { id: 'DH-2410', name: 'Đinh Công Sơn', email: 'son.dc@vidu.vn', course: 'UX Research K04', amount: 6900000, code: '', at: 'Hôm qua 15:02', state: 'Lỗi gửi email' },
    { id: 'DH-2409', name: 'Tạ Minh Châu', email: 'chau.tm@vidu.vn', course: 'UX Design Foundation K13', amount: 6900000, code: '', at: 'Hôm qua 10:27', state: 'Chờ đối soát' },
  ];
  const ACCTS = {
    'minhanh@vidu.vn': { name: 'Nguyễn Minh Anh', cls: 'UX Foundation K12', enrol: 'Đã ghi danh', access: 'Đang mở · hết hạn 12/03/2027', last: '21:14 hôm qua · iPhone', devices: ['MacBook Air', 'iPhone 15'] },
    'huy.pg@vidu.vn': { name: 'Phạm Gia Huy', cls: 'UX Foundation K12', enrol: 'Đã ghi danh', access: 'Bị khóa video do quá 2 thiết bị', last: '3 ngày trước · Windows', devices: ['Laptop Dell', 'Samsung S23', 'iPad'], issue: true },
    'son.dc@vidu.vn': { name: 'Đinh Công Sơn', cls: 'UX Research K04', enrol: 'Đã thanh toán, chưa nhận email đăng nhập', access: 'Chưa kích hoạt', last: 'Chưa đăng nhập', devices: [], issue: true },
  };
  const LOGS = [
    { at: '21:14 16/12', who: 'Nguyễn Minh Anh', what: 'Video buổi 5 · 0:34:10–1:12:00', dev: 'iPhone 15 · 113.161.x.x' },
    { at: '20:02 16/12', who: 'Phạm Gia Huy', what: 'Slide buổi 8 (chỉ xem)', dev: 'iPad · 14.232.x.x' },
    { at: '19:58 16/12', who: 'Phạm Gia Huy', what: 'Video buổi 8 · bị chặn (thiết bị thứ 3)', dev: 'iPad · 14.232.x.x', warn: true },
    { at: '18:45 16/12', who: 'Vũ Ngọc Lan', what: 'Video buổi 8 · 0:00–0:52:00 (chế độ phần chính)', dev: 'MacBook Pro · 27.72.x.x' },
    { at: '23:10 15/12', who: 'Trịnh Đức Long', what: 'Video buổi 7 · mở từ 2 nơi cùng lúc, phiên cũ bị đăng xuất', dev: 'Windows · 171.224.x.x', warn: true },
    { at: '22:31 15/12', who: 'Nguyễn Minh Anh', what: 'PDF "Checklist journey map" (chỉ xem)', dev: 'MacBook Air · 113.161.x.x' },
  ];
  const cfg = () => get('secCfg', { wm: true, wmText: 'Tên + email', devices: 2, oneStream: true, linkMin: 30, twofa: true, pdf: true });
  const thr = () => get('thr', { absent: 2, late: 2, to: ['C-level', 'Trợ giảng'] });

  /* ---------- Trang chủ theo vai (F-34) ---------- */
  function home(el) {
    const tk = get('adTickets', null) || seedTickets();
    const openTk = tk.filter((t) => !t.done).length;
    if (role() === 'ta') {
      const req = get('earlyReq', ['Module 4 · cho Nguyễn Minh Anh (làm bài cuối sớm)']).filter((r) => !get('earlyDone', []).includes(r));
      el.innerHTML = `<h1>Chào Thu Hà 👋</h1><p class="muted">Bạn phụ trách lớp UX Foundation K12 và UX Research K03 · Hôm nay T5 17/12</p>
        <div class="grid g4">${[['Hỗ trợ đang mở', openTk, '/ho-tro'], ['Yêu cầu mở sớm', req.length, '/ta/lich-mo'], ['Video chờ sửa mốc', get('chapSent', false) ? 0 : 1, '/ta/video'], ['Học viên cần chú ý', D.learners.filter((l) => l.flag).length, '/ta/canh-bao']].map(([l, v, h]) => `<a class="card kpi" href="#${h}" style="text-decoration:none;color:inherit"><div class="l">${l}</div><div class="v">${v}</div></a>`).join('')}</div>
        <div class="grid g2" style="margin-top:16px;align-items:start">
          <div class="card"><h3>Việc hôm nay</h3><ul class="list">
            <li class="row spread"><div><span class="chip brand">Trước buổi</span> Đăng tài liệu buổi 9, gắn form cuối buổi</div><a class="btn sm primary" href="#/ta/buoi/s9">Mở buổi 9</a></li>
            <li class="row spread"><div><span class="chip warn">Video</span> Buổi 8 đã có mục lục tự động, cần sửa mốc</div><a class="btn sm" href="#/ta/video">Sửa mốc</a></li>
            <li class="row spread"><div><span class="chip">Bài tập</span> 9 bạn chưa nộp "Sitemap và user flow"</div><a class="btn sm" href="#/ta/nop-bai">Nhắc</a></li>
            <li class="row spread"><div><span class="chip">Thông báo</span> Nhắc lớp K12 buổi 9 lúc 19:30</div><a class="btn sm" href="#/thong-bao/soan">Soạn</a></li>
          </ul></div>
          <div class="card"><h3>Hỗ trợ học viên</h3><ul class="list">${tk.slice(0, 3).map((t) => `<li class="row spread"><span><b>${esc(t.who)}</b> · ${esc(t.type)}</span><span class="chip ${t.done ? 'good' : 'warn'}">${t.done ? 'Đã xử lý' : 'Chờ xử lý'}</span></li>`).join('')}</ul><a class="btn sm" href="#/ho-tro" style="margin-top:8px">Mở hàng chờ hỗ trợ</a></div>
        </div>`;
    } else {
      const o = get('orders', ORDERS0);
      el.innerHTML = `<h1>Tổng quan vận hành</h1><p class="muted">5 lớp · 187 học viên · T5 17/12</p>
        <div class="grid g4">${[['Đơn cần xử lý', o.filter((x) => x.state !== 'Đã ghi danh').length, '/vh/ghi-danh'], ['Lớp chưa đủ vai', classes().filter((c) => !c.ta || !c.gv).length, '/vh/khoa-lop'], ['Hỗ trợ đang mở', openTk, '/ho-tro'], ['Truy cập bất thường 24h', LOGS.filter((l) => l.warn).length, '/vh/nhat-ky']].map(([l, v, h]) => `<a class="card kpi" href="#${h}" style="text-decoration:none;color:inherit"><div class="l">${l}</div><div class="v">${v}</div></a>`).join('')}</div>
        <div class="grid g2" style="margin-top:16px;align-items:start">
          <div class="card"><h3>Việc cần làm</h3><ul class="list">
            <li class="row spread"><div><span class="chip crit">Ghi danh</span> Đơn DH-2410 thanh toán xong nhưng gửi email lỗi</div><a class="btn sm primary" href="#/vh/ghi-danh">Xử lý</a></li>
            <li class="row spread"><div><span class="chip warn">Lớp</span> K13 khai giảng 12/01 chưa có Trợ giảng</div><a class="btn sm" href="#/vh/khoa-lop">Gán vai</a></li>
            <li class="row spread"><div><span class="chip">Hết hạn</span> K11 đã hết hạn xem video 13/12, nhớ gỡ Discord</div><a class="btn sm" href="#/vh/han-xem">Xem</a></li>
            <li class="row spread"><div><span class="chip">Trước khóa</span> Gửi email chào mừng K13 (hẹn 05/01)</div><a class="btn sm" href="#/thong-bao/soan">Soạn</a></li>
          </ul></div>
          <div class="card"><h3>Tình trạng các lớp</h3><table class="t"><tr><th>Lớp</th><th class="num">HV</th><th class="num">Chuyên cần</th><th class="num">Nộp bài</th><th class="num">Cảnh báo</th></tr>
            ${D.cohorts.map((c) => `<tr><td>${esc(c.name)}</td><td class="num">${c.students}</td><td class="num">${pct(c.attendance)}</td><td class="num">${pct(c.submit)}</td><td class="num">${c.risk ? `<span class="chip crit">${c.risk}</span>` : '0'}</td></tr>`).join('')}</table></div>
        </div>`;
    }
  }

  /* ---------- Hỗ trợ: hàng chờ lỗi truy cập + tra cứu tài khoản (F-04, F-43) ---------- */
  function seedTickets() {
    const t = [
      { id: 1, who: 'Phạm Gia Huy', email: 'huy.pg@vidu.vn', type: 'Không xem được video', at: '20:01 hôm qua', note: 'Báo "quá số thiết bị" trên iPad', done: false },
      { id: 2, who: 'Đinh Công Sơn', email: 'son.dc@vidu.vn', type: 'Không đăng nhập được', at: '15:20 hôm qua', note: 'Đã thanh toán nhưng chưa nhận email', done: false },
      { id: 3, who: 'Nguyễn Minh Anh', email: 'minhanh@vidu.vn', type: 'Không vào được lớp', at: '3 ngày trước', note: 'Đã xử lý: thiếu ghi danh lớp K12', done: true },
    ];
    set('adTickets', t); return t;
  }
  function support(el, _p, pick) {
    const tk = get('adTickets', null) || seedTickets();
    el.innerHTML = `<h1>Hỗ trợ học viên</h1><p class="muted">Học viên bấm "Báo lỗi truy cập" trong app, yêu cầu về đây. Trợ giảng và Vận hành cùng xử lý.</p>
      <div class="grid g2" style="align-items:start">
        <div class="card"><h3>Hàng chờ</h3><ul class="list">${tk.map((t) => `<li><div class="row spread"><b>${esc(t.who)}</b><span class="chip ${t.done ? 'good' : 'warn'}">${t.done ? 'Đã xử lý' : 'Chờ xử lý'}</span></div>
          <div class="small">${esc(t.type)} · <span class="muted">${esc(t.at)}</span></div><div class="small muted">${esc(t.note)}</div>
          ${t.done ? '' : `<button class="btn sm primary" data-o="${esc(t.email)}" style="margin-top:6px">Tra cứu tài khoản</button>`}</li>`).join('')}</ul></div>
        <div class="card"><h3>Tra cứu tài khoản</h3><div class="row"><input id="q" placeholder="Email học viên" value="${esc(pick || 'huy.pg@vidu.vn')}"><button class="btn" id="go">Tìm</button></div><div id="acc" style="margin-top:12px"></div></div>
      </div>`;
    const show = (email) => {
      el.querySelector('#q').value = email; const a = ACCTS[email]; const box = el.querySelector('#acc');
      if (!a) { box.innerHTML = '<div class="empty">Không tìm thấy. Thử minhanh@vidu.vn, huy.pg@vidu.vn hoặc son.dc@vidu.vn</div>'; return; }
      const fixed = get('fixed', {})[email];
      box.innerHTML = `<table class="t"><tr><td>Họ tên</td><td><b>${esc(a.name)}</b></td></tr><tr><td>Lớp</td><td>${esc(a.cls)}</td></tr>
        <tr><td>Ghi danh</td><td>${fixed && email === 'son.dc@vidu.vn' ? '<span class="chip good">Đã ghi danh · đã gửi lại email</span>' : esc(a.enrol)}</td></tr>
        <tr><td>Quyền xem</td><td>${fixed ? '<span class="chip good">Đang mở</span>' : `<span class="chip ${a.issue ? 'crit' : 'good'}">${esc(a.access)}</span>`}</td></tr>
        <tr><td>Đăng nhập cuối</td><td>${esc(a.last)}</td></tr></table>
        <h4 style="margin:12px 0 6px">Thiết bị (${a.devices.length}/${cfg().devices})</h4><ul class="list">${a.devices.map((d, i) => `<li class="row spread"><span>${/iPhone|Samsung/.test(d) ? '📱' : '💻'} ${esc(d)}</span><button class="btn sm" data-d="${i}">Gỡ</button></li>`).join('') || '<li class="muted small">Chưa có thiết bị</li>'}</ul>
        <div class="row wrap" style="margin-top:10px">${email === 'son.dc@vidu.vn' ? '<button class="btn primary sm" id="fx">Ghi danh lại và gửi lại email đăng nhập</button>' : ''}<button class="btn sm" id="rp">Gửi link đặt lại mật khẩu</button><button class="btn sm" id="lo">Đăng xuất mọi phiên</button></div>`;
      box.querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => { a.devices.splice(+b.dataset.d, 1); const f = get('fixed', {}); f[email] = true; set('fixed', f); resolve(email, 'Đã gỡ thiết bị thừa'); LOG(`Gỡ thiết bị của ${a.name}`); toast('Đã gỡ thiết bị. Học viên xem lại được ngay.'); support(el, null, email); }));
      const fx = box.querySelector('#fx'); if (fx) fx.onclick = () => { const f = get('fixed', {}); f[email] = true; set('fixed', f); resolve(email, 'Đã ghi danh và gửi lại email'); LOG(`Ghi danh lại ${a.name}`); toast('Đã ghi danh và gửi lại email đăng nhập'); support(el, null, email); };
      box.querySelector('#rp').onclick = () => toast('Đã gửi link đặt lại mật khẩu tới ' + email);
      box.querySelector('#lo').onclick = () => { LOG(`Đăng xuất mọi phiên của ${a.name}`); toast('Đã đăng xuất mọi phiên của ' + a.name); };
    };
    const resolve = (email, note) => { const all = get('adTickets', []).map((t) => (t.email === email ? { ...t, done: true, note } : t)); set('adTickets', all); };
    el.querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => show(b.dataset.o)));
    el.querySelector('#go').onclick = () => show(el.querySelector('#q').value.trim());
    el.querySelector('#q').onkeydown = (e) => { if (e.key === 'Enter') show(e.target.value.trim()); };
    show(el.querySelector('#q').value);
  }

  /* ---------- Thông báo: soạn, hẹn giờ (F-05) và trung tâm thông báo (F-35) ---------- */
  function notices(el) {
    const sent = get('notices', [
      { to: 'UX Foundation K12', title: 'Nhắc nộp BTVN buổi 8', when: 'Đã gửi 15/12 20:00', by: 'Trợ giảng Thu Hà', read: '41/48' },
      { to: 'UX Foundation K13', title: 'Chào mừng và hướng dẫn chuẩn bị', when: 'Hẹn 05/01 09:00', by: 'Vận hành Bảo Ngọc', read: '–' },
    ]);
    const inbox = [
      { t: '10 phút trước', text: 'Giảng viên Quốc Bảo yêu cầu mở sớm Module 4 cho Nguyễn Minh Anh.', kind: 'Yêu cầu', r: 'ta' },
      { t: '1 giờ trước', text: 'Cảnh báo: Trịnh Đức Long vắng 2 buổi liền và trễ 2 bài.', kind: 'Cảnh báo', r: 'ta' },
      { t: '2 giờ trước', text: 'Đơn DH-2410: thanh toán thành công nhưng gửi email đăng nhập lỗi.', kind: 'Ghi danh', r: 'vh' },
      { t: 'Hôm qua', text: 'Phạm Gia Huy báo lỗi "Không xem được video".', kind: 'Hỗ trợ', r: 'all' },
    ].filter((n) => n.r === 'all' || n.r === role());
    el.innerHTML = `<div class="row spread"><h1>Thông báo</h1><a class="btn primary" href="#/thong-bao/soan">✏️ Soạn thông báo lớp</a></div>
      <div class="grid g2" style="align-items:start">
        <div class="card"><h3>Gửi đến bạn</h3><ul class="list">${inbox.map((n) => `<li><span class="chip">${esc(n.kind)}</span> ${esc(n.text)}<div class="tiny muted">${esc(n.t)}</div></li>`).join('')}</ul>
          <label class="row small" style="margin-top:10px"><input type="checkbox" style="width:auto" checked> Nhận thêm qua email</label></div>
        <div class="card"><h3>Thông báo lớp đã gửi / hẹn giờ</h3><table class="t"><tr><th>Lớp</th><th>Tiêu đề</th><th>Thời điểm</th><th class="num">Đã đọc</th></tr>
          ${sent.map((s) => `<tr><td>${esc(s.to)}</td><td>${esc(s.title)}<div class="tiny muted">${esc(s.by)}</div></td><td><span class="chip ${/Hẹn/.test(s.when) ? 'warn' : 'good'}">${esc(s.when)}</span></td><td class="num">${esc(s.read)}</td></tr>`).join('')}</table></div>
      </div>`;
  }
  function compose(el) {
    const isTA = role() === 'ta';
    el.innerHTML = `${back('/thong-bao', 'Thông báo')}<h1>Soạn thông báo lớp</h1><p class="muted">${isTA ? 'Trợ giảng gửi trong khóa.' : 'Vận hành gửi trước khóa.'} Học viên nhận trong chuông thông báo của app, kèm email nếu họ bật.</p>
      <div class="card" style="max-width:760px">
        <label class="f">Gửi tới lớp</label><select id="to">${classes().filter((c) => c.status !== 'Đã kết thúc').map((c) => `<option ${(!isTA && c.id === 'ux13') || (isTA && c.id === 'ux12') ? 'selected' : ''}>${esc(c.course)} ${esc(c.name)}</option>`).join('')}</select>
        <label class="f">Mẫu nhanh</label><div class="row wrap">${(isTA ? ['Nhắc buổi học', 'Nhắc nộp bài', 'Đổi lịch'] : ['Chào mừng khóa mới', 'Hướng dẫn cài đặt', 'Nhắc khai giảng']).map((m) => `<button class="btn sm" data-m="${m}">${m}</button>`).join('')}</div>
        <label class="f">Tiêu đề</label><input id="tt" value="${isTA ? 'Buổi 9 "Wireframe low-fi" bắt đầu 19:30 tối nay' : 'Chào mừng bạn đến UX Foundation K13'}">
        <label class="f">Nội dung</label><textarea id="bd" rows="4">${isTA ? 'Các bạn nhớ xem trước slide buổi 9 và mang theo sitemap đã làm. Link Meet có trên trang buổi.' : 'Lớp khai giảng 19:30 thứ Ba 12/01. Bạn hoàn thành khảo sát đầu vào trong app trước ngày 08/01 nhé.'}</textarea>
        <div class="grid g2"><div><label class="f">Thời điểm gửi</label><select id="wh"><option>Gửi ngay</option><option ${isTA ? '' : 'selected'}>Hẹn giờ</option></select></div><div><label class="f">Ngày giờ hẹn</label><input id="at" value="${isTA ? '18/12 17:00' : '05/01 09:00'}"></div></div>
        <label class="row small" style="margin-top:10px"><input type="checkbox" style="width:auto" checked> Gửi kèm email</label>
        <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" id="pv">Xem trước</button><button class="btn primary" id="sd">Gửi</button></div>
      </div>`;
    const T = { 'Nhắc buổi học': ['Nhắc lịch buổi tới', 'Buổi tới bắt đầu 19:30. Link Meet có trên trang buổi.'], 'Nhắc nộp bài': ['Nhắc nộp bài', 'Hạn nộp bài là 23:00 thứ Hai. Nộp ngay trên trang buổi.'], 'Đổi lịch': ['Thay đổi lịch học', 'Buổi tới dời sang 19:30 thứ Năm.'], 'Chào mừng khóa mới': ['Chào mừng bạn đến khóa học', 'Lớp khai giảng 19:30 thứ Ba 12/01.'], 'Hướng dẫn cài đặt': ['Chuẩn bị Figma trước buổi 1', 'Tạo tài khoản Figma và cài bản desktop.'], 'Nhắc khai giảng': ['Còn 3 ngày nữa khai giảng', 'Đừng quên hoàn thành khảo sát đầu vào.'] };
    el.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { const [t, d] = T[b.dataset.m]; el.querySelector('#tt').value = t; el.querySelector('#bd').value = d; }));
    el.querySelector('#pv').onclick = () => modal(`<h3>Học viên sẽ thấy</h3><div class="card flat"><div class="small muted">🔔 Thông báo lớp · ${esc(el.querySelector('#to').value)}</div><b>${esc(el.querySelector('#tt').value)}</b><p class="small">${esc(el.querySelector('#bd').value)}</p></div><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" data-close>Đóng</button></div>`);
    el.querySelector('#sd').onclick = () => {
      const sch = el.querySelector('#wh').value === 'Hẹn giờ';
      const n = { to: el.querySelector('#to').value, title: el.querySelector('#tt').value, when: sch ? 'Hẹn ' + el.querySelector('#at').value : 'Đã gửi ' + now(), by: isTA ? 'Trợ giảng Thu Hà' : 'Vận hành Bảo Ngọc', read: sch ? '–' : '0/48' };
      set('notices', [n].concat(get('notices', [
        { to: 'UX Foundation K12', title: 'Nhắc nộp BTVN buổi 8', when: 'Đã gửi 15/12 20:00', by: 'Trợ giảng Thu Hà', read: '41/48' },
        { to: 'UX Foundation K13', title: 'Chào mừng và hướng dẫn chuẩn bị', when: 'Hẹn 05/01 09:00', by: 'Vận hành Bảo Ngọc', read: '–' }])));
      toast(sch ? 'Đã hẹn giờ gửi' : 'Đã gửi tới cả lớp'); location.hash = '/thong-bao';
    };
  }

  /* ---------- TRỢ GIẢNG ---------- */
  function taSessions(el) {
    el.innerHTML = `<h1>Các buổi học · UX Foundation K12</h1><p class="muted">Mỗi buổi một trang. Đăng tài liệu một lần, điểm danh, ghi nhật ký, mở game ngay tại đây.</p>
      <div class="card"><table class="t"><tr><th>Buổi</th><th>Ngày</th><th>Nội dung</th><th>Điểm danh</th><th></th></tr>
      ${D.sessions.map((s) => { const att = get('att_' + s.id, null); const done = s.attended !== null || att; return `<tr><td><b>${s.no}.</b> ${esc(s.title)}</td><td>${esc(s.date)}</td><td>${s.attended !== null ? '<span class="chip good">Đã đăng</span>' : s.next ? '<span class="chip warn">Cần đăng</span>' : '<span class="chip">Chưa tới</span>'}</td><td>${done ? '<span class="chip good">Xong</span>' : '–'}</td><td class="num"><a class="btn sm ${s.next ? 'primary' : ''}" href="#/ta/buoi/${s.id}">Mở</a></td></tr>`; }).join('')}</table></div>`;
  }
  function taSession(el, p) {
    const s = D.sessions.find((x) => x.id === p.id) || D.sessions[8];
    const tab = p.t || 'noi-dung';
    el.innerHTML = `${back('/ta/buoi', 'Các buổi học')}<h1>Buổi ${s.no} · ${esc(s.title)}</h1><p class="muted">${esc(s.date)}${s.time ? ' · ' + s.time : ''} · UX Foundation K12</p>
      <div class="tabs">${[['noi-dung', 'Nội dung'], ['diem-danh', 'Điểm danh'], ['nhat-ky', 'Nhật ký buổi'], ['game', 'Game trong buổi'], ['form', 'Form cuối buổi'], ['bao-nghi', 'Báo nghỉ']].map(([k, l]) => `<button class="${k === tab ? 'on' : ''}" data-t="${k}">${l}</button>`).join('')}</div><div id="tb"></div>`;
    el.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => (location.hash = `/ta/buoi/${s.id}/${b.dataset.t}`)));
    const tb = el.querySelector('#tb');
    ({ 'noi-dung': content, 'diem-danh': attendance, 'nhat-ky': journal, game, form, 'bao-nghi': absence }[tab] || content)(tb, s);
  }
  function content(tb, s) {
    const k = 'up_' + s.id;
    const files = get(k, s.attended !== null ? [{ n: `Slide buổi ${s.no}.pdf`, mode: 'Chỉ xem' }, { n: `Video buổi ${s.no}.mp4`, mode: 'Video bảo vệ' }] : [{ n: 'Slide buổi 9 (bản nháp của Giảng viên).pdf', mode: 'Chỉ xem' }]);
    tb.innerHTML = `<div class="grid g2" style="align-items:start"><div class="card"><h3>Tài liệu và video</h3>
      <div class="empty" style="border:2px dashed var(--line-2);border-radius:10px">⬆️ Kéo thả slide, PDF, video vào đây</div>
      <div class="grid g2" style="margin-top:10px"><div><label class="f">Tên file</label><input id="fn" value="Checklist wireframe.pdf"></div><div><label class="f">Chế độ</label><select id="md"><option>Chỉ xem (tắt tải, in, sao chép)</option><option>Cho tải về</option></select></div></div>
      <button class="btn primary sm" id="add" style="margin-top:8px">Đăng lên trang buổi</button>
      <ul class="list" style="margin-top:10px">${files.map((f) => `<li class="row spread"><span>${/mp4/.test(f.n) ? '🎬' : '📄'} ${esc(f.n)}</span><span class="chip ${f.mode === 'Cho tải về' ? 'warn' : 'good'}">${esc(f.mode)} · watermark</span></li>`).join('')}</ul></div>
      <div class="card"><h3>Học viên sẽ thấy</h3><ul class="list"><li>🎬 Video (sau buổi, mục lục tự sinh)</li><li>📄 Slide và tài liệu chỉ xem, có watermark tên + email</li><li>🧩 Board FigJam nhúng</li><li>📝 Bài tập về nhà</li><li>📋 Form cuối buổi</li></ul>
      <label class="f">Link board FigJam/Miro</label><input value="figma.com/board/uxf-k12-buoi${s.no}"><label class="f">Link Meet</label><input value="${esc(s.meet || 'meet.google.com/uxf-k12')}"></div></div>`;
    tb.querySelector('#add').onclick = () => {
      const m = tb.querySelector('#md').value.startsWith('Chỉ') ? 'Chỉ xem' : 'Cho tải về';
      set(k, files.concat([{ n: tb.querySelector('#fn').value, mode: m }])); LOG(`Đăng "${tb.querySelector('#fn').value}" lên buổi ${s.no}`);
      toast('Đã đăng. Học viên thấy khi buổi được mở.'); content(tb, s);
    };
  }
  function attendance(tb, s) {
    const k = 'att_' + s.id, saved = get(k, null);
    const st = saved || Object.fromEntries(D.learners.map((l) => [l.name, l.name === 'Hoàng Mai Chi' ? 'Vắng có báo' : 'Có mặt']));
    tb.innerHTML = `<div class="card"><div class="row spread"><h3>Điểm danh · ${D.learners.length} học viên (mẫu)</h3><button class="btn sm" id="all">Tất cả có mặt</button></div>
      <table class="t"><tr><th>Học viên</th><th>Trạng thái</th></tr>${D.learners.map((l) => `<tr><td>${esc(l.name)}</td><td><div class="row">${['Có mặt', 'Vắng', 'Vắng có báo'].map((o) => `<label class="row small"><input type="radio" style="width:auto" name="${esc(l.name)}" value="${o}" ${st[l.name] === o ? 'checked' : ''}> ${o}</label>`).join('')}</div></td></tr>`).join('')}</table>
      <div class="row spread" style="margin-top:12px"><span class="small muted">Vắng 2 buổi liền sẽ tự tạo cảnh báo gửi C-level và Trợ giảng.</span><button class="btn primary" id="sv">Lưu điểm danh</button></div></div>`;
    tb.querySelector('#all').onclick = () => tb.querySelectorAll('input[value="Có mặt"]').forEach((i) => (i.checked = true));
    tb.querySelector('#sv').onclick = () => {
      const r = {}; tb.querySelectorAll('input:checked').forEach((i) => (r[i.name] = i.value)); set(k, r);
      const ab = Object.entries(r).filter(([n, v]) => v === 'Vắng').map(([n]) => n);
      const newFlag = ab.filter((n) => D.learners.find((l) => l.name === n && l.absent >= 1));
      if (newFlag.length) set('newAlerts', get('newAlerts', []).concat(newFlag.map((n) => ({ name: n, why: `Vắng 2 buổi liền (tới buổi ${s.no})` }))));
      toast(`Đã lưu: ${Object.values(r).filter((v) => v === 'Có mặt').length} có mặt, ${ab.length} vắng` + (newFlag.length ? ` · ${newFlag.length} cảnh báo mới` : ''));
    };
  }
  function journal(tb, s) {
    const k = 'jr_' + s.id, j = get(k, { start: '19:32', end: '22:05', note: '', q: '' });
    tb.innerHTML = `<div class="card" style="max-width:760px"><h3>Nhật ký buổi</h3><div class="grid g2"><div><label class="f">Bắt đầu</label><input id="a" value="${esc(j.start)}"></div><div><label class="f">Kết thúc</label><input id="b" value="${esc(j.end)}"></div></div>
      <label class="f">Diễn biến, việc phát sinh</label><textarea id="n" rows="3" placeholder="VD: Mất tiếng 5 phút đầu, đổi thứ tự phần game">${esc(j.note)}</textarea>
      <label class="f">Câu hỏi còn vướng để Giảng viên trả lời sau</label><textarea id="q" rows="2" placeholder="VD: Khi nào dùng card sorting mở?">${esc(j.q)}</textarea>
      <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn primary" id="sv">Lưu nhật ký</button></div></div>`;
    tb.querySelector('#sv').onclick = () => { set(k, { start: tb.querySelector('#a').value, end: tb.querySelector('#b').value, note: tb.querySelector('#n').value, q: tb.querySelector('#q').value }); toast('Đã lưu. Giảng viên thấy trong báo cáo sau buổi.'); };
  }
  function game(tb, s) {
    const live = get('liveGame', null);
    tb.innerHTML = `<div class="grid g2" style="align-items:start"><div class="card"><h3>Kho game của khóa</h3><p class="small muted">Giảng viên soạn, Trợ giảng mở trong buổi.</p><ul class="list">${D.games.map((g, i) => `<li class="row spread"><span>🎮 ${esc(g.name)} <span class="chip">${esc(g.kind)}</span></span><button class="btn sm ${live === i ? '' : 'primary'}" data-g="${i}">${live === i ? 'Đang mở' : 'Mở cho lớp'}</button></li>`).join('')}</ul></div>
      <div class="card"><h3>Đang chơi</h3>${live == null ? '<div class="empty">Chưa mở game nào</div>' : `<b>${esc(D.games[live].name)}</b><div class="small muted">Học viên vào từ thẻ "Game" trên trang buổi</div>${hBars({ items: [{ name: 'Đã vào', value: 39 }, { name: 'Đã trả lời xong', value: 31 }, { name: 'Đúng hết', value: 18 }], max: 48 })}<button class="btn sm" id="end" style="margin-top:10px">Kết thúc và lưu kết quả</button>`}</div></div>`;
    tb.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => { set('liveGame', +b.dataset.g); toast('Đã mở game cho cả lớp'); game(tb, s); }));
    const e = tb.querySelector('#end'); if (e) e.onclick = () => { set('liveGame', null); toast('Đã lưu kết quả vào báo cáo sau buổi'); game(tb, s); };
  }
  function form(tb, s) {
    const k = 'form_' + s.id, f = get(k, s.attended !== null ? 'tally.so/r/uxf-feedback' : '');
    const filled = ['Vũ Ngọc Lan', 'Bùi Quang Khải', 'Lý Hải Nam', 'Nguyễn Minh Anh', 'Đỗ Thảo Vy'];
    tb.innerHTML = `<div class="grid g2" style="align-items:start"><div class="card"><h3>Form Tally cuối buổi</h3><label class="f">Link form Tally</label><div class="row"><input id="fl" value="${esc(f)}" placeholder="tally.so/r/…"><button class="btn primary" id="sv">Gắn vào buổi</button></div>
      <p class="small muted" style="margin-top:8px">LMS nhúng form ngay trên trang buổi, tự điền tên và email học viên, ghi nhận ai đã điền.</p></div>
      <div class="card"><h3>Ai đã điền</h3>${f ? `<div class="small">${filled.length}/${D.learners.length} học viên mẫu</div><ul class="list">${D.learners.map((l) => `<li class="row spread"><span>${esc(l.name)}</span>${filled.includes(l.name) ? '<span class="chip good">Đã điền</span>' : '<span class="chip">Chưa</span>'}</li>`).join('')}</ul><button class="btn sm" id="rm" style="margin-top:8px">Nhắc người chưa điền</button>` : '<div class="empty">Chưa gắn form</div>'}</div></div>`;
    tb.querySelector('#sv').onclick = () => { set(k, tb.querySelector('#fl').value); toast('Đã gắn form vào trang buổi'); form(tb, s); };
    const rm = tb.querySelector('#rm'); if (rm) rm.onclick = () => toast('Đã nhắc 3 học viên chưa điền');
  }
  function absence(tb, s) {
    const list = [{ n: 'Hoàng Mai Chi', why: 'Đi công tác', at: 'Báo trước 1 ngày', mk: 'Đang bù (2/3 phần)' }, { n: 'Phạm Gia Huy', why: 'Không báo', at: '–', mk: 'Chưa bù' }];
    tb.innerHTML = `<div class="card"><h3>Báo nghỉ và học bù</h3><p class="small muted">Học viên báo nghỉ trong app. LMS tự giao phần cần bù: phần chính video, slide, BTVN.</p>
      <table class="t"><tr><th>Học viên</th><th>Lý do</th><th>Báo</th><th>Học bù</th><th></th></tr>${list.map((r) => `<tr><td>${esc(r.n)}</td><td>${esc(r.why)}</td><td>${esc(r.at)}</td><td><span class="chip ${/Đang/.test(r.mk) ? 'warn' : 'crit'}">${esc(r.mk)}</span></td><td class="num"><button class="btn sm" data-n="${esc(r.n)}">Nhắc học bù</button></td></tr>`).join('')}</table></div>`;
    tb.querySelectorAll('[data-n]').forEach((b) => (b.onclick = () => { b.disabled = true; b.textContent = 'Đã nhắc'; toast('Đã nhắc ' + b.dataset.n); }));
  }

  function taUnlock(el) {
    const req = get('earlyReq', ['Module 4 · cho Nguyễn Minh Anh (làm bài cuối sớm)']), done = get('earlyDone', []);
    const sch = get('unlock', D.modules.map((m) => m.unlock));
    const ex = get('exceptions', []);
    el.innerHTML = `<h1>Lịch mở nội dung</h1><p class="muted">Đầu khóa cài lịch mở theo module. Tới ngày LMS tự mở video, tài liệu cho cả lớp. Ngoại lệ thì mở sớm cho đúng người.</p>
      <div class="grid g2" style="align-items:start">
        <div class="card"><h3>Lịch mở theo module · K12</h3><table class="t"><tr><th>Module</th><th>Ngày mở</th><th>Trạng thái</th></tr>${D.modules.map((m, i) => `<tr><td>${esc(m.name)}</td><td><input data-u="${i}" value="${esc(sch[i])}" style="width:90px"></td><td><span class="chip ${m.state === 'locked' ? '' : 'good'}">${m.state === 'locked' ? '🔒 Tự mở ' + esc(sch[i]) : 'Đã mở'}</span></td></tr>`).join('')}</table>
          <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn primary sm" id="sv">Lưu lịch</button></div></div>
        <div class="card"><h3>Yêu cầu mở sớm</h3><ul class="list">${req.map((r) => `<li class="row spread"><span>${esc(r)}<div class="tiny muted">Từ Giảng viên Quốc Bảo</div></span>${done.includes(r) ? '<span class="chip good">Đã mở</span>' : `<button class="btn sm primary" data-r="${esc(r)}">Duyệt và mở</button>`}</li>`).join('') || '<li class="muted">Không có yêu cầu</li>'}</ul>
          <h4 style="margin:14px 0 6px">Mở ngoại lệ thủ công</h4><div class="grid g2"><select id="who">${D.learners.map((l) => `<option>${esc(l.name)}</option>`).join('')}</select><select id="mod">${D.modules.map((m) => `<option>${esc(m.name.split(':')[0])}</option>`).join('')}</select></div>
          <button class="btn sm" id="ex" style="margin-top:8px">Mở sớm cho người này</button>
          <ul class="list" style="margin-top:8px">${ex.map((x) => `<li class="small">✓ ${esc(x)}</li>`).join('')}</ul></div>
      </div>`;
    el.querySelector('#sv').onclick = () => { set('unlock', [...el.querySelectorAll('[data-u]')].map((i) => i.value)); toast('Đã lưu lịch. LMS tự mở đúng ngày.'); };
    el.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => { set('earlyDone', done.concat([b.dataset.r])); LOG('Mở sớm: ' + b.dataset.r); toast('Đã mở và báo cho học viên, Giảng viên'); taUnlock(el); }));
    el.querySelector('#ex').onclick = () => { const t = `${el.querySelector('#mod').value} · ${el.querySelector('#who').value}`; set('exceptions', ex.concat([t])); LOG('Mở ngoại lệ: ' + t); toast('Đã mở sớm'); taUnlock(el); };
  }

  function taVideo(el) {
    const ch = get('chapEdit', D.video.chapters.map((c) => ({ ...c, kw: c.type === 'Case study' ? 'case study' : '' })));
    const sent = get('chapSent', false), sum = get('sumOk', false), qs = get('adQ', []);
    el.innerHTML = `<h1>Video buổi học</h1><p class="muted">Video buổi 5 · Customer Journey Map · ${fmtT(D.video.duration)} · mục lục tự sinh từ bản chép lời</p>
      <div class="tabs"><button class="on" data-x="ch">Sửa mốc</button><button data-x="q">Chèn câu hỏi</button><button data-x="s">Tóm tắt tự động</button></div><div id="vx"></div>`;
    const vx = el.querySelector('#vx');
    const draw = (x) => {
      el.querySelectorAll('[data-x]').forEach((b) => b.classList.toggle('on', b.dataset.x === x));
      if (x === 'ch') {
        vx.innerHTML = `<div class="card"><table class="t"><tr><th>Mốc</th><th>Tên đoạn</th><th>Loại</th><th>Từ khóa</th></tr>${ch.map((c, i) => `<tr><td>${fmtT(c.t)}</td><td><input data-i="${i}" data-f="title" value="${esc(c.title)}"></td><td><select data-i="${i}" data-f="type">${['Lý thuyết', 'Case study', 'Q&A', 'Thực hành', 'Chữa bài', 'Tương tác', 'Hậu cần'].map((o) => `<option ${o === c.type ? 'selected' : ''}>${o}</option>`).join('')}</select></td><td><input data-i="${i}" data-f="kw" value="${esc(c.kw || '')}" placeholder="VD: bảo hiểm"></td></tr>`).join('')}</table>
          <div class="row spread" style="margin-top:12px"><button class="btn sm" id="add">+ Thêm mốc</button><div class="row"><button class="btn" id="sv">Lưu nháp</button><button class="btn primary" id="snd" ${sent ? 'disabled' : ''}>${sent ? 'Đã gửi Giảng viên duyệt' : 'Gửi Giảng viên duyệt phần chính'}</button></div></div></div>`;
        const collect = () => vx.querySelectorAll('[data-i]').forEach((n) => (ch[+n.dataset.i][n.dataset.f] = n.value));
        vx.querySelector('#sv').onclick = () => { collect(); set('chapEdit', ch); toast('Đã lưu nháp mốc'); };
        vx.querySelector('#add').onclick = () => { collect(); ch.push({ t: 13000, title: 'Mốc mới', type: 'Q&A', kw: '' }); set('chapEdit', ch); draw('ch'); };
        vx.querySelector('#snd').onclick = () => { collect(); set('chapEdit', ch); set('chapSent', true); LOG('Gửi duyệt mốc video buổi 5'); toast('Đã gửi. Giảng viên nhận trong hàng chờ duyệt.'); taVideo(el); };
      } else if (x === 'q') {
        vx.innerHTML = `<div class="grid g2" style="align-items:start"><div class="card"><h3>Chèn vào đúng giây</h3>
          <label class="f">Mốc thời gian</label><select id="t">${D.video.chapters.map((c) => `<option value="${c.t + 120}">${fmtT(c.t + 120)} · ${esc(c.title)}</option>`).join('')}</select>
          <label class="f">Loại</label><select id="k"><option>Trắc nghiệm</option><option>Điền từ</option><option>Game từ kho</option></select>
          <label class="f">Câu hỏi hoặc game</label><input id="q" value="Điểm chạm là gì trên journey map?">
          <button class="btn primary sm" id="ad" style="margin-top:10px">Chèn vào video</button></div>
          <div class="card"><h3>Đã chèn</h3><ul class="list">${D.video.questions.concat(qs).map((q) => `<li><b>${fmtT(q.t)}</b> · ${esc(q.q)} <span class="chip">${esc(q.k || 'Trắc nghiệm')}</span></li>`).join('')}</ul><p class="tiny muted">Video tự dừng ở mốc này chờ học viên trả lời.</p></div></div>`;
        vx.querySelector('#ad').onclick = () => { set('adQ', qs.concat([{ t: +vx.querySelector('#t').value, q: vx.querySelector('#q').value, k: vx.querySelector('#k').value }])); toast('Đã chèn'); taVideo(el); setTimeout(() => el.querySelector('[data-x="q"]').click(), 0); };
      } else {
        vx.innerHTML = `<div class="card" style="max-width:760px"><h3>Tóm tắt buổi 5 do LMS tạo</h3><textarea id="sm" rows="6">• Journey map là câu chuyện của người dùng theo thời gian, không phải luồng màn hình.\n• Mỗi giai đoạn có hành động, suy nghĩ, cảm xúc, điểm chạm.\n• Điểm đau phải có bằng chứng.\nCase study: bảo hiểm online (khai sức khỏe chia 3 màn, +18%), bệnh viện (thông báo đẩy kèm bản đồ).</textarea>
          <div class="row spread" style="margin-top:10px"><span class="chip ${sum ? 'good' : 'warn'}">${sum ? 'Đã duyệt, học viên đang thấy' : 'Chờ Trợ giảng duyệt'}</span><button class="btn primary" id="ok">${sum ? 'Cập nhật' : 'Duyệt và hiện cho học viên'}</button></div></div>`;
        vx.querySelector('#ok').onclick = () => { set('sumOk', true); toast('Tóm tắt đã hiện trên trang buổi'); draw('s'); };
      }
    };
    el.querySelectorAll('[data-x]').forEach((b) => (b.onclick = () => draw(b.dataset.x)));
    draw('ch');
  }

  function taSubs(el) {
    const a = D.assignments.find((x) => x.id === 'a6');
    const rows = D.learners.map((l, i) => ({ n: l.name, st: i % 3 === 0 ? 'Đã nộp' : i % 3 === 1 ? 'Chưa nộp' : 'Đã nộp' }));
    const reminded = get('reminded', false);
    el.innerHTML = `<h1>Bảng nộp bài</h1><div class="row small" style="margin-bottom:10px"><span class="muted">Đề:</span><select style="width:auto"><option>${esc(a.title)} · hạn ${esc(a.due)}</option><option>Customer Journey Map · hạn 23/11</option></select></div>
      <div class="grid g3">${[['Đã nộp', rows.filter((r) => r.st === 'Đã nộp').length], ['Chưa nộp', rows.filter((r) => r.st !== 'Đã nộp').length], ['Hạn còn', '4 ngày']].map(([l, v]) => `<div class="card kpi"><div class="l">${l}</div><div class="v">${v}</div></div>`).join('')}</div>
      <div class="card" style="margin-top:16px"><div class="row spread"><h3>Từng học viên</h3><button class="btn primary sm" id="rm" ${reminded ? 'disabled' : ''}>${reminded ? 'Đã nhắc' : 'Nhắc người chưa nộp'}</button></div>
      <table class="t"><tr><th>Học viên</th><th>Trạng thái</th><th></th></tr>${rows.map((r) => `<tr><td>${esc(r.n)}</td><td><span class="chip ${r.st === 'Đã nộp' ? 'good' : 'warn'}">${r.st}</span></td><td class="num">${r.st === 'Đã nộp' ? '<button class="btn sm" data-v>Xem bài</button>' : ''}</td></tr>`).join('')}</table></div>`;
    el.querySelector('#rm').onclick = () => { set('reminded', true); toast('Đã nhắc qua thông báo và email'); taSubs(el); };
    el.querySelectorAll('[data-v]').forEach((b) => (b.onclick = () => modal('<h3>Bài nộp</h3><p>🔗 figma.com/file/sitemap-demo</p><p class="small muted">Nhận xét do Giảng viên làm trong app Giảng viên.</p><div class="row" style="justify-content:flex-end"><button class="btn" data-close>Đóng</button></div>')));
  }
  function taSlots(el) {
    const sl = get('adSlots', [{ when: 'T5 07/01 · 19:00–19:20', by: null }, { when: 'T5 07/01 · 19:20–19:40', by: 'Vũ Ngọc Lan' }, { when: 'T5 07/01 · 19:40–20:00', by: null }]);
    el.innerHTML = `<h1>Lịch chữa bài cuối khóa</h1><p class="muted">Mở khung giờ, học viên tự chọn trong app.</p><div class="grid g2" style="align-items:start">
      <div class="card"><h3>Mở thêm khung giờ</h3><div class="grid g2"><div><label class="f">Ngày</label><input id="d" value="T7 09/01"></div><div><label class="f">Giờ bắt đầu</label><input id="h" value="10:00"></div></div><label class="f">Số slot 20 phút</label><input id="n" type="number" value="3"><button class="btn primary sm" id="ad" style="margin-top:10px">Mở slot</button></div>
      <div class="card"><h3>Các slot</h3><ul class="list">${sl.map((s) => `<li class="row spread"><span>🗓️ ${esc(s.when)}</span>${s.by ? `<span class="chip brand">${esc(s.by)}</span>` : '<span class="chip">Còn trống</span>'}</li>`).join('')}</ul></div></div>`;
    el.querySelector('#ad').onclick = () => {
      const d = el.querySelector('#d').value, [hh, mm] = el.querySelector('#h').value.split(':').map(Number), n = +el.querySelector('#n').value || 1;
      const add = []; for (let i = 0; i < n; i++) { const a = hh * 60 + mm + i * 20, b = a + 20, f = (x) => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`; add.push({ when: `${d} · ${f(a)}–${f(b)}`, by: null }); }
      set('adSlots', sl.concat(add)); toast(`Đã mở ${n} slot. Học viên nhận thông báo.`); taSlots(el);
    };
  }
  function alerts(el) {
    const t = thr(), extra = get('newAlerts', []);
    const list = D.learners.filter((l) => l.flag).map((l) => ({ name: l.name, why: l.flag })).concat(extra);
    const handled = get('handled', {});
    el.innerHTML = `<h1>Cảnh báo bỏ học</h1><p class="muted">Luật hiện tại: vắng ${t.absent} buổi liền hoặc trễ ${t.late} bài liền. Gửi tới ${t.to.join(', ')}.${role() === 'vh' ? ' <a href="#/vh/canh-bao">Chỉnh ngưỡng</a>' : ''}</p>
      <div class="card"><table class="t"><tr><th>Học viên</th><th>Lý do</th><th>Xử lý</th></tr>${list.map((l) => `<tr><td><b>${esc(l.name)}</b></td><td style="color:var(--crit)">⚠ ${esc(l.why)}</td><td>${handled[l.name] ? `<span class="chip good">${esc(handled[l.name])}</span>` : `<div class="row"><button class="btn sm primary" data-h="${esc(l.name)}" data-v="Đã nhắn hỏi thăm">Nhắn hỏi thăm</button><button class="btn sm" data-h="${esc(l.name)}" data-v="Đã gọi điện">Đã gọi</button></div>`}</td></tr>`).join('')}</table></div>`;
    el.querySelectorAll('[data-h]').forEach((b) => (b.onclick = () => { handled[b.dataset.h] = b.dataset.v + ' · ' + now(); set('handled', handled); toast('Đã ghi nhận. C-level thấy trạng thái xử lý.'); alerts(el); }));
  }

  /* ---------- VẬN HÀNH ---------- */
  function opsClasses(el) {
    const cl = classes();
    el.innerHTML = `<div class="row spread"><h1>Khóa và lớp</h1><button class="btn primary" id="nw">+ Tạo lớp</button></div><p class="muted">Lớp mới tự nhận học viên khi họ thanh toán. Học viên chỉ thấy lớp của mình.</p>
      <div class="card"><table class="t"><tr><th>Lớp</th><th>Thời gian</th><th>Giảng viên</th><th>Trợ giảng</th><th class="num">HV</th><th>Trạng thái</th><th></th></tr>
      ${cl.map((c, i) => `<tr><td><b>${esc(c.course)} ${esc(c.name)}</b></td><td class="small">${esc(c.start)} – ${esc(c.end)}</td><td>${esc(c.gv) || '<span class="chip warn">Chưa gán</span>'}</td><td>${esc(c.ta) || '<span class="chip warn">Chưa gán</span>'}</td><td class="num">${c.students}</td><td><span class="chip ${c.status === 'Đang học' ? 'good' : c.status === 'Tuyển sinh' ? 'brand' : ''}">${esc(c.status)}</span></td><td class="num"><button class="btn sm" data-e="${i}">Gán vai</button></td></tr>`).join('')}</table></div>`;
    const sel = (id, v) => `<select id="${id}"><option value="">– Chọn –</option>${STAFF.map((s) => `<option ${s === v ? 'selected' : ''}>${s}</option>`).join('')}</select>`;
    el.querySelectorAll('[data-e]').forEach((b) => (b.onclick = () => { const c = cl[+b.dataset.e]; modal(`<h3>Gán vai · ${esc(c.course)} ${esc(c.name)}</h3><label class="f">Giảng viên</label>${sel('gv', c.gv)}<label class="f">Trợ giảng</label>${sel('ta', c.ta)}<label class="f">Vận hành phụ trách</label>${sel('vh', 'Ngô Bảo Ngọc')}<label class="f">C-level xem báo cáo</label>${sel('cl', 'Chu Văn An')}
      <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-close>Hủy</button><button class="btn primary" id="ok">Lưu</button></div>`, (m, close) => { m.querySelector('#ok').onclick = () => { c.gv = m.querySelector('#gv').value; c.ta = m.querySelector('#ta').value; set('adClasses', cl); LOG(`Gán vai lớp ${c.name}: GV ${c.gv}, TA ${c.ta}`); toast('Đã gán vai. Người được gán thấy lớp trong app của mình.'); close(); opsClasses(el); }; }); }));
    el.querySelector('#nw').onclick = () => modal(`<h3>Tạo lớp mới</h3><label class="f">Khóa</label><select id="co"><option>UX Design Foundation</option><option>UI Design</option><option>UX Research</option></select><div class="grid g2"><div><label class="f">Tên lớp</label><input id="nm" value="K14"></div><div><label class="f">Học phí</label><input value="6.900.000đ"></div><div><label class="f">Khai giảng</label><input id="st" value="06/04/2027"></div><div><label class="f">Kết thúc</label><input id="en" value="15/06/2027"></div></div>
      <label class="f">Mở bán trên trang thanh toán</label><select><option>Có, mở ngay</option><option>Chưa</option></select>
      <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-close>Hủy</button><button class="btn primary" id="ok">Tạo lớp</button></div>`, (m, close) => { m.querySelector('#ok').onclick = () => { cl.push({ id: 'n' + Date.now(), course: m.querySelector('#co').value, name: m.querySelector('#nm').value, start: m.querySelector('#st').value, end: m.querySelector('#en').value, gv: '', ta: '', students: 0, status: 'Tuyển sinh', expire: '–' }); set('adClasses', cl); LOG('Tạo lớp ' + m.querySelector('#nm').value); toast('Đã tạo lớp. Học viên thanh toán sẽ tự vào lớp này.'); close(); opsClasses(el); }; });
  }
  function opsEnrol(el) {
    const o = get('orders', ORDERS0);
    el.innerHTML = `<h1>Thanh toán và ghi danh</h1><p class="muted">Thanh toán xong, LMS tự tạo tài khoản, ghi danh vào đúng lớp, gửi email đăng nhập. Ở đây chỉ xử lý đơn lỗi.</p>
      <div class="grid g3">${[['Đơn 7 ngày', 23], ['Tự ghi danh thành công', '21/23'], ['Dùng mã giới thiệu', 6]].map(([l, v]) => `<div class="card kpi"><div class="l">${l}</div><div class="v">${v}</div></div>`).join('')}</div>
      <div class="card" style="margin-top:16px"><table class="t"><tr><th>Đơn</th><th>Học viên</th><th>Khóa</th><th class="num">Số tiền</th><th>Mã</th><th>Trạng thái</th><th></th></tr>
      ${o.map((x, i) => `<tr><td>${esc(x.id)}<div class="tiny muted">${esc(x.at)}</div></td><td>${esc(x.name)}<div class="tiny muted">${esc(x.email)}</div></td><td class="small">${esc(x.course)}</td><td class="num">${x.amount.toLocaleString('vi-VN')}đ</td><td>${x.code ? `<span class="chip brand">${esc(x.code)}</span>` : '–'}</td><td><span class="chip ${x.state === 'Đã ghi danh' ? 'good' : x.state === 'Lỗi gửi email' ? 'crit' : 'warn'}">${esc(x.state)}</span></td><td class="num">${x.state === 'Lỗi gửi email' ? `<button class="btn sm primary" data-f="${i}">Gửi lại email</button>` : x.state === 'Chờ đối soát' ? `<button class="btn sm" data-c="${i}">Xác nhận đã nhận tiền</button>` : ''}</td></tr>`).join('')}</table>
      <button class="btn sm" id="man" style="margin-top:10px">+ Ghi danh thủ công (chuyển khoản ngoài)</button></div>`;
    const up = (i, st, msg) => { o[i].state = st; set('orders', o); LOG(`${msg} ${o[i].id}`); toast(msg); opsEnrol(el); };
    el.querySelectorAll('[data-f]').forEach((b) => (b.onclick = () => up(+b.dataset.f, 'Đã ghi danh', 'Đã gửi lại email đăng nhập cho đơn')));
    el.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => up(+b.dataset.c, 'Đã ghi danh', 'Đã đối soát và tự ghi danh đơn')));
    el.querySelector('#man').onclick = () => modal(`<h3>Ghi danh thủ công</h3><label class="f">Họ tên</label><input id="n" value="Lương Thị Hoa"><label class="f">Email</label><input id="e" value="hoa.lt@vidu.vn"><label class="f">Lớp</label><select id="c">${classes().filter((c) => c.status !== 'Đã kết thúc').map((c) => `<option>${esc(c.course)} ${esc(c.name)}</option>`).join('')}</select>
      <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-close>Hủy</button><button class="btn primary" id="ok">Ghi danh và gửi email</button></div>`, (m, close) => { m.querySelector('#ok').onclick = () => { o.unshift({ id: 'DH-' + (2413 + o.length), name: m.querySelector('#n').value, email: m.querySelector('#e').value, course: m.querySelector('#c').value, amount: 6900000, code: '', at: now(), state: 'Đã ghi danh' }); set('orders', o); LOG('Ghi danh thủ công ' + m.querySelector('#n').value); toast('Đã ghi danh và gửi email đăng nhập'); close(); opsEnrol(el); }; });
  }
  function opsExpiry(el) {
    const cl = classes();
    el.innerHTML = `<h1>Hạn xem video và công cụ</h1><p class="muted">Tới hạn, LMS tự thu hồi quyền xem video và link video hết hiệu lực. Sau khóa học viên giữ lại bài tập và slide. Discord vẫn gỡ tay.</p>
      <div class="card"><table class="t"><tr><th>Lớp</th><th>Kết thúc</th><th>Hạn xem video</th><th>Sau hạn còn giữ</th><th>Discord</th></tr>
      ${cl.map((c, i) => `<tr><td><b>${esc(c.course)} ${esc(c.name)}</b></td><td>${esc(c.end)}</td><td><input data-x="${i}" value="${esc(c.expire)}" style="width:110px"></td><td class="small">Bài tập, slide</td><td>${c.status === 'Đã kết thúc' ? (get('discord_' + c.id) ? '<span class="chip good">Đã gỡ</span>' : `<button class="btn sm" data-d="${c.id}">Đánh dấu đã gỡ</button>`) : '<span class="chip">Còn học</span>'}</td></tr>`).join('')}</table>
      <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn primary" id="sv">Lưu hạn</button></div></div>`;
    el.querySelector('#sv').onclick = () => { el.querySelectorAll('[data-x]').forEach((n) => (cl[+n.dataset.x].expire = n.value)); set('adClasses', cl); LOG('Cập nhật hạn xem video'); toast('Đã lưu. LMS tự khóa đúng ngày.'); };
    el.querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => { set('discord_' + b.dataset.d, true); toast('Đã ghi nhận gỡ Discord'); opsExpiry(el); }));
  }
  function opsReferral(el) {
    const r = get('ref', { pct: 10, valid: 90, cond: 'Dán link bài chia sẻ công khai' });
    el.innerHTML = `<h1>Ưu đãi giới thiệu</h1><p class="muted">Học viên chia sẻ chứng chỉ, dán link bài đăng, nhận mã giảm cho khóa sau của chính mình.</p>
      <div class="grid g2" style="align-items:start"><div class="card"><h3>Cài đặt</h3><div class="grid g2"><div><label class="f">Mức giảm (%)</label><input id="p" type="number" value="${r.pct}"></div><div><label class="f">Hiệu lực mã (ngày)</label><input id="v" type="number" value="${r.valid}"></div></div>
        <label class="f">Điều kiện nhận mã</label><select id="c"><option ${r.cond.startsWith('Dán') ? 'selected' : ''}>Dán link bài chia sẻ công khai</option><option ${r.cond.startsWith('Có') ? 'selected' : ''}>Có ít nhất 1 người đăng ký qua link</option></select>
        <button class="btn primary sm" id="sv" style="margin-top:10px">Lưu</button></div>
      <div class="card"><h3>Kết quả K10–K12</h3><table class="t"><tr><th>Khóa</th><th class="num">Chia sẻ</th><th class="num">Lượt bấm</th><th class="num">Đăng ký qua link</th></tr>${[['K10', 19, 240, 9], ['K11', 26, 410, 14], ['K12 (đang học)', 7, 96, 3]].map(([a, b, c, d]) => `<tr><td>${a}</td><td class="num">${b}</td><td class="num">${c}</td><td class="num">${d}</td></tr>`).join('')}</table></div></div>`;
    el.querySelector('#sv').onclick = () => { set('ref', { pct: +el.querySelector('#p').value, valid: +el.querySelector('#v').value, cond: el.querySelector('#c').value }); LOG('Đổi ưu đãi giới thiệu'); toast(`Đã lưu: giảm ${el.querySelector('#p').value}% cho khóa sau`); };
  }
  function opsThreshold(el) {
    const t = thr();
    el.innerHTML = `<h1>Ngưỡng cảnh báo bỏ học</h1><div class="card" style="max-width:640px"><div class="grid g2"><div><label class="f">Số buổi vắng liền</label><input id="a" type="number" value="${t.absent}"></div><div><label class="f">Số bài trễ liền</label><input id="l" type="number" value="${t.late}"></div></div>
      <label class="f">Gửi cảnh báo tới</label><div class="row wrap">${['C-level', 'Trợ giảng', 'Giảng viên', 'Vận hành'].map((r) => `<label class="row small"><input type="checkbox" style="width:auto" value="${r}" ${t.to.includes(r) ? 'checked' : ''}> ${r}</label>`).join('')}</div>
      <div class="row spread" style="margin-top:12px"><a href="#/canh-bao">Xem danh sách cảnh báo</a><button class="btn primary" id="sv">Lưu</button></div></div>`;
    el.querySelector('#sv').onclick = () => { set('thr', { absent: +el.querySelector('#a').value, late: +el.querySelector('#l').value, to: [...el.querySelectorAll('input[type=checkbox]:checked')].map((i) => i.value) }); LOG('Đổi ngưỡng cảnh báo'); toast('Đã lưu ngưỡng'); };
  }
  function opsSecurity(el) {
    const c = cfg();
    const chk = (id, v, l, d) => `<label class="row spread" style="padding:8px 0;border-bottom:1px solid var(--line)"><span><b>${l}</b><div class="small muted">${d}</div></span><input type="checkbox" id="${id}" style="width:auto" ${v ? 'checked' : ''}></label>`;
    el.innerHTML = `<h1>Bảo mật nội dung</h1><p class="muted">Áp cho mọi lớp. Thay đổi có hiệu lực ngay.</p><div class="grid g2" style="align-items:start">
      <div class="card"><h3>Nội dung</h3>${chk('wm', c.wm, 'Watermark động', 'Hiện mờ trên video, slide, PDF; tự đổi vị trí')}
        <label class="f">Nội dung watermark</label><select id="wt">${['Tên + email', 'Email + số điện thoại', 'Mã học viên'].map((o) => `<option ${o === c.wmText ? 'selected' : ''}>${o}</option>`).join('')}</select>
        ${chk('pdf', c.pdf, 'Tài liệu mặc định chỉ xem', 'Tắt tải, in, sao chép chữ')}
        <label class="f">Link video hết hạn sau (phút)</label><input id="lk" type="number" value="${c.linkMin}">
        <div class="card flat" style="margin-top:12px;position:relative;height:120px;background:#111;color:#fff;overflow:hidden"><div style="position:absolute;left:20px;top:44px;opacity:.35;font-size:13px" id="wmv">${c.wm ? 'Nguyễn Minh Anh · minhanh@vidu.vn' : ''}</div><div class="small" style="position:absolute;bottom:8px;right:10px;opacity:.6">Xem trước trên video</div></div></div>
      <div class="card"><h3>Tài khoản</h3><label class="f">Số thiết bị tối đa mỗi học viên</label><input id="dv" type="number" value="${c.devices}">
        ${chk('one', c.oneStream, 'Chỉ 1 phiên xem cùng lúc', 'Đăng nhập chỗ mới thì đăng xuất phiên cũ')}
        ${chk('tf', c.twofa, 'Bắt buộc xác thực 2 bước cho vai quản trị', 'Giảng viên, Trợ giảng, Vận hành, C-level')}
        <p class="small" style="margin-top:10px">Gỡ thiết bị cho từng học viên ở <a href="#/ho-tro">Hỗ trợ → Tra cứu tài khoản</a>.</p></div></div>
      <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" id="sv">Lưu cài đặt</button></div>`;
    el.querySelector('#wt').onchange = (e) => (el.querySelector('#wmv').textContent = e.target.value === 'Mã học viên' ? 'HV-K12-001' : e.target.value === 'Tên + email' ? 'Nguyễn Minh Anh · minhanh@vidu.vn' : 'minhanh@vidu.vn · 0912 345 678');
    el.querySelector('#wm').onchange = (e) => (el.querySelector('#wmv').style.display = e.target.checked ? '' : 'none');
    el.querySelector('#sv').onclick = () => { set('secCfg', { wm: el.querySelector('#wm').checked, wmText: el.querySelector('#wt').value, devices: +el.querySelector('#dv').value, oneStream: el.querySelector('#one').checked, linkMin: +el.querySelector('#lk').value, twofa: el.querySelector('#tf').checked, pdf: el.querySelector('#pdf').checked }); LOG('Đổi cài đặt bảo mật'); toast('Đã lưu cài đặt bảo mật'); };
  }
  function opsLog(el) {
    const audit = get('audit', []);
    el.innerHTML = `<h1>Nhật ký truy cập</h1><p class="muted">Ai xem nội dung nào, lúc nào, từ thiết bị nào. Dùng khi nghi lộ video hoặc chia sẻ tài khoản.</p>
      <div class="row wrap" style="margin-bottom:10px"><input id="q" placeholder="Lọc theo học viên hoặc nội dung" style="max-width:320px"><label class="row small"><input type="checkbox" id="w" style="width:auto"> Chỉ truy cập bất thường</label><button class="btn sm" id="ex">Xuất CSV</button></div>
      <div class="card"><table class="t" id="tb"></table></div>
      <div class="card" style="margin-top:16px"><h3>Thao tác của nhân sự</h3>${audit.length ? `<ul class="list">${audit.map((a) => `<li class="small"><b>${esc(a.who)}</b> · ${esc(a.text)} <span class="muted">· ${esc(a.at)}</span></li>`).join('')}</ul>` : '<div class="empty">Chưa có thao tác nào trong phiên demo</div>'}</div>`;
    const draw = () => {
      const q = el.querySelector('#q').value.toLowerCase(), w = el.querySelector('#w').checked;
      const rows = LOGS.filter((l) => (!w || l.warn) && (!q || (l.who + l.what).toLowerCase().includes(q)));
      el.querySelector('#tb').innerHTML = `<tr><th>Thời điểm</th><th>Học viên</th><th>Nội dung</th><th>Thiết bị · IP</th></tr>` + rows.map((l) => `<tr><td class="small">${esc(l.at)}</td><td>${esc(l.who)}</td><td>${l.warn ? '<span class="chip crit">⚠</span> ' : ''}${esc(l.what)}</td><td class="small">${esc(l.dev)}</td></tr>`).join('');
    };
    el.querySelector('#q').oninput = draw; el.querySelector('#w').onchange = draw; el.querySelector('#ex').onclick = () => toast('Demo: đã xuất file nhat-ky-truy-cap.csv'); draw();
  }
  function profile(el) {
    const a = store.get('auth', {});
    el.innerHTML = `<h1>Hồ sơ</h1><div class="card" style="max-width:560px"><div class="row"><div class="av" style="width:48px;height:48px;font-size:16px">${a.role === 'ta' ? 'TH' : 'BN'}</div><div><b>${esc(a.label)}</b><div class="small muted">${esc(a.email)} · ${esc(a.roleName)}</div></div></div>
      <label class="f">Số điện thoại</label><input value="0987 654 321"><label class="f">Đổi mật khẩu</label><input type="password" placeholder="Mật khẩu mới">
      <p class="small" style="margin-top:10px">🔐 Xác thực 2 bước: <span class="chip good">Đang bật</span></p>
      <div class="row spread" style="margin-top:12px"><button class="btn" id="lo">Đăng xuất</button><button class="btn primary" onclick="U.toast('Đã lưu')">Lưu</button></div></div>`;
    el.querySelector('#lo').onclick = () => { store.set('auth', null); location.hash = ''; location.reload(); };
  }

  const routes = [
    { path: '/tong-quan', render: home },
    { path: '/ho-tro', render: support },
    { path: '/thong-bao', render: notices },
    { path: '/thong-bao/soan', render: compose },
    { path: '/canh-bao', render: alerts },
    { path: '/ho-so', render: profile },
    { path: '/ta/buoi', render: taSessions },
    { path: '/ta/buoi/:id', render: taSession },
    { path: '/ta/buoi/:id/:t', render: taSession },
    { path: '/ta/lich-mo', render: taUnlock },
    { path: '/ta/video', render: taVideo },
    { path: '/ta/nop-bai', render: taSubs },
    { path: '/ta/lich-chua-bai', render: taSlots },
    { path: '/vh/khoa-lop', render: opsClasses },
    { path: '/vh/ghi-danh', render: opsEnrol },
    { path: '/vh/han-xem', render: opsExpiry },
    { path: '/vh/uu-dai', render: opsReferral },
    { path: '/vh/canh-bao', render: opsThreshold },
    { path: '/vh/bao-mat', render: opsSecurity },
    { path: '/vh/nhat-ky', render: opsLog },
  ];
  window.Admin = { routes, role };
})();
