/* Màn hình học viên dùng chung cho cả 2 phương án. */
(function () {
  const D = window.DATA, { esc, fmtT, pct, store, toast, modal } = window.U;
  const ses = (id) => D.sessions.find((s) => s.id === id);
  const V = D.video;
  const ses2 = (id) => ses(id) || { no: '–', title: '' };

  /* ---------- Trạng thái học viên (lưu trong trình duyệt) ---------- */
  const st = {
    notes() { return store.get('notes', [
      { t: 2105, text: 'Case bảo hiểm: chia bước khai sức khỏe thành 3 màn → +18% hoàn thành. Dùng cho bài cuối.' },
      { t: 5400, text: 'Vẽ đường cảm xúc theo dữ liệu, không vẽ cho đẹp.' },
    ]); },
    setNotes(n) { store.set('notes', n); },
  };
  function asgStatus(a) {
    const g = S.grades()[a.id];
    if (g) return { key: 'graded', score: g.score, feedback: g.feedback };
    const s = S.subs()[a.id];
    if (s) return { key: 'received', at: s.at, file: s.file };
    if (a.status === 'graded') return { key: 'graded', score: a.score, feedback: a.feedback };
    return { key: a.status };
  }
  const STATUS = {
    graded: ['good', 'Đã chấm'], received: ['brand', 'Đã nhận'], late: ['crit', 'Quá hạn'], todo: ['', 'Chưa nộp'],
  };
  const chipFor = (a) => { const s = asgStatus(a); const [c, l] = STATUS[s.key]; return `<span class="chip ${c}">${l}</span>`; };

  function gradState() {
    const crit = S.crit(); const ex = S.assignments().filter((a) => !a.final);
    const done = ex.filter((a) => ['graded', 'received'].includes(asgStatus(a).key)).length;
    const finalA = S.assignments().find((a) => a.final);
    const finalDone = asgStatus(finalA).key !== 'todo';
    const sim = store.get('simGrad', false);
    return { done, total: ex.length, ratio: done / ex.length, finalDone, sim,
      crit, ok: sim || (done / ex.length >= crit.pct / 100 && (finalDone || !crit.final)) };
  }

  /* ---------- Trang chủ học viên (F-34, F-06) ---------- */
  function classBar() {
    const cls = S.classes(), cur = S.curClass();
    const name = (id) => (id === 'ur04' ? 'UX Research K04 · sắp khai giảng' : `${D.course.name} ${D.course.cohort} · đang học`);
    if (cls.length < 2) return '';
    return `<div class="row small" style="margin-bottom:12px"><span class="muted">Lớp:</span><select id="cls" style="width:auto">${cls.map((c) => `<option value="${c}" ${c === cur ? 'selected' : ''}>${name(c)}</option>`).join('')}</select></div>`;
  }
  function bindClassBar(el, rerender) { const c = el.querySelector('#cls'); if (c) c.onchange = () => { S.setCurClass(c.value); rerender(); }; }
  function home(el, opts = {}) {
    if (S.curClass() === 'ur04') return preCourse(el, opts);
    const next = D.sessions.find((s) => s.next);
    const late = S.assignments().filter((a) => asgStatus(a).key === 'late');
    const todo = S.assignments().filter((a) => asgStatus(a).key === 'todo' && !a.final);
    const mk = S.makeup(); const mkLeft = ['p1', 'p2', 'slide', 'hw'].filter((k) => !mk[k]).length;
    const cont = D.sessions.find((s) => s.id === 's5');
    const unread = S.notifs('hv').filter((n) => n.unread).length;
    const grade = S.assignments().find((a) => S.grades()[a.id]);
    el.innerHTML = `${classBar()}
      <div class="row spread wrap" style="margin-bottom:16px">
        <div><h1>Chào ${esc(D.me.name.split(' ').pop())} 👋</h1><div class="muted">${esc(D.course.name)} ${esc(D.course.cohort)} · Giảng viên ${esc(D.course.instructor)}</div></div>
        <div class="row"><button class="btn ghost" data-act="issue">🛟 Báo lỗi truy cập</button><a class="btn" href="#/thong-bao">🔔 ${unread ? `<span class="chip crit">${unread}</span>` : ''}</a></div>
      </div>
      <div class="grid g3">
        <div class="card" style="grid-column:span 2;border-color:#c9d7ff;background:linear-gradient(135deg,#fff,#f3f6ff)">
          <div class="chip brand">Buổi tới</div>
          <h2 style="margin-top:8px">Buổi ${next.no}: ${esc(next.title)}</h2>
          <p class="muted">${next.date} · ${next.time} · Google Meet</p>
          <p class="small"><b>Cần chuẩn bị:</b> xem lại sitemap của bạn, mang theo giấy bút để vẽ wireframe.</p>
          <div class="row wrap">
            <a class="btn primary" href="#/buoi/${next.id}">Mở trang buổi học</a>
            <button class="btn" data-act="meet">Vào lớp (Meet)</button>
            <button class="btn ghost" data-act="absent">Báo nghỉ</button>
          </div>
        </div>
        <div class="card">
          <h3>Tiến độ khóa</h3>
          <div class="kpi"><div class="v">${pct(D.course.progress)}</div><div class="l">8/12 buổi · Module 3</div></div>
          <div class="bar" style="margin:10px 0"><i style="width:${D.course.progress * 100}%"></i></div>
          <a href="#/chung-chi" class="small">Điều kiện tốt nghiệp →</a>
        </div>
      </div>
      ${grade ? `<div class="card flat" style="margin-top:16px;background:var(--good-soft);border-color:#b7e4c0">📝 Giảng viên đã nhận xét bài <b>${esc(grade.title)}</b>: ${esc(S.grades()[grade.id].score)}. <a href="#/bai-tap/${grade.id}">Xem nhận xét</a></div>` : ''}
      <h2 style="margin:22px 0 10px">Việc cần làm</h2>
      <div class="card"><ul class="list">
        ${late.map((a) => `<li class="row spread wrap"><div><span class="chip crit">Quá hạn ${a.due}</span> <b>${esc(a.title)}</b><div class="small muted">Buổi ${ses2(a.session).no}</div></div><a class="btn sm primary" href="#/bai-tap/${a.id}">Nộp bài</a></li>`).join('')}
        ${mkLeft ? `<li class="row spread wrap"><div><span class="chip warn">Học bù</span> <b>Buổi 3: Quan sát và nhật ký người dùng</b><div class="small muted">Bạn đã nghỉ buổi này. Còn ${mkLeft}/4 việc cần bù.</div></div><a class="btn sm" href="#/buoi/s3?bu=1">Học bù</a></li>` : '<li><span class="chip good">✓ Đã bù xong buổi 3</span></li>'}
        <li class="row spread wrap"><div><span class="chip brand">Xem tiếp</span> <b>Buổi ${cont.no}: ${esc(cont.title)}</b><div class="small muted">Đã xem ${pct(cont.watched)} · dừng ở 1:17:40</div></div><a class="btn sm" href="#/buoi/${cont.id}/4660">Xem tiếp</a></li>
        ${todo.map((a) => `<li class="row spread wrap"><div><span class="chip">Hạn ${a.due}</span> <b>${esc(a.title)}</b></div><a class="btn sm" href="#/bai-tap/${a.id}">Xem đề</a></li>`).join('')}
      </ul></div>
      ${S.tickets().length ? `<h2 style="margin:22px 0 10px">Yêu cầu hỗ trợ của bạn</h2><div class="card"><ul class="list">${S.tickets().map((t) => `<li class="row spread"><span>${esc(t.type)} · <span class="small muted">${esc(t.at)}</span></span><span class="chip ${t.done ? 'good' : 'warn'}">${t.done ? 'Đã xử lý' : 'Trợ giảng đang xử lý'}</span></li>`).join('')}</ul></div>` : ''}
      ${opts.extra || ''}`;
    bindClassBar(el, () => home(el, opts));
    el.querySelector('[data-act=meet]').onclick = () => toast('Demo: mở Google Meet của lớp. Trợ giảng điểm danh trên LMS.');
    el.querySelector('[data-act=absent]').onclick = () => absentForm(next);
    el.querySelector('[data-act=issue]').onclick = () => issueForm(() => home(el, opts));
  }

  /* Lớp sắp khai giảng: khảo sát đầu vào, chuẩn bị buổi 1 */
  function preCourse(el, opts) {
    const c = window.Auth ? Auth.COURSE_NEXT : { name: 'UX Research K04', start: '15/01/2027' };
    const done = !!S.intake();
    el.innerHTML = `${classBar()}<h1>${esc(c.name)}</h1><p class="muted">Khai giảng ${c.start} · Giảng viên ${esc(c.instructor || '')}</p>
      <div class="grid g2" style="align-items:start">
        <div class="card"><h3>Trước buổi 1</h3>
          <div class="step"><span class="ic ok">✓</span><div><b>Thanh toán và ghi danh</b><div class="small muted">Tự động, đã xong</div></div></div>
          <div class="step"><span class="ic ${done ? 'ok' : 'no'}">${done ? '✓' : '2'}</span><div><b>Khảo sát đầu vào (3 phút)</b><div class="small muted">${done ? 'Đã gửi. Giảng viên sẽ xem trước buổi 1.' : '<a href="#/khao-sat">Làm khảo sát</a>'}</div></div></div>
          <div class="step"><span class="ic no">3</span><div><b>Tham gia Discord của lớp</b><div class="small muted"><a href="#" onclick="U.toast('Demo: mở lời mời Discord');return false">Nhận lời mời</a></div></div></div>
        </div>
        <div class="card"><h3>Lộ trình</h3><ul class="list"><li class="lock">🔒 Module 1: Lập kế hoạch nghiên cứu · mở 15/01</li><li class="lock">🔒 Module 2: Phỏng vấn và quan sát · mở 29/01</li><li class="lock">🔒 Module 3: Tổng hợp insight · mở 12/02</li></ul></div>
      </div>`;
    bindClassBar(el, () => home(el, opts));
  }

  /* Khảo sát đầu vào (F-23) */
  function intake(el) {
    const v = S.intake() || {};
    el.innerHTML = `<h1>Khảo sát đầu vào</h1><p class="muted">Giúp Giảng viên hiểu lớp trước buổi 1. Chỉ Giảng viên và Trợ giảng thấy câu trả lời.</p>
      <div class="card" style="max-width:640px">
        <label class="f">Bạn đang làm công việc gì?</label><select id="job">${['Designer', 'Product manager', 'Developer', 'Sinh viên', 'Trái ngành, muốn chuyển nghề'].map((o) => `<option ${v.job === o ? 'selected' : ''}>${o}</option>`).join('')}</select>
        <label class="f">Kinh nghiệm UX</label><select id="exp">${['Chưa có', 'Dưới 1 năm', '1–3 năm', 'Trên 3 năm'].map((o) => `<option ${v.exp === o ? 'selected' : ''}>${o}</option>`).join('')}</select>
        <label class="f">Mục tiêu khi học khóa này</label><textarea id="goal" placeholder="VD: tự làm được phỏng vấn người dùng cho sản phẩm ở công ty">${esc(v.goal || '')}</textarea>
        <label class="f">Bạn muốn Giảng viên lưu ý điều gì?</label><input id="note" value="${esc(v.note || '')}" placeholder="Không bắt buộc">
        <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" id="ok">Gửi khảo sát</button></div></div>`;
    el.querySelector('#ok').onclick = () => {
      S.setIntake({ job: el.querySelector('#job').value, exp: el.querySelector('#exp').value, goal: el.querySelector('#goal').value || 'Làm được nghiên cứu người dùng', note: el.querySelector('#note').value });
      S.pushNotif({ to: 'gv', text: `${D.me.name} vừa gửi khảo sát đầu vào.`, kind: 'Lớp' });
      toast('Đã gửi khảo sát. Cảm ơn bạn!'); location.hash = '/trang-chu';
    };
  }

  /* Báo lỗi truy cập (F-04) */
  function issueForm(after) {
    modal(`<h2>Báo lỗi truy cập</h2><p class="muted small">Trợ giảng nhận ngay và thấy tình trạng tài khoản của bạn để sửa tại chỗ.</p>
      <label class="f">Bạn gặp lỗi gì?</label><select id="ty"><option>Không đăng nhập được</option><option>Không xem được video</option><option>Không vào được lớp Meet</option><option>Không thấy tài liệu buổi học</option></select>
      <label class="f">Mô tả thêm</label><textarea placeholder="VD: video buổi 5 báo lỗi khi mở trên điện thoại"></textarea>
      <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" data-close>Hủy</button><button class="btn primary" id="ok">Gửi</button></div>`,
    (m, close) => (m.querySelector('#ok').onclick = () => {
      const t = { type: m.querySelector('#ty').value, at: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }), done: false };
      S.addTicket(t); close(); toast('Đã gửi. Trợ giảng Thu Hà đang xử lý.'); after && after();
      setTimeout(() => { const all = S.tickets(); all[all.length - 1].done = true; store.set('tickets', all); S.pushNotif({ text: `Trợ giảng đã xử lý lỗi "${t.type}". Bạn thử lại nhé.`, kind: 'Hỗ trợ' }); toast('🔔 Trợ giảng đã xử lý lỗi của bạn'); }, 5000);
    }));
  }

  function absentForm(s) {
    modal(`<h2>Báo nghỉ buổi ${s.no}</h2><p class="muted small">${esc(s.title)} · ${s.date}</p>
      <label class="f">Lý do</label><select><option>Bận công việc</option><option>Ốm</option><option>Việc gia đình</option><option>Khác</option></select>
      <label class="f">Ghi chú cho Trợ giảng (không bắt buộc)</label><textarea placeholder="VD: em xem lại video tối thứ Tư"></textarea>
      <p class="small muted">Sau buổi học, LMS sẽ chỉ cho bạn những phần chính cần xem bù và bài tập của buổi.</p>
      <div class="row" style="justify-content:flex-end"><button class="btn" data-close>Hủy</button><button class="btn primary" data-ok>Gửi báo nghỉ</button></div>`,
    (m, close) => (m.querySelector('[data-ok]').onclick = () => { close(); toast('Đã gửi. Trợ giảng Thu Hà sẽ thấy trong danh sách vắng buổi ' + s.no + '.'); }));
  }

  /* ---------- Lộ trình theo module (drip content) ---------- */
  function roadmap(el) {
    el.innerHTML = `<h1>Lộ trình khóa học</h1><p class="muted">Nội dung mở theo lịch của từng module. Trợ giảng có thể mở sớm cho từng bạn khi cần.</p>
      <div class="col">${D.modules.map((m) => {
        const list = D.sessions.filter((s) => s.module === m.id);
        const locked = m.state === 'locked' && !store.get('m4open', false);
        return `<div class="card ${locked ? '' : ''}">
          <div class="row spread wrap"><h3>${esc(m.name)}</h3>
            ${m.state === 'done' ? '<span class="chip good">Đã học xong</span>' : locked ? `<span class="chip">🔒 Mở ngày ${m.unlock}</span>` : '<span class="chip brand">Đang học</span>'}</div>
          <ul class="list">${list.map((s) => `<li class="row spread wrap ${locked ? 'lock' : ''}">
            <div><b>Buổi ${s.no}: ${esc(s.title)}</b><div class="small muted">${s.date}
              ${s.attended === true ? ' · Có mặt' : s.attended === false ? ' · <span style="color:var(--crit)">Vắng</span>' : ''}
              ${s.watched ? ` · Đã xem video ${pct(s.watched)}` : ''}</div></div>
            ${locked ? '<span class="small muted">Chưa mở</span>' : `<a class="btn sm" href="#/buoi/${s.id}">${s.next ? 'Chuẩn bị' : 'Mở'}</a>`}
          </li>`).join('')}</ul></div>`;
      }).join('')}</div>`;
  }

  /* ---------- Trang buổi học: video có mục lục, xem nhanh, tìm kiếm, tương tác, ghi chú ---------- */
  function session(el, params) {
    const s = ses(params.id) || ses('s5');
    const q = new URLSearchParams(location.hash.split('?')[1] || '');
    const startT = Number(params.t || 0);
    const asg = S.assignments().filter((a) => a.session === s.id).pop();
    const upcoming = s.attended === null;
    el.innerHTML = `
      <div class="small muted"><a href="#/lo-trinh">Lộ trình</a> › ${esc(D.modules.find((m) => m.id === s.module).name)}</div>
      <div class="row spread wrap" style="margin:6px 0 12px">
        <div><h1>Buổi ${s.no}: ${esc(s.title)}</h1><div class="muted small">${s.date}${s.time ? ' · ' + s.time : ''} · Giảng viên ${esc(D.course.instructor)} · Trợ giảng ${esc(D.course.ta)}</div></div>
        <div class="row">${s.attended === true ? '<span class="chip good">✓ Đã điểm danh</span>' : s.attended === false ? '<span class="chip warn">Vắng · cần học bù</span>' : '<span class="chip brand">Sắp diễn ra</span>'}</div>
      </div>
      ${s.makeup ? `<div class="card" id="mk" style="margin-bottom:14px;border-color:#f3d48a;background:#fffdf5"></div>` : ''}
      <div class="tabs" role="tablist">
        <button data-tab="video" class="on">Video buổi học</button><button data-tab="docs">Slide và tài liệu</button>
        <button data-tab="hw">Bài tập${asg ? ' (1)' : ''}</button><button data-tab="form">Phản hồi buổi</button>
      </div>
      <div id="tab"></div>`;
    const tab = el.querySelector('#tab');
    const tabs = {
      video: () => upcoming ? (tab.innerHTML = `<div class="grid g2" style="align-items:start"><div class="card"><h3>Trong buổi học</h3><ul class="list">
          <li class="row spread"><span>🎥 Vào lớp trên Google Meet · ${s.time}</span><button class="btn sm primary" onclick="U.toast('Demo: mở Google Meet')">Vào lớp</button></li>
          <li class="row spread"><span>🎮 Game trong buổi: "Đúng hay sai: nguyên tắc wireframe"</span><a class="btn sm" href="#/game">Vào game</a></li>
          <li class="row spread"><span>📝 Phản hồi cuối buổi (Tally)</span><span class="chip">Mở sau buổi</span></li></ul></div>
        <div class="card"><h3>Video buổi học</h3><p class="muted small">Video có sau buổi học khoảng 2 giờ, kèm mục lục tự động và tóm tắt.</p><button class="btn" id="ab">Báo nghỉ buổi này</button></div></div>`, tab.querySelector('#ab').onclick = () => absentForm(s)) : videoTab(tab, s, startT, q.get('bu') || s.makeup),
      docs: () => docsTab(tab, s),
      hw: () => asg ? (tab.innerHTML = '', assignmentCard(tab, asg)) : (tab.innerHTML = '<div class="card empty">Buổi này không có bài tập.</div>'),
      form: () => formTab(tab, s),
    };
    el.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => {
      el.querySelectorAll('[data-tab]').forEach((x) => x.classList.toggle('on', x === b));
      if (window.__cleanup) { window.__cleanup(); window.__cleanup = null; }
      tabs[b.dataset.tab]();
    }));
    tabs.video();
    const mk = el.querySelector('#mk');
    if (mk) {
      const items = [['p1', 'Xem phần chính 1: Customer Journey Map là gì (24 phút)', () => location.hash = '/buoi/s3/540?bu=1'], ['p2', 'Xem phần chính 2: Case study bảo hiểm online (14 phút)', () => location.hash = '/buoi/s3/1980?bu=1'],
        ['slide', 'Đọc slide buổi 3', () => el.querySelector('[data-tab=docs]').click()], ['hw', 'Làm bài tập buổi 3', () => toast('Buổi 3 không có BTVN riêng, đánh dấu là xong')]];
      const paintMk = () => { const m = S.makeup(); const left = items.filter(([k]) => !m[k]).length;
        mk.innerHTML = `<div class="row spread"><h3>📋 Danh sách học bù buổi ${s.no}</h3><span class="chip ${left ? 'warn' : 'good'}">${left ? `Còn ${left}/4` : '✓ Đã bù xong'}</span></div><p class="small muted">Bạn đã báo nghỉ buổi này. Chỉ cần làm các việc dưới đây để theo kịp lớp.</p>
          ${items.map(([k, l]) => `<div class="row spread" style="padding:6px 0;border-top:1px solid var(--line)"><label class="row small"><input type="checkbox" style="width:auto" data-k="${k}" ${m[k] ? 'checked' : ''}> ${l}</label><button class="btn sm ghost" data-go="${k}">Mở</button></div>`).join('')}`;
        mk.querySelectorAll('[data-k]').forEach((c) => (c.onchange = () => { S.setMakeup(c.dataset.k, c.checked); if (!items.filter(([k]) => !S.makeup()[k]).length) toast('🎉 Đã bù xong buổi 3. Trợ giảng sẽ thấy.'); paintMk(); }));
        mk.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => { S.setMakeup(b.dataset.go, true); items.find(([k]) => k === b.dataset.go)[2](); paintMk(); })); };
      paintMk();
    }
  }

  function videoTab(root, s, startT, makeup) {
    const ch = S.chapters(), QS = S.questions(), mainDur = ch.reduce((acc, c, i) => acc + (c.main ? (ch[i + 1]?.t ?? V.duration) - c.t : 0), 0);
    let t = startT, playing = false, speed = 1, mainOnly = !!makeup, timer, lastT = t, side = 'toc', query = '';
    root.innerHTML = `
      ${makeup ? `<div class="card flat" style="background:var(--warn-soft);border-color:#f3d48a;margin-bottom:12px"><b>Bạn đã nghỉ buổi này.</b> Chế độ "Chỉ phần chính" đã bật để bạn bù nhanh: ${Math.round(mainDur / 60)} phút thay vì ${Math.round(V.duration / 60)} phút.</div>` : ''}
      <details class="card flat" style="margin-bottom:12px"><summary style="cursor:pointer;font-weight:700">📄 Tóm tắt buổi (AI tạo, Trợ giảng đã duyệt) · đọc trong 1 phút</summary>
        <ul style="margin:10px 0 0;padding-left:18px"><li>Journey map kể câu chuyện người dùng theo thời gian, gồm hành động, suy nghĩ, cảm xúc, điểm chạm.</li><li>Điểm đau phải có bằng chứng: trích dẫn, số liệu, quan sát.</li>
        <li><b>Case study:</b> bảo hiểm online (chia bước khai sức khỏe, +18% hoàn thành) · bệnh viện (thông báo đẩy kèm bản đồ).</li><li>BTVN: journey map cho đề tài cá nhân, hạn 23:00 thứ Hai.</li></ul></details>
      <div class="grid" style="grid-template-columns:minmax(0,1.7fr) minmax(280px,1fr);align-items:start" id="vg">
        <div>
          <div class="player">
            <div class="screen"><div class="ch" id="chT"></div><div class="ty" id="chY"></div><div class="wm" id="wm" style="left:6%;top:8%">${esc(D.me.name)} · ${esc(D.me.email)}</div><div id="ov"></div></div>
            <div style="background:#151b2b;padding:6px 14px 0"><div class="timeline" id="tl"><div class="track"></div>
                ${ch.map((c, i) => { const e = ch[i + 1]?.t ?? V.duration; return `<div class="seg ${c.main ? 'main' : ''}" style="left:${(c.t / V.duration) * 100}%;width:${((e - c.t) / V.duration) * 100}%"></div>`; }).join('')}
                <div class="played" id="pl"></div>
                ${QS.map((q) => `<div class="qdot" style="left:${(q.t / V.duration) * 100}%" title="Câu hỏi tương tác"></div>`).join('')}
                <div class="head" id="hd"></div></div></div>
            <div class="ctrl">
              <button id="pp" aria-label="Phát">▶</button><button id="b10" title="Lùi 10 giây">−10s</button><button id="f30" title="Tới 30 giây">+30s</button>
              <span class="tiny" id="tm" style="font-variant-numeric:tabular-nums;min-width:120px;flex:1"></span>
              
              <select id="sp" style="width:auto;background:#151b2b;color:#fff;border-color:#39425a;padding:4px 6px"><option value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option><option value="60">60× (tua demo)</option></select>
              <button id="mo" class="${mainOnly ? 'on' : ''}" title="Chỉ phát các phần chính Giảng viên đã duyệt">⚡ Chỉ phần chính</button>
            </div>
          </div>
          <div class="row wrap small muted" style="margin-top:8px;gap:16px">
            <span><span class="chip" style="background:#7fb0ff;color:#0e1320">▬</span> Phần chính (${Math.round(mainDur / 60)} phút / ${Math.round(V.duration / 60)} phút)</span>
            <span><span class="chip" style="background:#ffb020;color:#0e1320">●</span> Câu hỏi tương tác</span>
            <span>🔒 Video chỉ xem trong LMS, có watermark theo tài khoản</span>
          </div>
          <div class="card" style="margin-top:12px">
            <div class="row spread"><h3>Ghi chú tại <span id="nt" style="color:var(--brand-ink)"></span></h3><span class="small muted">Ghi chú tự gắn giây video</span></div>
            <textarea id="ntx" placeholder="Ghi lại ý bạn muốn nhớ… (video không dừng khi bạn gõ)"></textarea>
            <div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn primary sm" id="ns">Lưu ghi chú</button></div>
          </div>
        </div>
        <div class="card" style="padding:12px">
          <div class="tabs" style="margin-bottom:8px"><button data-s="toc" class="on">Mục lục</button><button data-s="search">Tìm trong video</button><button data-s="notes">Ghi chú</button><button data-s="ai">Hỏi AI</button></div>
          <div id="side" style="max-height:560px;overflow:auto"></div>
        </div>
      </div>`;
    const $ = (id) => root.querySelector('#' + id);
    const curIdx = () => { let k = 0; ch.forEach((c, i) => { if (t >= c.t) k = i; }); return k; };
    function seek(x, play) { t = Math.max(0, Math.min(V.duration - 1, x)); lastT = t; if (play) setPlay(true); paint(true); }
    function setPlay(p) { playing = p; $('pp').textContent = p ? '❚❚' : '▶'; }
    function paint(full) {
      const c = ch[curIdx()];
      $('chT').textContent = c.title; $('chY').textContent = `${c.type}${c.main ? ' · Phần chính' : ''} · Buổi ${s.no}`;
      $('tm').textContent = `${fmtT(t)} / ${fmtT(V.duration)}`; $('nt').textContent = fmtT(t);
      const p = (t / V.duration) * 100; $('pl').style.width = p + '%'; $('hd').style.left = p + '%';
      if (full || side === 'toc') renderSide();
    }
    function renderSide() {
      const box = $('side'), ci = curIdx();
      if (side === 'toc') {
        box.innerHTML = ch.map((c, i) => `<div class="chap ${i === ci ? 'cur' : ''} ${mainOnly && !c.main ? 'dim' : ''}" data-t="${c.t}">
          <span class="tm">${fmtT(c.t)}</span><div><div style="font-weight:${c.main ? 700 : 500}">${esc(c.title)}</div>
          <div class="tiny muted">${esc(c.type)}${c.main ? ' · <span style="color:var(--brand-ink)">Phần chính</span>' : ''}</div></div></div>`).join('');
      } else if (side === 'search') {
        if (!box.querySelector('#sq')) {
          box.innerHTML = `<input id="sq" placeholder="VD: bảo hiểm, cảm xúc, nhóm 2…" value="${esc(query)}"><div class="tiny muted" style="margin:6px 2px">Tìm trong mục lục, lời giảng và ghi chú của bạn. Bấm kết quả để nhảy đúng giây.</div><div id="sr"></div>`;
          box.querySelector('#sq').oninput = (e) => { query = e.target.value; results(); }; results();
          setTimeout(() => box.querySelector('#sq').focus(), 0);
        }
      } else if (side === 'ai') {
        if (!box.querySelector('#aq')) {
          box.innerHTML = `<div class="chip warn" style="margin-bottom:6px">Thử nghiệm · chưa ưu tiên MVP</div><div id="chat" class="col" style="gap:8px"><div class="card flat small" style="background:#f8fafc">Xin chào! Hỏi mình bất cứ điều gì về các buổi đã học, mình trả lời kèm link tới đúng giây video.</div></div>
            <div class="row" style="margin-top:8px"><input id="aq" placeholder="VD: điểm đau cần dựa vào đâu?"><button class="btn primary sm" id="as">Hỏi</button></div>`;
          const ask = () => { const q = box.querySelector('#aq').value.trim(); if (!q) return; const chat = box.querySelector('#chat');
            const words = q.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
            const hits = V.transcript.map((x) => ({ ...x, sc: words.filter((w) => x.text.toLowerCase().includes(w)).length })).filter((x) => x.sc).sort((a, b) => b.sc - a.sc).slice(0, 2);
            chat.insertAdjacentHTML('beforeend', `<div class="card flat small" style="align-self:flex-end;background:var(--brand-soft)">${esc(q)}</div>`);
            chat.insertAdjacentHTML('beforeend', `<div class="card flat small">${hits.length ? 'Theo bài giảng: ' + hits.map((h) => `"${esc(h.text)}" <a href="#" data-t="${h.t}">▶ ${fmtT(h.t)}</a>`).join('<br>') : 'Mình chưa tìm thấy trong bài giảng. Bạn hỏi thêm trên Discord của lớp nhé.'}</div>`);
            box.querySelector('#aq').value = ''; chat.querySelectorAll('[data-t]').forEach((n) => (n.onclick = (e) => { e.preventDefault(); seek(+n.dataset.t, true); })); };
          box.querySelector('#as').onclick = ask; box.querySelector('#aq').onkeydown = (e) => e.key === 'Enter' && ask();
        }
        return;
      } else {
        const n = st.notes().slice().sort((a, b) => a.t - b.t);
        box.innerHTML = n.length ? n.map((x, i) => `<div class="chap" data-t="${x.t}"><span class="tm">${fmtT(x.t)}</span><div style="flex:1">${esc(x.text)}</div><button class="btn ghost sm" data-del="${i}" title="Xóa">✕</button></div>`).join('') : '<div class="empty">Chưa có ghi chú.</div>';
        box.querySelectorAll('[data-del]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); const all = st.notes().slice().sort((a, b) => a.t - b.t); all.splice(+b.dataset.del, 1); st.setNotes(all); renderSide(); }));
      }
      box.querySelectorAll('[data-t]').forEach((n) => (n.onclick = () => seek(+n.dataset.t, true)));
    }
    function results() {
      const box = $('sr'), qq = query.trim().toLowerCase();
      if (!qq) { box.innerHTML = '<div class="tiny muted" style="padding:8px">Gợi ý: <a href="#" data-q="bảo hiểm">bảo hiểm</a> · <a href="#" data-q="điểm đau">điểm đau</a> · <a href="#" data-q="nhóm">nhóm</a></div>';
        box.querySelectorAll('[data-q]').forEach((a) => (a.onclick = (e) => { e.preventDefault(); query = a.dataset.q; $('sq').value = query; results(); })); return; }
      const hl = (txt) => esc(txt).replace(new RegExp('(' + qq.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi'), '<mark>$1</mark>');
      const hits = [
        ...ch.filter((c) => c.title.toLowerCase().includes(qq)).map((c) => ({ t: c.t, src: 'Mục lục', text: c.title })),
        ...V.transcript.filter((c) => c.text.toLowerCase().includes(qq)).map((c) => ({ t: c.t, src: 'Lời giảng', text: c.text })),
        ...st.notes().filter((c) => c.text.toLowerCase().includes(qq)).map((c) => ({ t: c.t, src: 'Ghi chú của bạn', text: c.text })),
      ].sort((a, b) => a.t - b.t);
      box.innerHTML = hits.length ? `<div class="tiny muted" style="padding:0 8px">${hits.length} kết quả</div>` + hits.map((h) => `<div class="hit" data-t="${h.t}"><div class="row spread"><b class="small" style="color:var(--brand-ink)">▶ ${fmtT(h.t)}</b><span class="chip">${h.src}</span></div><div class="small">${hl(h.text)}</div></div>`).join('') : '<div class="empty">Không thấy. Thử từ khác.</div>';
      box.querySelectorAll('[data-t]').forEach((n) => (n.onclick = () => seek(+n.dataset.t, true)));
    }
    function ask(q) {
      setPlay(false);
      const ov = $('ov');
      ov.innerHTML = `<div class="overlay-q"><div class="box"><div class="chip brand">Câu hỏi tương tác · ${fmtT(q.t)}</div><h3 style="margin-top:8px">${esc(q.q)}</h3>
        ${q.options.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join('')}<div id="fb" class="small" style="margin-top:10px"></div></div></div>`;
      ov.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => {
        const ok = +b.dataset.i === q.answer; S.setAnswered(q.t, ok);
        ov.querySelectorAll('[data-i]').forEach((x) => { x.disabled = true; if (+x.dataset.i === q.answer) x.classList.add('ok'); });
        if (!ok) b.classList.add('bad');
        ov.querySelector('#fb').innerHTML = (ok ? '✅ Chính xác!' : '❌ Chưa đúng. Đáp án đúng được tô xanh.') + ' Kết quả đã lưu, Giảng viên thấy trong báo cáo sau buổi. <div style="margin-top:10px"><button class="btn primary sm" id="go">Xem tiếp</button></div>';
        ov.querySelector('#go').onclick = () => { ov.innerHTML = ''; setPlay(true); };
      }));
    }
    function tick() {
      if (!playing) return;
      t += 0.25 * speed;
      if (mainOnly) { const c = ch[curIdx()]; if (!c.main) { const nx = ch.find((x) => x.t > t && x.main); if (nx) { t = nx.t; toast('⚡ Bỏ qua phần không chính, tới: ' + nx.title); } else { setPlay(false); toast('Đã xem hết các phần chính.'); } } }
      const q = QS.find((q) => q.t > lastT && q.t <= t && S.answered()[q.t] === undefined);
      if (q) { t = q.t; ask(q); }
      if (t >= V.duration) { t = V.duration; setPlay(false); }
      lastT = t; paint(false);
    }
    timer = setInterval(tick, 250);
    let wmI = 0; const wmT = setInterval(() => { const w = $('wm'); if (!w) return; const pos = [[10, 12], [55, 70], [20, 78], [60, 15]][wmI++ % 4]; w.style.left = pos[0] + '%'; w.style.top = pos[1] + '%'; }, 3500);
    window.__cleanup = () => { clearInterval(timer); clearInterval(wmT); };
    $('pp').onclick = () => setPlay(!playing);
    $('b10').onclick = () => seek(t - 10); $('f30').onclick = () => seek(t + 30);
    $('sp').onchange = (e) => (speed = +e.target.value);
    $('mo').onclick = (e) => { mainOnly = !mainOnly; e.target.classList.toggle('on', mainOnly); if (mainOnly && !ch[curIdx()].main) seek(ch.find((x) => x.main && x.t >= t)?.t ?? ch.find((x) => x.main).t); toast(mainOnly ? `Chỉ phát phần chính: ${Math.round(mainDur / 60)} phút` : 'Phát toàn bộ buổi'); renderSide(); };
    $('tl').onclick = (e) => { const r = e.currentTarget.getBoundingClientRect(); seek(((e.clientX - r.left) / r.width) * V.duration); };
    $('ns').onclick = () => { const v = $('ntx').value.trim(); if (!v) return; st.setNotes([...st.notes(), { t: Math.floor(t), text: v }]); $('ntx').value = ''; toast('Đã lưu ghi chú tại ' + fmtT(t)); if (side === 'notes') renderSide(); };
    root.querySelectorAll('[data-s]').forEach((b) => (b.onclick = () => { side = b.dataset.s; root.querySelectorAll('[data-s]').forEach((x) => x.classList.toggle('on', x === b)); $('side').innerHTML = ''; renderSide(); }));
    if (innerWidth < 900) $('vg').style.gridTemplateColumns = '1fr';
    if (mainOnly && !ch[curIdx()].main) t = ch.find((x) => x.main).t;
    paint(true);
  }

  function docsTab(root, s) {
    let page = 1; const pages = 24;
    root.innerHTML = `<div class="grid g2" style="align-items:start">
      <div class="card"><div class="row spread"><h3>Slide buổi ${s.no}</h3><span class="chip">Chỉ xem · tắt tải, in, sao chép</span></div>
        <div class="doc-view" id="dv" oncontextmenu="return false"><div style="text-align:center"><div style="font-size:13px;color:var(--text-3)">UXF · ${esc(D.course.name)}</div><div style="font-size:22px;font-weight:700;margin:8px 0" id="pg"></div></div>
          <div class="wm" style="left:8%;top:12%;color:#000;opacity:.12">${esc(D.me.email)}</div><div class="wm" style="left:45%;top:80%;color:#000;opacity:.12">${esc(D.me.name)}</div></div>
        <div class="row spread" style="margin-top:8px"><button class="btn sm" id="pv">‹ Trước</button><span class="small muted" id="pc"></span><button class="btn sm" id="nx">Sau ›</button></div></div>
      <div class="card"><h3>Tài liệu của buổi</h3><ul class="list">
        <li class="row spread"><span>📄 Slide buổi ${s.no} (24 trang)</span><span class="chip">Đang xem</span></li>
        <li class="row spread"><span>🧩 Board FigJam của lớp</span><button class="btn sm" onclick="U.toast('Demo: mở board FigJam trong tab mới')">Mở</button></li>
        <li class="row spread"><span>📑 Mẫu journey map (PDF, chỉ xem)</span><button class="btn sm" onclick="U.toast('Demo: mở trình xem PDF, không có nút tải')">Xem</button></li>
        <li class="row spread"><span>🔗 Đọc thêm: NN/g về Journey Mapping</span><button class="btn sm" onclick="U.toast('Demo: mở link đọc thêm')">Mở</button></li>
      </ul><p class="small muted">Sau khi kết thúc khóa, học viên cũ vẫn giữ được slide và bài tập, video sẽ khóa theo hạn của lớp.</p></div></div>`;
    const titles = ['Customer Journey Map', 'Vì sao cần journey map', 'Các lớp của journey', 'Case: bảo hiểm online', 'Đường cảm xúc', 'Điểm đau và bằng chứng'];
    const r = () => { root.querySelector('#pg').textContent = titles[(page - 1) % titles.length]; root.querySelector('#pc').textContent = `Trang ${page}/${pages}`; };
    root.querySelector('#pv').onclick = () => { page = Math.max(1, page - 1); r(); };
    root.querySelector('#nx').onclick = () => { page = Math.min(pages, page + 1); r(); };
    r();
  }

  function formTab(root, s) {
    const done = store.get('form-' + s.id, false);
    root.innerHTML = `<div class="card" style="max-width:620px">
      <div class="row spread"><h3>Phản hồi buổi ${s.no}</h3>${done ? '<span class="chip good">✓ Đã điền</span>' : '<span class="chip">Form Tally nhúng trong LMS</span>'}</div>
      ${done ? '<p class="muted">Cảm ơn bạn. Phản hồi đã gửi tới Giảng viên và đội vận hành.</p>' : `
      <p class="small muted">Tên và email của bạn đã được điền sẵn: ${esc(D.me.name)} · ${esc(D.me.email)}</p>
      <label class="f">Bạn chấm buổi này mấy điểm?</label><div class="row" id="sc">${[1, 2, 3, 4, 5].map((n) => `<button class="btn sm" data-v="${n}">${'★'.repeat(n)}</button>`).join('')}</div>
      <label class="f">Phần nào bạn còn vướng?</label><textarea placeholder="VD: chưa rõ cách chọn điểm chạm"></textarea>
      <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn primary" id="sb">Gửi phản hồi</button></div>`}</div>`;
    root.querySelectorAll('[data-v]').forEach((b) => (b.onclick = () => root.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('primary', +x.dataset.v <= +b.dataset.v))));
    const sb = root.querySelector('#sb'); if (sb) sb.onclick = () => { store.set('form-' + s.id, true); toast('Đã gửi phản hồi'); formTab(root, s); };
  }

  /* ---------- Bài tập và nộp bài ---------- */
  function assignmentCard(root, a) {
    const s = asgStatus(a), se = ses2(a.session);
    const div = document.createElement('div'); div.className = 'card'; div.style.maxWidth = '720px';
    div.innerHTML = `<div class="row spread wrap"><div><div class="small muted">Buổi ${se.no} · Hạn ${a.due}</div><h2>${esc(a.title)}</h2></div>${chipFor(a)}</div>
      ${a.final ? `<p>Hoàn thiện case study từ nghiên cứu tới prototype. Chấm theo rubric Giảng viên công bố trước:</p>
        <table class="t"><tr><th>Tiêu chí</th><th class="num">Trọng số</th></tr>${S.rubric().map((r) => `<tr><td>${esc(r.name)}</td><td class="num">${r.w}%</td></tr>`).join('')}</table>
        <div class="row spread wrap" style="margin:12px 0"><span class="small">Chữa bài 1-1 với Giảng viên trước khi nộp: ${(() => { const m = S.slots().find((x) => x.by === D.me.name); return m ? `<b>${esc(m.when)}</b>` : 'chưa đặt lịch'; })()}</span><a class="btn sm" href="#/lich-chua-bai">Đặt lịch chữa bài</a></div>`
      : `<p>${esc(a.desc || 'Làm theo hướng dẫn trong slide buổi học. Nộp link Figma hoặc file PDF.')}</p>`}
      <div id="sub"></div>`;
    root.appendChild(div);
    const sub = div.querySelector('#sub');
    if (s.key === 'graded') sub.innerHTML = `<div class="card flat" style="background:var(--good-soft);border-color:#b7e4c0"><b>Kết quả: ${esc(s.score)}</b><p style="margin:4px 0 0">Nhận xét của Giảng viên (gắn ngay trên bài nộp): ${esc(s.feedback)}</p></div>`;
    else if (s.key === 'received') sub.innerHTML = `<div class="card flat" style="background:var(--brand-soft);border-color:#c9d7ff">✅ <b>Đã nhận bài</b>${s.at ? ' lúc ' + esc(s.at) : ''}${s.file ? ` · <span class="small">${esc(s.file)}</span>` : ''}<div class="small muted">Bài đã tới Trợ giảng và Giảng viên. Bạn sẽ nhận thông báo khi có nhận xét.</div></div>`;
    else {
      sub.innerHTML = `<label class="f">Link bài làm (Figma, Google Drive, PDF…)</label><input id="lk" placeholder="https://www.figma.com/file/…">
        <label class="f">Lời nhắn cho người chấm</label><textarea id="ms" placeholder="Không bắt buộc"></textarea>
        <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn primary" id="sb">Nộp bài</button></div>`;
      sub.querySelector('#sb').onclick = () => {
        const lk = sub.querySelector('#lk').value.trim() || 'https://www.figma.com/file/demo-bai-lam';
        const d = new Date(); const at = d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' ' + d.toLocaleDateString('vi-VN');
        S.setSub(a.id, { at, file: lk }); S.pushNotif({ to: 'gv', text: `${D.me.name} đã nộp bài "${a.title}".`, kind: 'Bài tập' }); toast('Đã nộp. Biên nhận đã gửi vào email của bạn.');
        root.innerHTML = ''; assignmentCard(root, a);
      };
    }
  }
  function assignments(el, params) {
    if (params.id) { const a = S.assignments().find((x) => x.id === params.id); el.innerHTML = '<div class="small muted" style="margin-bottom:8px"><a href="#/bai-tap">← Tất cả bài tập</a></div>'; assignmentCard(el, a); return; }
    const g = gradState();
    el.innerHTML = `<h1>Bài tập</h1><p class="muted">Đã hoàn thành ${g.done}/${g.total} bài tập theo buổi (${pct(g.ratio)}). Cần ${g.crit.pct}% để tốt nghiệp.</p>
      <div class="card"><table class="t"><tr><th>Bài</th><th>Buổi</th><th>Hạn</th><th>Trạng thái</th><th></th></tr>
      ${S.assignments().map((a) => `<tr><td><b>${esc(a.title)}</b>${a.final ? ' <span class="chip brand">Bài cuối</span>' : ''}${a.isNew ? ' <span class="chip warn">Mới</span>' : ''}</td><td>${ses2(a.session).no}</td><td>${a.due}</td><td>${chipFor(a)}</td><td class="num"><a class="btn sm" href="#/bai-tap/${a.id}">Mở</a></td></tr>`).join('')}</table></div>`;
  }

  /* ---------- Tốt nghiệp, nhận bằng và chia sẻ (F-24, F-25) ---------- */
  function certificate(el) {
    const g = gradState(), r = { exercisePct: g.crit.pct, extra: g.crit.extra };
    const got = store.get('certGot', false), shared = store.get('shared', null);
    const refLink = 'uxf.vn/r/minhanh-k12';
    el.innerHTML = `<h1>Tốt nghiệp và chứng chỉ</h1>
      <div class="grid g2" style="align-items:start">
        <div class="card"><h3>Điều kiện tốt nghiệp</h3><p class="small muted">Giảng viên đặt cho khóa ${esc(D.course.cohort)}</p>
          <div class="step"><span class="ic ${g.ratio >= r.exercisePct / 100 || g.sim ? 'ok' : 'no'}">${g.ratio >= r.exercisePct / 100 || g.sim ? '✓' : '1'}</span><div><b>Hoàn thành ít nhất ${r.exercisePct}% bài tập</b><div class="small muted">Hiện tại ${g.done}/${g.total} (${pct(g.ratio)})</div><div class="bar" style="margin-top:6px;width:220px"><i style="width:${g.ratio * 100}%"></i></div></div></div>
          <div class="step"><span class="ic ${g.finalDone || g.sim ? 'ok' : 'no'}">${g.finalDone || g.sim ? '✓' : '2'}</span><div><b>Nộp bài cuối khóa</b><div class="small muted">Hạn 10/01 · <a href="#/bai-tap/final">Xem đề và rubric</a></div></div></div>
          <div class="step"><span class="ic ${g.sim ? 'ok' : 'no'}">${g.sim ? '✓' : '3'}</span><div><b>${esc(r.extra)}</b><div class="small muted">Điều kiện riêng của Giảng viên</div></div></div>
          <hr style="border:0;border-top:1px solid var(--line);margin:12px 0">
          <label class="row small"><input type="checkbox" id="sim" style="width:auto" ${g.sim ? 'checked' : ''}> Giả lập: đã học xong khóa (để xem phần nhận bằng)</label>
        </div>
        <div class="card" id="cc"></div>
      </div>`;
    el.querySelector('#sim').onchange = (e) => { store.set('simGrad', e.target.checked); certificate(el); };
    const cc = el.querySelector('#cc');
    if (!g.ok) { cc.innerHTML = `<h3>Chứng chỉ số</h3><div class="empty">🎓<br>Chứng chỉ sẽ tự cấp khi bạn đạt đủ điều kiện.<br>Còn ${Math.max(0, Math.ceil(g.total * r.exercisePct / 100) - g.done)} bài tập và bài cuối khóa.</div>`; return; }
    cc.innerHTML = `<div class="cert"><div class="small" style="letter-spacing:2px">UX FOUNDATION · CHỨNG NHẬN HOÀN THÀNH</div><div class="nm">${esc(D.me.name)}</div>
      <div>đã hoàn thành khóa <b>${esc(D.course.name)} ${esc(D.course.cohort)}</b></div><div class="small muted" style="margin-top:8px">Mã xác thực UXF-K12-0417 · uxf.vn/verify/0417</div></div>
      <div class="row wrap" style="margin-top:10px"><button class="btn sm" id="dl">⬇ Tải PDF chứng chỉ</button><button class="btn sm" id="vf">🔗 Trang xác thực</button></div>
      <div class="col" style="margin-top:14px">
        <div class="row spread wrap"><b>1. Xác nhận đã nhận bằng và quà</b>${got ? '<span class="chip good">✓ Đã xác nhận</span>' : '<button class="btn sm primary" id="gt">Tôi đã nhận</button>'}</div>
        <div><b>2. Chia sẻ thành quả</b><p class="small muted" style="margin:2px 0 6px">Bài chia sẻ kèm link giới thiệu của bạn. Bạn bè đăng ký qua link được giảm giá.</p>
          <div class="row wrap"><button class="btn sm" data-sh="LinkedIn">in LinkedIn</button><button class="btn sm" data-sh="Facebook">f Facebook</button><button class="btn sm" id="cp">Sao chép link ${refLink}</button></div></div>
        <div><b>3. Nhận mã giảm 10% cho khóa tiếp theo</b><p class="small muted" style="margin:2px 0 6px">Dán link bài bạn đã đăng.</p>
          ${shared ? `<div class="card flat" style="background:var(--good-soft);border-color:#b7e4c0">🎁 Mã của bạn: <b style="font-size:18px;letter-spacing:1px">UXF-MA10</b><div class="small">Giảm 10% cho khóa tiếp theo của bạn. Đã gửi vào email.</div><a class="btn sm primary" style="margin-top:8px" href="#/dang-ky?code=UXF-MA10">Dùng mã đăng ký UX Research K04</a></div>`
          : `<div class="row"><input id="pl" placeholder="https://www.linkedin.com/posts/…"><button class="btn primary" id="cl">Nhận mã</button></div>`}</div>
      </div>`;
    const gt = cc.querySelector('#gt'); if (gt) gt.onclick = () => { store.set('certGot', true); toast('Đã xác nhận. Trợ giảng không cần hỏi lại bạn.'); certificate(el); };
    cc.querySelectorAll('[data-sh]').forEach((b) => (b.onclick = () => toast(`Demo: mở ${b.dataset.sh} với bài viết soạn sẵn và link ${refLink}`)));
    cc.querySelector('#dl').onclick = () => toast('Demo: tải file PDF chứng chỉ');
    cc.querySelector('#vf').onclick = () => modal(`<h2>uxf.vn/verify/0417</h2><div class="card flat" style="background:var(--good-soft);border-color:#b7e4c0">✅ <b>Chứng chỉ hợp lệ</b><p style="margin:6px 0 0">${esc(D.me.name)} đã hoàn thành ${esc(D.course.name)} ${esc(D.course.cohort)} ngày 12/01/2027.</p></div><p class="small muted">Nhà tuyển dụng mở link này để kiểm tra chứng chỉ thật.</p><div class="row" style="justify-content:flex-end"><button class="btn" data-close>Đóng</button></div>`);
    cc.querySelector('#cp').onclick = () => toast('Đã sao chép ' + refLink);
    const cl = cc.querySelector('#cl'); if (cl) cl.onclick = () => { const v = cc.querySelector('#pl').value.trim(); if (!/^https?:\/\//.test(v)) { toast('Hãy dán link bài đăng (bắt đầu bằng https://)'); return; } store.set('shared', v); S.pushNotif({ text: 'Mã giảm 10% UXF-MA10 đã được cấp cho khóa tiếp theo của bạn.', kind: 'Ưu đãi' }); toast('Đã nhận link. Mã giảm giá đã được cấp.'); certificate(el); };
  }

  /* ---------- Tìm kiếm toàn khóa ---------- */
  function search(el) {
    el.innerHTML = `<h1>Tìm trong bài giảng</h1><p class="muted">Tìm một ý, một case study trong mọi video của lớp. Bấm kết quả để mở video đúng giây.</p>
      <input id="q" placeholder="VD: case study bệnh viện, điểm đau, persona…" style="font-size:16px;padding:12px"><div id="r" style="margin-top:12px"></div>`;
    const extra = [
      { s: 's4', t: 2400, text: 'Persona khác phân khúc: persona có mục tiêu và hành vi, phân khúc chỉ có thuộc tính.' },
      { s: 's7', t: 1800, text: 'Case study: app giao đồ ăn chọn ý tưởng bằng dot voting.' },
      { s: 's2', t: 3100, text: 'Câu hỏi phỏng vấn nên mở, tránh câu dẫn dắt.' },
    ];
    const run = () => {
      const qq = el.querySelector('#q').value.trim().toLowerCase(), r = el.querySelector('#r');
      if (!qq) { r.innerHTML = '<div class="small muted">Thử: <a href="#" data-q="case study">case study</a> · <a href="#" data-q="persona">persona</a> · <a href="#" data-q="điểm đau">điểm đau</a></div>'; r.querySelectorAll('[data-q]').forEach((a) => (a.onclick = (e) => { e.preventDefault(); el.querySelector('#q').value = a.dataset.q; run(); })); return; }
      const hits = [
        ...V.chapters.filter((c) => c.title.toLowerCase().includes(qq)).map((c) => ({ s: 's5', t: c.t, src: 'Mục lục', text: c.title })),
        ...V.transcript.filter((c) => c.text.toLowerCase().includes(qq)).map((c) => ({ s: 's5', t: c.t, src: 'Lời giảng', text: c.text })),
        ...extra.filter((c) => c.text.toLowerCase().includes(qq)).map((c) => ({ ...c, src: 'Lời giảng' })),
        ...st.notes().filter((c) => c.text.toLowerCase().includes(qq)).map((c) => ({ s: 's5', t: c.t, src: 'Ghi chú của bạn', text: c.text })),
      ];
      const hl = (txt) => esc(txt).replace(new RegExp('(' + qq.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi'), '<mark>$1</mark>');
      r.innerHTML = hits.length ? `<div class="card" style="padding:8px">${hits.map((h) => `<a class="hit" style="display:block;text-decoration:none;color:inherit" href="#/buoi/${h.s}/${h.t}">
        <div class="row spread"><b class="small" style="color:var(--brand-ink)">▶ Buổi ${ses(h.s).no} · ${fmtT(h.t)}</b><span class="chip">${h.src}</span></div><div>${hl(h.text)}</div><div class="tiny muted">${esc(ses(h.s).title)}</div></a>`).join('')}</div>` : '<div class="empty">Không có kết quả.</div>';
    };
    el.querySelector('#q').oninput = run; run();
  }

  /* Trung tâm thông báo (F-35) */
  function notifications(el, role = 'hv') {
    const list = S.notifs(role), pref = store.get('mailPref', { lich: true, bai: true, lop: false });
    el.innerHTML = `<h1>Thông báo</h1><div class="grid" style="grid-template-columns:minmax(0,2fr) minmax(240px,1fr);align-items:start">
      <div class="card"><ul class="list">${list.length ? list.map((n) => `<li class="row spread"><div>${n.unread ? '<b>' : ''}${esc(n.text)}${n.unread ? '</b>' : ''}<div class="tiny muted">${n.t}</div></div><span class="chip">${n.kind}</span></li>`).join('') : '<li class="empty">Chưa có thông báo.</li>'}</ul>
        <div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn sm" id="rd">Đánh dấu đã đọc hết</button></div></div>
      <div class="card"><h3>Nhận thêm qua email</h3><p class="small muted">Mọi thông báo luôn có ở chuông. Chọn loại muốn nhận thêm qua email.</p>
        ${[['lich', 'Lịch học, đổi lịch'], ['bai', 'Hạn nộp bài, nhận xét'], ['lop', 'Thông báo chung của lớp']].map(([k, l]) => `<label class="row small" style="padding:6px 0"><input type="checkbox" style="width:auto" data-p="${k}" ${pref[k] ? 'checked' : ''}> ${l}</label>`).join('')}</div></div>`;
    el.querySelectorAll('[data-p]').forEach((c) => (c.onchange = () => { pref[c.dataset.p] = c.checked; store.set('mailPref', pref); toast('Đã lưu cài đặt'); }));
    el.querySelector('#rd').onclick = () => { store.set('notifs', store.get('notifs', []).map((n) => ({ ...n, unread: false }))); D.notifications.forEach((n) => (n.unread = false)); notifications(el, role); };
  }

  /* Hồ sơ cá nhân, đổi mật khẩu, thiết bị (F-33, F-43) */
  function profile(el, who = { name: D.me.name, email: D.me.email, role: 'Học viên', devices: true }) {
    el.innerHTML = `<h1>Hồ sơ cá nhân</h1><div class="grid g2" style="align-items:start">
      <div class="card"><div class="row"><div class="av" style="width:56px;height:56px;font-size:18px;border-radius:50%;background:var(--brand-soft);color:var(--brand-ink);display:flex;align-items:center;justify-content:center;font-weight:700">${esc(who.name.split(' ').map((x) => x[0]).slice(-2).join(''))}</div><div><b>${esc(who.name)}</b><div class="small muted">${esc(who.role)}</div></div><button class="btn sm" style="margin-left:auto" onclick="U.toast('Demo: chọn ảnh đại diện')">Đổi ảnh</button></div>
        <label class="f">Họ tên</label><input value="${esc(who.name)}"><label class="f">Email</label><input value="${esc(who.email)}" disabled><label class="f">Số điện thoại</label><input value="0912 345 678">
        <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn primary" onclick="U.toast('Đã lưu hồ sơ')">Lưu</button></div></div>
      <div class="col"><div class="card"><h3>Đổi mật khẩu</h3><label class="f">Mật khẩu hiện tại</label><input type="password" value="demo1234"><label class="f">Mật khẩu mới</label><input type="password">
        <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" onclick="U.toast('Đã đổi mật khẩu')">Đổi mật khẩu</button></div></div>
      ${who.devices ? `<div class="card"><h3>Thiết bị đang đăng nhập (tối đa 2)</h3><ul class="list" id="dv"><li class="row spread"><span>💻 Thiết bị này · Chrome</span><span class="chip good">Đang dùng</span></li><li class="row spread"><span>📱 iPhone của Minh Anh</span><button class="btn sm" id="rm">Đăng xuất</button></li></ul></div>`
        : `<div class="card"><h3>Bảo mật</h3><div class="row spread"><span>🔐 Xác thực 2 bước</span><span class="chip good">Đang bật (bắt buộc với vai ${esc(who.role)})</span></div></div>`}
      <button class="btn" id="lo">Đăng xuất</button></div></div>`;
    const rm = el.querySelector('#rm'); if (rm) rm.onclick = () => { rm.closest('li').remove(); toast('Đã đăng xuất iPhone'); };
    el.querySelector('#lo').onclick = () => window.Auth && Auth.logout();
  }

  /* Đặt lịch chữa bài (F-18) */
  function slots(el) {
    const draw = () => {
      const list = S.slots(), mine = list.find((x) => x.by === D.me.name);
      el.innerHTML = `<div class="small muted"><a href="#/bai-tap/final">← Bài cuối khóa</a></div><h1>Đặt lịch chữa bài 1-1</h1><p class="muted">Giảng viên ${esc(D.course.instructor)} mở các khung 20 phút. Mỗi bạn chọn 1 khung.</p>
        <div class="card" style="max-width:640px"><ul class="list">${list.map((x) => `<li class="row spread"><span>🗓️ ${esc(x.when)}</span>${x.by === D.me.name ? '<span class="row"><span class="chip good">Lịch của bạn</span><button class="btn sm ghost" data-c="' + x.id + '">Hủy</button></span>' : x.by ? `<span class="chip">Đã có người đặt</span>` : `<button class="btn sm ${mine ? '' : 'primary'}" data-b="${x.id}" ${mine ? 'disabled' : ''}>Chọn</button>`}</li>`).join('')}</ul></div>`;
      el.querySelectorAll('[data-b]').forEach((b) => (b.onclick = () => { S.setSlots(S.slots().map((x) => (x.id === b.dataset.b ? { ...x, by: D.me.name } : x))); S.pushNotif({ to: 'gv', text: `${D.me.name} đã đặt lịch chữa bài.`, kind: 'Lịch' }); toast('Đã đặt lịch. Link Meet gửi vào email của bạn.'); draw(); }));
      el.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => { S.setSlots(S.slots().map((x) => (x.id === b.dataset.c ? { ...x, by: null } : x))); draw(); }));
    };
    draw();
  }

  /* Chơi game trong buổi (F-19) */
  function game(el) {
    const qs = [
      { q: 'Wireframe low-fi nên tập trung vào điều gì?', o: ['Màu sắc thương hiệu', 'Bố cục và luồng', 'Font chữ'], a: 1 },
      { q: 'Có nên dùng ảnh thật trong wireframe low-fi?', o: ['Có, càng thật càng tốt', 'Không, dùng khung giữ chỗ'], a: 1 },
      { q: 'Wireframe giúp kiểm tra sớm điều gì?', o: ['Người dùng có tìm được chức năng không', 'Tốc độ tải trang'], a: 0 },
    ];
    let i = 0, score = 0;
    const draw = () => {
      if (i >= qs.length) {
        el.innerHTML = `<div class="card" style="max-width:560px;margin:0 auto;text-align:center"><div style="font-size:40px">🏆</div><h2>Bạn đúng ${score}/${qs.length} câu</h2><p class="muted">Kết quả đã lưu vào LMS. Giảng viên thấy trong báo cáo sau buổi.</p>
          <table class="t" style="text-align:left"><tr><th>#</th><th>Học viên</th><th class="num">Điểm</th></tr>${[['Vũ Ngọc Lan', 3], [D.me.name, score], ['Lý Hải Nam', 2], ['Bùi Quang Khải', 2]].sort((a, b) => b[1] - a[1]).map((r, k) => `<tr><td>${k + 1}</td><td>${r[0] === D.me.name ? '<b>' + esc(r[0]) + '</b>' : esc(r[0])}</td><td class="num">${r[1]}</td></tr>`).join('')}</table>
          <a class="btn" style="margin-top:12px" href="#/buoi/s9">Về trang buổi học</a></div>`; return;
      }
      const q = qs[i];
      el.innerHTML = `<div class="card" style="max-width:560px;margin:0 auto"><div class="row spread"><span class="chip brand">Câu ${i + 1}/${qs.length}</span><span class="small muted">Game: Đúng hay sai, nguyên tắc wireframe</span></div>
        <h2 style="margin-top:10px">${esc(q.q)}</h2>${q.o.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}<div id="fb" class="small" style="margin-top:8px"></div></div>`;
      el.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => {
        const ok = +b.dataset.k === q.a; if (ok) score++;
        el.querySelectorAll('[data-k]').forEach((x) => { x.disabled = true; if (+x.dataset.k === q.a) x.classList.add('ok'); }); if (!ok) b.classList.add('bad');
        el.querySelector('#fb').innerHTML = `${ok ? '✅ Đúng' : '❌ Sai'} · <button class="btn sm primary" id="nx">${i + 1 < qs.length ? 'Câu tiếp' : 'Xem kết quả'}</button>`;
        el.querySelector('#nx').onclick = () => { i++; draw(); };
      }));
    };
    draw();
  }

  function signup(el) {
    const code = new URLSearchParams(location.hash.split('?')[1] || '').get('code') || '';
    el.innerHTML = '<h1>Đăng ký khóa tiếp theo</h1><div id="co"></div>';
    Auth.checkout(el.querySelector('#co'), { code, onBack: () => history.back(), onDone: () => { S.setCurClass('ur04'); toast('Đã ghi danh UX Research K04'); location.hash = '/khao-sat'; } });
  }

  window.Learner = { profile, notifications, home, roadmap, session, assignments, certificate, search, notifications, absentForm, gradState,
    routes: (homeFn) => [
      { path: '/trang-chu', render: homeFn || home },
      { path: '/lo-trinh', render: roadmap },
      { path: '/buoi/:id', render: session },
      { path: '/buoi/:id/:t', render: session },
      { path: '/tim-kiem', render: search },
      { path: '/bai-tap', render: assignments },
      { path: '/bai-tap/:id', render: assignments },
      { path: '/chung-chi', render: certificate },
      { path: '/thong-bao', render: (el) => notifications(el, 'hv') },
      { path: '/ho-so', render: (el) => profile(el) },
      { path: '/khao-sat', render: intake },
      { path: '/lich-chua-bai', render: slots },
      { path: '/game', render: game },
      { path: '/dang-ky', render: signup },
    ] };
})();
