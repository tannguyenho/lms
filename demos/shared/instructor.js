/* Màn hình Giảng viên (Phương án 2). Dùng chung kho S với học viên nên thao tác hiện ở cả hai vai. */
(function () {
  const D = window.DATA, { esc, pct, fmtT, toast, store, hBars, modal } = window.U;
  const c = D.cohorts[0];
  const ME = D.me.name;
  const back = (href, label) => `<div class="small muted" style="margin-bottom:6px"><a href="#${href}">← ${label}</a></div>`;
  const classBar = () => `<div class="row small" style="margin-bottom:10px"><span class="muted">Lớp đang dạy:</span><select id="gcl" style="width:auto"><option>UX Foundation K12 · 48 học viên</option><option>UX Foundation K13 · khai giảng 12/01</option></select></div>`;
  const bindBar = (el) => { const x = el.querySelector('#gcl'); if (x) x.onchange = () => { toast('Demo: lớp K13 chưa khai giảng, dữ liệu mẫu vẫn là K12'); x.selectedIndex = 0; }; };

  /* Trang chủ "Lớp đang dạy" + Dashboard lớp (F-34, F-28) */
  function home(el) {
    const risk = D.learners.filter((l) => l.flag);
    const subs = S.subs(), grades = S.grades();
    const waiting = S.assignments().filter((a) => subs[a.id] && !grades[a.id]);
    el.innerHTML = `${classBar()}<h1>Lớp ${esc(D.course.name)} ${esc(D.course.cohort)}</h1><p class="muted">${c.students} học viên · Buổi tới: Buổi 9 "Wireframe low-fi" · T3 18/12 19:30</p>
      <div class="grid g4">${[['Chuyên cần', c.attendance], ['Xem video', c.video], ['Nộp bài', c.submit], ['Đúng ở game', c.game]].map(([l, v]) => `<div class="card kpi"><div class="l">${l}</div><div class="v">${pct(v)}</div></div>`).join('')}</div>
      <div class="grid g2" style="margin-top:16px;align-items:start">
        <div class="card"><h3>Việc của bạn</h3><ul class="list">
          ${waiting.map((a) => `<li class="row spread"><div><span class="chip brand">Bài mới</span> ${esc(ME)} đã nộp "${esc(a.title)}"</div><a class="btn sm primary" href="#/gv/nop-bai/${a.id}">Nhận xét</a></li>`).join('')}
          <li class="row spread"><div><span class="chip warn">Chờ duyệt</span> Mốc phần chính video buổi 8</div><a class="btn sm primary" href="#/gv/duyet-moc">Duyệt</a></li>
          <li class="row spread"><div><span class="chip brand">Chuẩn bị</span> Tài liệu buổi 9</div><a class="btn sm" href="#/gv/buoi">Tải lên</a></li>
          <li class="row spread"><div><span class="chip">Báo cáo</span> Buổi 8: 41% sai câu về sitemap</div><a class="btn sm" href="#/gv/bao-cao">Xem</a></li>
          <li class="row spread"><div><span class="chip">Lớp</span> Hồ sơ đầu vào của lớp</div><a class="btn sm" href="#/gv/ho-so-lop">Xem</a></li>
        </ul></div>
        <div class="card"><h3>Học viên cần chú ý</h3><ul class="list">${risk.map((l) => `<li><b>${esc(l.name)}</b><div class="small" style="color:var(--crit)">⚠ ${esc(l.flag)}</div></li>`).join('')}</ul></div>
      </div>
      <div class="card" style="margin-top:16px"><h3>Từng học viên</h3><table class="t"><tr><th>Học viên</th><th class="num">Vắng</th><th class="num">Trễ bài</th><th class="num">Xem video</th><th class="num">Nộp bài</th><th class="num">Game</th><th></th></tr>
        ${D.learners.map((l, i) => `<tr><td>${esc(l.name)} ${l.flag ? '<span class="chip crit">⚠</span>' : ''}</td><td class="num">${l.absent}</td><td class="num">${l.late}</td><td class="num">${pct(l.video)}</td><td class="num">${pct(l.submit)}</td><td class="num">${pct(l.game)}</td><td class="num"><button class="btn sm" data-l="${i}">Chi tiết</button></td></tr>`).join('')}</table></div>`;
    bindBar(el);
    el.querySelectorAll('[data-l]').forEach((b) => (b.onclick = () => learnerModal(D.learners[+b.dataset.l])));
  }
  function learnerModal(l) {
    modal(`<h2>${esc(l.name)}</h2>${l.flag ? `<div class="chip crit">⚠ ${esc(l.flag)}</div>` : '<div class="chip good">✓ Đang học tốt</div>'}
      <table class="t" style="margin-top:10px"><tr><td>Buổi vắng</td><td class="num">${l.absent}</td></tr><tr><td>Bài trễ hạn</td><td class="num">${l.late}</td></tr><tr><td>Đã xem video</td><td class="num">${pct(l.video)}</td></tr><tr><td>Đã nộp bài</td><td class="num">${pct(l.submit)}</td></tr><tr><td>Đúng ở game</td><td class="num">${pct(l.game)}</td></tr></table>
      ${l.name === ME && S.intake() ? `<p class="small" style="margin-top:10px"><b>Khảo sát đầu vào:</b> ${esc(S.intake().job)}, ${esc(S.intake().exp)}. Mục tiêu: ${esc(S.intake().goal)}</p>` : ''}
      <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-close>Đóng</button><button class="btn primary" data-close onclick="U.toast('Đã nhờ Trợ giảng liên hệ học viên')">Nhờ Trợ giảng liên hệ</button></div>`);
  }

  /* Hồ sơ lớp từ khảo sát đầu vào (F-23) */
  function classProfile(el) {
    const me = S.intake();
    el.innerHTML = `${back('/gv', 'Lớp đang dạy')}<h1>Hồ sơ lớp</h1><p class="muted">Tổng hợp khảo sát đầu vào · 46/48 học viên đã trả lời</p>
      <div class="grid g2" style="align-items:start">
        <div class="card"><h3>Công việc hiện tại</h3>${hBars({ items: [{ name: 'Designer', value: 17 }, { name: 'Trái ngành, muốn chuyển nghề', value: 12 }, { name: 'Product manager', value: 8 }, { name: 'Sinh viên', value: 6 }, { name: 'Developer', value: 3 }] })}</div>
        <div class="card"><h3>Kinh nghiệm UX</h3>${hBars({ items: [{ name: 'Chưa có', value: 19 }, { name: 'Dưới 1 năm', value: 15 }, { name: '1–3 năm', value: 9 }, { name: 'Trên 3 năm', value: 3 }], color: 'var(--seq5)' })}</div>
      </div>
      <div class="card" style="margin-top:16px"><h3>Mục tiêu nổi bật</h3><ul class="list">
        ${me ? `<li><span class="chip brand">Mới</span> <b>${esc(ME)}</b> (${esc(me.job)}, ${esc(me.exp)}): "${esc(me.goal)}"${me.note ? ` · Lưu ý: ${esc(me.note)}` : ''}</li>` : ''}
        <li>"Có portfolio để chuyển sang nghề UX" · 14 bạn</li><li>"Tự làm được nghiên cứu người dùng ở công ty" · 11 bạn</li><li>"Hiểu quy trình để làm việc với designer" · 7 bạn</li></ul></div>`;
  }

  /* Nội dung buổi: tải tài liệu, yêu cầu mở sớm (F-07, F-08) */
  function sessions(el) {
    const up = store.get('gvUploads', ['Slide buổi 9 (bản nháp).pdf']), req = S.earlyReq();
    el.innerHTML = `<h1>Nội dung các buổi</h1><p class="muted">Tải tài liệu lên một lần ở đúng trang buổi. LMS tự gắn watermark, tắt tải về; sửa ở đây thì cả lớp thấy bản mới.</p>
      <div class="grid g2" style="align-items:start">
        <div class="card"><h3>Buổi 9 · Wireframe low-fi · T3 18/12</h3>
          <div class="empty" style="border:2px dashed var(--line-2);border-radius:10px">⬆️ Kéo thả slide, PDF vào đây<br><button class="btn sm" id="up" style="margin-top:8px">Chọn file</button></div>
          <ul class="list" style="margin-top:10px">${up.map((f) => `<li class="row spread"><span>📄 ${esc(f)}</span><span class="chip good">Đã đăng · chỉ xem</span></li>`).join('')}</ul></div>
        <div class="card"><h3>Lịch mở nội dung</h3><p class="small muted">Trợ giảng đặt lịch mở theo module. Bạn có thể yêu cầu mở sớm khi cần.</p>
          <ul class="list">${D.modules.map((m) => `<li class="row spread"><span>${esc(m.name)}</span>${m.state === 'locked' ? (req.includes(m.id) ? '<span class="chip warn">Đã gửi yêu cầu mở sớm</span>' : `<button class="btn sm" data-r="${m.id}">Yêu cầu mở sớm</button>`) : `<span class="chip good">Mở từ ${m.unlock}</span>`}</li>`).join('')}</ul></div>
      </div>
      <div class="card" style="margin-top:16px"><h3>Các buổi</h3><table class="t"><tr><th>Buổi</th><th>Ngày</th><th>Video</th><th>Tài liệu</th></tr>
        ${D.sessions.map((s) => `<tr><td>${s.no}. ${esc(s.title)}</td><td>${s.date}</td><td>${s.attended === null ? '–' : '<span class="chip good">Có mốc</span>'}</td><td>${s.attended === null && s.no > 9 ? '<span class="chip">Chưa tải</span>' : '<span class="chip good">Đủ</span>'}</td></tr>`).join('')}</table></div>`;
    el.querySelector('#up').onclick = () => { store.set('gvUploads', up.concat(['Bài tập wireframe.pdf'])); toast('Đã tải lên và gắn vào buổi 9'); sessions(el); };
    el.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => { store.set('earlyReq', req.concat([b.dataset.r])); toast('Đã gửi Trợ giảng Thu Hà yêu cầu mở sớm'); sessions(el); }));
  }

  /* Duyệt mốc phần chính (F-11) */
  function review(el) {
    const ch = D.video.chapters, flags = S.mainFlags(), ok = store.get('approved', false);
    el.innerHTML = `<h1>Duyệt mốc phần chính · Buổi 5</h1><p class="muted">Mục lục tự sinh từ bản chép lời, Trợ giảng đã sửa tên và loại. Bạn chọn phần chính để học viên xem nhanh.</p>
      <div class="card">${ok ? '<div class="chip good" style="margin-bottom:8px">✓ Đã duyệt và công bố</div>' : ''}<table class="t"><tr><th>Mốc</th><th>Tên chương</th><th>Loại</th><th class="num">Phần chính</th></tr>
      ${ch.map((x, i) => `<tr><td>${fmtT(x.t)}</td><td>${esc(x.title)}</td><td><span class="chip">${esc(x.type)}</span></td><td class="num"><input type="checkbox" style="width:auto" data-i="${i}" ${flags[i] ? 'checked' : ''}></td></tr>`).join('')}</table>
      <div class="row spread" style="margin-top:12px"><span class="small muted" id="sum"></span><button class="btn primary" id="ok">Duyệt và công bố</button></div></div>`;
    const sel = () => [...el.querySelectorAll('[data-i]')].map((b) => b.checked);
    const sum = () => { const f = sel(); let d = 0; ch.forEach((x, i) => { if (f[i]) d += (ch[i + 1]?.t ?? D.video.duration) - x.t; }); el.querySelector('#sum').textContent = `Phần chính: ${Math.round(d / 60)} phút / ${Math.round(D.video.duration / 60)} phút`; };
    el.querySelectorAll('[data-i]').forEach((b) => (b.onchange = sum)); sum();
    el.querySelector('#ok').onclick = () => { store.set('mainFlags', sel()); store.set('approved', true); S.pushNotif({ text: 'Video buổi 5 đã có chế độ "Chỉ phần chính".', kind: 'Video' }); toast('Đã công bố. Học viên thấy ngay trong trình phát.'); review(el); };
  }

  /* Chèn câu hỏi vào video (F-36) */
  function interactive(el) {
    const ch = D.video.chapters, qs = S.questions();
    el.innerHTML = `<h1>Video tương tác · Buổi 5</h1><p class="muted">Chèn câu hỏi vào đúng giây. Video của học viên tự dừng ở đó chờ trả lời.</p>
      <div class="grid g2" style="align-items:start">
        <div class="card"><h3>Thêm câu hỏi</h3>
          <label class="f">Chèn vào đoạn</label><select id="ch">${ch.map((x, i) => `<option value="${x.t}">${fmtT(x.t)} · ${esc(x.title)}</option>`).join('')}</select>
          <label class="f">Sau bao nhiêu phút kể từ đầu đoạn</label><input id="off" type="number" value="5" min="0">
          <label class="f">Câu hỏi</label><input id="q" value="Giải pháp cho case bệnh viện là gì?">
          <label class="f">Các lựa chọn (tick đáp án đúng)</label>
          ${['Thêm màn hình hướng dẫn', 'Thông báo đẩy kèm bản đồ', 'Thuê thêm nhân viên'].map((o, i) => `<div class="row" style="margin-top:6px"><input type="radio" name="ans" value="${i}" style="width:auto" ${i === 1 ? 'checked' : ''}><input data-o="${i}" value="${o}"></div>`).join('')}
          <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" id="add">Chèn vào video</button></div></div>
        <div class="card"><h3>Câu hỏi đã chèn (${qs.length})</h3><ul class="list">${qs.map((q) => { const a = S.answered()[q.t]; return `<li><b>${fmtT(q.t)}</b> · ${esc(q.q)}<div class="small muted">${q.options.length} lựa chọn${a !== undefined ? ` · ${esc(ME)} trả lời ${a ? '<span style="color:var(--good)">đúng</span>' : '<span style="color:var(--crit)">sai</span>'}` : ''}${q.isNew ? ' · <span class="chip warn">Mới</span>' : ''}</div></li>`; }).join('')}</ul>
          <a class="small" href="#/buoi/s5">Xem như học viên →</a></div></div>`;
    el.querySelector('#add').onclick = () => {
      const t = +el.querySelector('#ch').value + +el.querySelector('#off').value * 60;
      S.addQuestion({ t, q: el.querySelector('#q').value, options: [...el.querySelectorAll('[data-o]')].map((x) => x.value), answer: +el.querySelector('[name=ans]:checked').value, isNew: true });
      toast('Đã chèn câu hỏi tại ' + fmtT(t)); interactive(el);
    };
  }

  /* Giao bài tập (F-15) và danh sách đề */
  function assignments(el) {
    const subs = S.subs();
    el.innerHTML = `<h1>Bài tập</h1><div class="grid" style="grid-template-columns:minmax(0,1.4fr) minmax(280px,1fr);align-items:start">
      <div class="card"><table class="t"><tr><th>Đề</th><th>Buổi</th><th>Hạn</th><th class="num">Đã nộp</th><th></th></tr>
        ${S.assignments().map((a, i) => { const n = a.isNew ? (subs[a.id] ? 1 : 0) : [46, 44, 40, 41, 38, 29, 0][i] ?? 0; return `<tr><td><b>${esc(a.title)}</b>${a.final ? ' <span class="chip brand">Bài cuối</span>' : ''}</td><td>${D.sessions.find((s) => s.id === a.session)?.no ?? ''}</td><td>${a.due}</td><td class="num">${n}/48</td><td class="num"><a class="btn sm" href="#/gv/nop-bai/${a.id}">Bảng nộp</a></td></tr>`; }).join('')}</table></div>
      <div class="card"><h3>Giao bài mới</h3>
        <label class="f">Buổi</label><select id="ss">${D.sessions.map((s) => `<option value="${s.id}" ${s.id === 's9' ? 'selected' : ''}>Buổi ${s.no}: ${esc(s.title)}</option>`).join('')}</select>
        <label class="f">Tên bài</label><input id="tt" value="Wireframe low-fi 3 màn chính">
        <label class="f">Đề bài</label><textarea id="ds">Vẽ wireframe low-fi cho 3 màn chính của đề tài. Nộp link Figma.</textarea>
        <label class="f">Hạn nộp</label><input id="du" value="28/12">
        <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" id="ok">Giao bài</button></div></div></div>`;
    el.querySelector('#ok').onclick = () => {
      const a = { id: 'n' + Date.now(), session: el.querySelector('#ss').value, title: el.querySelector('#tt').value, desc: el.querySelector('#ds').value, due: el.querySelector('#du').value, status: 'todo', isNew: true };
      S.addAssignment(a); S.pushNotif({ text: `Bài tập mới: "${a.title}", hạn ${a.due}.`, kind: 'Bài tập' }); toast('Đã giao bài. Học viên nhận thông báo.'); assignments(el);
    };
  }

  /* Bảng nộp bài, nhắc, nhận xét gắn vào bài (F-16) */
  function submissions(el, p) {
    const a = S.assignments().find((x) => x.id === (p.id || 'a6')) || S.assignments()[5];
    const mine = S.subs()[a.id], g = S.grades()[a.id];
    const rows = D.learners.map((l, i) => {
      if (l.name === ME) return { name: ME, sub: !!mine || a.status === 'received' || a.status === 'graded', at: mine?.at || (a.status !== 'todo' && a.status !== 'late' ? '22:41 05/12' : ''), file: mine?.file, real: true };
      return { name: l.name, sub: i % 3 !== 1, at: i % 3 !== 1 ? `${18 + i}:0${i} 1${5 + (i % 3)}/12` : '' };
    });
    const missing = rows.filter((r) => !r.sub).length;
    el.innerHTML = `${back('/gv/bai-tap', 'Bài tập')}<h1>Bảng nộp bài</h1><p class="muted">${esc(a.title)} · hạn ${a.due}</p>
      <div class="card"><div class="row spread wrap" style="margin-bottom:8px"><span class="small">${rows.length - missing}/${rows.length} học viên mẫu đã nộp</span><button class="btn primary sm" id="rm" ${missing ? '' : 'disabled'}>Nhắc ${missing} bạn chưa nộp</button></div>
      <table class="t"><tr><th>Học viên</th><th>Trạng thái</th><th>Nộp lúc</th><th></th></tr>
      ${rows.map((r) => `<tr><td>${esc(r.name)}${r.real ? ' <span class="chip brand">tài khoản demo</span>' : ''}</td><td>${r.real && g ? `<span class="chip good">Đã nhận xét · ${esc(g.score)}</span>` : r.sub ? '<span class="chip brand">Đã nhận</span>' : '<span class="chip">Chưa nộp</span>'}</td><td>${r.at || '–'}</td>
        <td class="num">${r.sub ? `<button class="btn sm" data-n="${esc(r.name)}">${r.real && g ? 'Sửa nhận xét' : 'Mở bài, nhận xét'}</button>` : ''}</td></tr>`).join('')}</table></div>`;
    const rm = el.querySelector('#rm'); rm.onclick = () => { rm.disabled = true; rm.textContent = 'Đã nhắc'; if (!rows.find((r) => r.real).sub) S.pushNotif({ text: `Nhắc nộp bài "${a.title}" (hạn ${a.due}).`, kind: 'Bài tập' }); toast('Đã gửi nhắc qua trung tâm thông báo và email'); };
    el.querySelectorAll('[data-n]').forEach((b) => (b.onclick = () => {
      const r = rows.find((x) => x.name === b.dataset.n);
      modal(`<h2>${esc(r.name)} · ${esc(a.title)}</h2><div class="doc-view" style="aspect-ratio:16/7"><div class="muted">🖼️ ${esc(r.file || 'figma.com/file/bai-lam-' + r.name.split(' ').pop().toLowerCase())}</div></div>
        <label class="f">Nhận xét (gắn vào bài nộp, học viên thấy ngay)</label><textarea id="fb">${esc(r.real && g ? g.feedback : 'Luồng rõ ràng. Màn 2 nên gom nút chính về một chỗ.')}</textarea>
        <label class="f">Kết quả</label><select id="sc"><option>Tốt</option><option>Đạt</option><option>Cần sửa</option></select>
        <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-close>Hủy</button><button class="btn primary" id="ok">Gửi nhận xét</button></div>`,
      (m, close) => (m.querySelector('#ok').onclick = () => {
        if (r.real) { S.setGrade(a.id, { score: m.querySelector('#sc').value, feedback: m.querySelector('#fb').value }); S.pushNotif({ text: `Giảng viên đã nhận xét bài "${a.title}".`, kind: 'Bài tập' }); }
        close(); toast('Đã gửi nhận xét'); submissions(el, p);
      }));
    }));
  }

  /* Rubric bài cuối và phiếu chấm present (F-17) */
  function rubric(el) {
    let r = S.rubric().map((x) => ({ ...x }));
    const draw = () => {
      const total = r.reduce((a, x) => a + +x.w, 0);
      el.innerHTML = `<h1>Rubric bài cuối khóa</h1><div class="grid g2" style="align-items:start">
        <div class="card"><h3>Tiêu chí chấm</h3><p class="small muted">Công bố trước để học viên biết chuẩn khi làm bài.</p>
          ${r.map((x, i) => `<div class="row" style="margin-top:6px"><input data-n="${i}" value="${esc(x.name)}"><input data-w="${i}" type="number" value="${x.w}" style="width:80px"><span class="small">%</span><button class="btn sm ghost" data-x="${i}">✕</button></div>`).join('')}
          <div class="row spread" style="margin-top:10px"><button class="btn sm" id="ad">+ Thêm tiêu chí</button><span class="small ${total === 100 ? '' : ''}" style="color:${total === 100 ? 'var(--good)' : 'var(--crit)'}">Tổng ${total}%</span></div>
          <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn primary" id="sv" ${total === 100 ? '' : 'disabled'}>Lưu và công bố</button></div></div>
        <div class="card"><h3>Phiếu chấm present</h3><label class="f">Học viên</label><select id="who">${D.learners.map((l) => `<option>${esc(l.name)}</option>`).join('')}</select>
          ${r.map((x, i) => `<div class="row spread" style="margin-top:8px"><span class="small">${esc(x.name)} (${x.w}%)</span><input type="range" min="0" max="10" value="7" data-s="${i}" style="width:140px"><b data-v="${i}">7</b></div>`).join('')}
          <div class="row spread" style="margin-top:12px"><b>Điểm tổng: <span id="tot"></span>/10</b><button class="btn primary sm" id="gr">Lưu điểm</button></div>
          <ul class="list small" id="done" style="margin-top:8px">${Object.entries(store.get('presentScores', {})).map(([n, v]) => `<li>${esc(n)}: <b>${v}</b>/10</li>`).join('')}</ul></div></div>`;
      const sync = () => { el.querySelectorAll('[data-n]').forEach((x) => (r[+x.dataset.n].name = x.value)); el.querySelectorAll('[data-w]').forEach((x) => (r[+x.dataset.w].w = +x.value)); };
      el.querySelectorAll('[data-w]').forEach((x) => (x.onchange = () => { sync(); draw(); }));
      el.querySelectorAll('[data-x]').forEach((x) => (x.onclick = () => { sync(); r.splice(+x.dataset.x, 1); draw(); }));
      el.querySelector('#ad').onclick = () => { sync(); r.push({ name: 'Tiêu chí mới', w: 0 }); draw(); };
      el.querySelector('#sv').onclick = () => { sync(); S.setRubric(r); S.pushNotif({ text: 'Giảng viên đã công bố rubric bài cuối khóa.', kind: 'Bài tập' }); toast('Đã công bố rubric. Học viên thấy trong đề bài cuối.'); };
      const tot = () => { let t = 0; el.querySelectorAll('[data-s]').forEach((x) => { el.querySelector(`[data-v="${x.dataset.s}"]`).textContent = x.value; t += (+x.value * r[+x.dataset.s].w) / 100; }); el.querySelector('#tot').textContent = t.toFixed(1).replace('.', ','); return t; };
      el.querySelectorAll('[data-s]').forEach((x) => (x.oninput = tot)); tot();
      el.querySelector('#gr').onclick = () => { const ps = store.get('presentScores', {}); ps[el.querySelector('#who').value] = tot().toFixed(1).replace('.', ','); store.set('presentScores', ps); toast('Đã lưu điểm present'); draw(); };
    };
    draw();
  }

  /* Mở slot chữa bài (F-18) */
  function slots(el) {
    const list = S.slots();
    el.innerHTML = `<h1>Lịch chữa bài 1-1</h1><p class="muted">Mở khung giờ, học viên tự chọn. Không cần Trợ giảng xếp lịch tay.</p>
      <div class="grid g2" style="align-items:start"><div class="card"><h3>Các khung đã mở</h3><ul class="list">${list.map((x) => `<li class="row spread"><span>🗓️ ${esc(x.when)}</span>${x.by ? `<span class="chip ${x.by === ME ? 'brand' : 'good'}">${esc(x.by)}</span>` : '<span class="chip">Còn trống</span>'}</li>`).join('')}</ul></div>
      <div class="card"><h3>Mở thêm khung</h3><label class="f">Ngày</label><input id="d" value="T7 09/01"><label class="f">Giờ</label><input id="h" value="10:20–10:40">
        <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" id="ok">Mở khung</button></div></div></div>`;
    el.querySelector('#ok').onclick = () => { S.setSlots(list.concat([{ id: 'sl' + Date.now(), when: `${el.querySelector('#d').value} · ${el.querySelector('#h').value}`, by: null }])); toast('Đã mở khung mới'); slots(el); };
  }

  /* Báo cáo sau buổi (F-20) */
  function report(el) {
    const qs = S.questions(), ans = S.answered();
    el.innerHTML = `<h1>Báo cáo sau buổi</h1><p class="muted">Từ câu hỏi trong video, game trong buổi và phản hồi Tally</p>
      <div class="grid g2" style="align-items:start">
        <div class="card"><h3>Buổi 8 · Tỷ lệ trả lời đúng theo câu</h3>${hBars({ items: [
          { name: 'Card sorting dùng để làm gì?', value: 0.88 }, { name: 'Sitemap khác user flow ở đâu?', value: 0.59 },
          { name: 'Khi nào dùng điều hướng phẳng?', value: 0.71 }, { name: 'Nhãn điều hướng nên đặt theo ai?', value: 0.93 }], max: 1, fmt: (v) => pct(v) })}
          <p class="small" style="margin-top:10px">⚠ <b>41% sai</b> câu "Sitemap khác user flow ở đâu?". Gợi ý: ôn lại 10 phút đầu buổi 9.</p></div>
        <div class="card"><h3>Học viên còn vướng (Tally)</h3><ul class="list"><li>"Chưa phân biệt được sitemap và user flow" · 9 bạn</li><li>"Không biết khi nào dừng card sorting" · 4 bạn</li><li>"Cần thêm ví dụ app thật" · 6 bạn</li></ul><div class="small muted">Điểm buổi 3,8/5 · 35 phản hồi</div></div>
      </div>
      <div class="card" style="margin-top:16px"><h3>Câu hỏi trong video buổi 5</h3><table class="t"><tr><th>Giây</th><th>Câu hỏi</th><th class="num">Lớp đúng</th><th>${esc(ME)}</th></tr>
        ${qs.map((q, i) => `<tr><td>${fmtT(q.t)}</td><td>${esc(q.q)}</td><td class="num">${pct([0.82, 0.67, 0.74][i] ?? 0.7)}</td><td>${ans[q.t] === undefined ? '<span class="chip">Chưa xem tới</span>' : ans[q.t] ? '<span class="chip good">Đúng</span>' : '<span class="chip crit">Sai</span>'}</td></tr>`).join('')}</table></div>`;
  }

  /* Kho game và trình soạn (F-19) */
  function games(el) {
    el.innerHTML = `<h1>Kho game</h1><p class="muted">Game dùng lại giữa các khóa. Kết quả từng học viên lưu vào LMS.</p>
      <div class="grid" style="grid-template-columns:minmax(0,1.4fr) minmax(280px,1fr);align-items:start"><div class="grid g2">${S.games().map((g) => `<div class="card"><div class="row spread"><h3>${esc(g.name)}</h3><span class="chip">${esc(g.kind)}</span></div><p class="small muted">${g.isNew ? 'Vừa tạo' : `Đã dùng ở ${g.used} khóa`}</p>
        <div class="row wrap"><button class="btn sm primary" data-g="${esc(g.name)}">Chơi trong buổi</button><a class="btn sm" href="#/gv/video-tuong-tac">Chèn vào video</a></div></div>`).join('')}</div>
      <div class="card"><h3>Soạn game mới</h3><label class="f">Tên game</label><input id="gn" value="Ai nhanh hơn: wireframe hay mockup?"><label class="f">Loại</label><select id="gk"><option>Trắc nghiệm</option><option>Đúng sai</option><option>Kéo thả</option></select>
        <label class="f">Câu 1</label><input value="Wireframe có cần màu thương hiệu không?"><label class="f">Câu 2</label><input value="Mockup khác wireframe ở điểm nào?">
        <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" id="sv">Lưu vào kho</button></div></div></div>`;
    el.querySelector('#sv').onclick = () => { S.addGame({ name: el.querySelector('#gn').value, kind: el.querySelector('#gk').value, used: 0, isNew: true }); toast('Đã lưu vào kho game'); games(el); };
    el.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => modal(`<h2>${esc(b.dataset.g)}</h2><p>Học viên vào bằng mã <b style="font-size:22px;letter-spacing:2px">482 913</b> hoặc từ trang buổi học.</p>
      <label class="row small"><input type="checkbox" style="width:auto"> Chế độ cả lớp (chiếu bảng xếp hạng lên Meet)</label><p class="small muted" id="jn">32/45 học viên đã vào…</p>
      <div class="row" style="justify-content:flex-end"><button class="btn" data-close>Đóng</button><button class="btn primary" id="st">Bắt đầu</button></div>`, (m) => {
        m.querySelector('#st').onclick = () => { m.querySelector('#jn').innerHTML = '<b>Đang chơi…</b> Kết quả sẽ có trong Báo cáo sau buổi.'; m.querySelector('#st').disabled = true; };
      })));
  }

  /* Tiêu chí tốt nghiệp và danh sách đủ điều kiện (F-24) */
  function criteria(el) {
    const v = S.crit();
    const eligible = (pctv) => D.learners.filter((l) => l.submit * 100 >= pctv);
    el.innerHTML = `<h1>Tiêu chí tốt nghiệp</h1><p class="muted">Áp dụng cho ${esc(D.course.name)} ${esc(D.course.cohort)}. LMS tự lập danh sách tốt nghiệp và cấp chứng chỉ.</p>
      <div class="grid g2" style="align-items:start"><div class="card"><label class="f">Tỷ lệ bài tập tối thiểu (%)</label><input type="number" id="p" value="${v.pct}" min="0" max="100">
        <label class="row small" style="margin-top:10px"><input type="checkbox" id="f" style="width:auto" ${v.final ? 'checked' : ''}> Bắt buộc nộp bài cuối khóa</label>
        <label class="f">Điều kiện thêm của Giảng viên</label><input id="x" value="${esc(v.extra)}">
        <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" id="s">Lưu</button></div></div>
      <div class="card"><h3>Dự kiến đủ điều kiện (mẫu 8 bạn): <span id="ct"></span></h3><ul class="list small" id="el"></ul></div></div>`;
    const paint = () => { const p = +el.querySelector('#p').value; const e = eligible(p); el.querySelector('#ct').textContent = `${e.length}/${D.learners.length}`; el.querySelector('#el').innerHTML = D.learners.map((l) => `<li class="row spread"><span>${esc(l.name)}</span><span>${pct(l.submit)} ${e.includes(l) ? '<span class="chip good">Đủ</span>' : '<span class="chip">Chưa đủ</span>'}</span></li>`).join(''); };
    el.querySelector('#p').oninput = paint; paint();
    el.querySelector('#s').onclick = () => { store.set('crit', { pct: +el.querySelector('#p').value, final: el.querySelector('#f').checked, extra: el.querySelector('#x').value }); toast('Đã lưu. Trang tốt nghiệp của học viên cập nhật theo.'); };
  }

  const who = { name: D.course.instructor, email: 'bao.tran@uxf.vn', role: 'Giảng viên' };
  window.Instructor = { routes: [
    { path: '/gv', render: home }, { path: '/gv/ho-so-lop', render: classProfile }, { path: '/gv/buoi', render: sessions },
    { path: '/gv/duyet-moc', render: review }, { path: '/gv/video-tuong-tac', render: interactive },
    { path: '/gv/bai-tap', render: assignments }, { path: '/gv/nop-bai', render: submissions }, { path: '/gv/nop-bai/:id', render: submissions },
    { path: '/gv/rubric', render: rubric }, { path: '/gv/lich', render: slots }, { path: '/gv/bao-cao', render: report },
    { path: '/gv/kho-game', render: games }, { path: '/gv/tieu-chi', render: criteria },
    { path: '/gv/thong-bao', render: (el) => Learner.notifications(el, 'gv') }, { path: '/gv/ho-so', render: (el) => Learner.profile(el, who) },
  ] };
})();
