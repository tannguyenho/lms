/* Dashboard C-level: trước khóa (tuyển sinh), trong khóa (lớp học, cảnh báo, phản hồi), sau khóa (kết quả). */
(function () {
  const D = window.DATA, { esc, pct, toast, lineChart, hBars, groupBars, legend, modal, store } = window.U;
  const live = D.cohorts.filter((c) => c.status === 'Đang học');
  const atRisk = D.learners.filter((l) => l.flag);
  const kpi = (v, l, d, cls = '') => `<div class="card kpi"><div class="l">${l}</div><div class="v">${v}</div>${d ? `<div class="d ${cls}">${d}</div>` : ''}</div>`;
  const avg = (k) => live.reduce((a, c) => a + c[k] * c.students, 0) / live.reduce((a, c) => a + c.students, 0);

  function overview(el) {
    const last = D.finished[D.finished.length - 2];
    el.innerHTML = `<div class="row spread wrap"><div><h1>Tổng quan</h1><p class="muted">Cập nhật 17/12/2026 08:00 · Toàn bộ khóa của UXF</p></div>
      <div class="row"><select id="fc" style="width:auto"><option value="">Tất cả khóa</option>${D.cohorts.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select><select style="width:auto"><option>12 tuần gần nhất</option><option>Năm 2026</option></select></div></div>
      <div class="grid g4">
        ${kpi(live.reduce((a, c) => a + c.students, 0), 'Học viên đang học', `${live.length} lớp đang chạy`)}
        ${kpi(pct(avg('attendance')), 'Chuyên cần trung bình', '▼ 3 điểm so với 4 tuần trước', '" style="color:var(--crit)')}
        ${kpi(atRisk.length + 7, 'Học viên có nguy cơ bỏ học', '⚠ 4 bạn mới trong tuần', '" style="color:var(--warn)')}
        ${kpi('31 / 33', 'Tuyển sinh K13 so với K12', 'Cùng thời điểm T-3 tuần')}
      </div>
      <div class="grid g2" style="margin-top:16px;align-items:start">
        <div class="card"><div class="row spread"><h3>Cần chú ý</h3><a href="#/canh-bao" class="small">Xem tất cả →</a></div><ul class="list">
          <li class="row spread"><div><span class="chip crit">⚠ Nguy cơ</span> <b>UI Design K07</b>: 6 học viên vắng 2 buổi liền hoặc trễ 2 bài</div><a class="btn sm" href="#/lop/ui07">Xem</a></li>
          <li class="row spread"><div><span class="chip warn">▼ Phản hồi</span> <b>UX Foundation K12</b>: buổi 8 chỉ đạt 3,8/5 ("IA khó")</div><a class="btn sm" href="#/phan-hoi">Xem</a></li>
          <li class="row spread"><div><span class="chip brand">Tuyển sinh</span> <b>K13</b> chậm hơn K12 2 học viên ở tuần T-3</div><a class="btn sm" href="#/tuyen-sinh">Xem</a></li>
        </ul></div>
        <div class="card"><h3>Khóa vừa kết thúc: ${esc(last.name)}</h3><div class="grid g2">
          ${[['Tốt nghiệp', last.grad], ['Đã nhận bằng', last.cert], ['Đã nhận quà', last.gift], ['Chia sẻ online', last.share]].map(([l, v]) => `<div><div class="small muted">${l}</div><div style="font-size:22px;font-weight:700">${pct(v)}</div></div>`).join('')}
        </div><p class="small muted" style="margin-top:8px">${last.referral} học viên mới đến từ link giới thiệu của khóa này. <a href="#/ket-qua">So sánh các khóa →</a></p></div>
      </div>`;
      el.querySelector('#fc').onchange = (e) => { const v = e.target.value; if (!v) return; location.hash = D.cohorts.find((c) => c.id === v).status === 'Tuyển sinh' ? '/tuyen-sinh' : '/lop/' + v; };
  }

  function enrol(el) {
    const s = [{ name: 'K13', color: 'var(--s1)', values: D.enrolK13 }, { name: 'K12', color: 'var(--s2)', values: D.enrolK12, dash: true }];
    const pay = D.funnel[2].value;
    el.innerHTML = `<h1>Trước khóa · Tuyển sinh</h1><p class="muted">UX Foundation K13 · khai giảng 12/01/2027</p>
      <div class="grid g4">${kpi(pay, 'Đã thanh toán', 'Mục tiêu 48')}${kpi(pct(pay / 48), 'Đạt mục tiêu')}${kpi(D.funnel[0].value, 'Để lại thông tin')}${kpi(pct(pay / D.funnel[1].value), 'Tư vấn → thanh toán', '▲ 4 điểm so với K12', '" style="color:var(--good)')}</div>
      <div class="grid g2" style="margin-top:16px;align-items:start">
        <div class="card"><h3>Số học viên đã thanh toán, cộng dồn theo tuần trước khai giảng</h3><p class="small muted">K13 đang tuyển (nét liền) so với K12 khóa trước (nét đứt)</p>${legend(s)}${lineChart({ labels: D.enrolWeeks, series: s, yMax: 60 })}</div>
        <div class="col">
          <div class="card"><h3>Phễu tuyển sinh K13</h3>${hBars({ items: D.funnel })}</div>
          <div class="card"><h3>Nguồn học viên đã thanh toán</h3>${hBars({ items: D.enrolSources, color: 'var(--seq5)' })}<p class="tiny muted" style="margin-top:8px">"Học viên cũ giới thiệu" đến từ link chia sẻ chứng chỉ có mã giảm 10%.</p></div>
        </div></div>`;
  }

  function classes(el, p) {
    if (p && p.id) return classDetail(el, p.id);
    const series = [{ name: 'Chuyên cần', color: 'var(--s1)' }, { name: 'Xem video', color: 'var(--s2)' }, { name: 'Nộp bài', color: 'var(--s3)' }];
    el.innerHTML = `<h1>Trong khóa · Tình trạng lớp học</h1><p class="muted">So sánh các lớp đang chạy. Bấm vào lớp để xem từng học viên.</p>
      <div class="card"><h3>Tỷ lệ theo lớp</h3>${legend(series)}${groupBars({ groups: live.map((c) => ({ name: c.name, values: [c.attendance, c.video, c.submit] })), series })}</div>
      <div class="card" style="margin-top:16px"><table class="t"><tr><th>Lớp</th><th class="num">Học viên</th><th class="num">Chuyên cần</th><th class="num">Xem video</th><th class="num">Nộp bài</th><th class="num">Điểm game</th><th class="num">Nguy cơ</th><th></th></tr>
        ${live.map((c) => `<tr><td><b>${esc(c.name)}</b></td><td class="num">${c.students}</td><td class="num">${pct(c.attendance)}</td><td class="num">${pct(c.video)}</td><td class="num">${pct(c.submit)}</td><td class="num">${pct(c.game)}</td>
        <td class="num">${c.risk ? `<span class="chip ${c.risk > 3 ? 'crit' : 'warn'}">⚠ ${c.risk}</span>` : '<span class="chip good">0</span>'}</td><td class="num"><a class="btn sm" href="#/lop/${c.id}">Chi tiết</a></td></tr>`).join('')}</table></div>`;
  }
  function classDetail(el, id) {
    const c = D.cohorts.find((x) => x.id === id) || live[0];
    el.innerHTML = `<div class="small muted"><a href="#/lop">← Các lớp</a></div><h1>${esc(c.name)}</h1>
      <div class="grid g4">${kpi(c.students, 'Học viên')}${kpi(pct(c.attendance), 'Chuyên cần')}${kpi(pct(c.video), 'Xem video')}${kpi(pct(c.submit), 'Nộp bài')}</div>
      <div class="card" style="margin-top:16px"><h3>Học viên (mẫu 8 bạn)</h3><table class="t"><tr><th>Học viên</th><th class="num">Vắng</th><th class="num">Trễ bài</th><th class="num">Xem video</th><th class="num">Nộp bài</th><th>Cảnh báo</th></tr>
      ${D.learners.map((l, i) => `<tr style="cursor:pointer" data-l="${i}"><td><a href="#" onclick="return false">${esc(l.name)}</a></td><td class="num">${l.absent}</td><td class="num">${l.late}</td><td class="num">${pct(l.video)}</td><td class="num">${pct(l.submit)}</td><td>${l.flag ? `<span class="chip crit">⚠ ${esc(l.flag)}</span>` : '<span class="chip good">✓ Ổn</span>'}</td></tr>`).join('')}</table><p class="tiny muted">Bấm vào học viên để xem chi tiết.</p></div>`;
    el.querySelectorAll('[data-l]').forEach((r) => (r.onclick = () => { const l = D.learners[+r.dataset.l];
      modal(`<h2>${esc(l.name)}</h2><p class="muted small">${esc(c.name)}</p>${l.flag ? `<div class="chip crit">⚠ ${esc(l.flag)}</div>` : '<div class="chip good">✓ Đang học tốt</div>'}
        <table class="t" style="margin-top:10px"><tr><td>Buổi vắng</td><td class="num">${l.absent}</td></tr><tr><td>Bài trễ hạn</td><td class="num">${l.late}</td></tr><tr><td>Đã xem video</td><td class="num">${pct(l.video)}</td></tr><tr><td>Đã nộp bài</td><td class="num">${pct(l.submit)}</td></tr><tr><td>Đúng ở game</td><td class="num">${pct(l.game)}</td></tr></table>
        <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-close>Đóng</button></div>`); }));
  }

  function alerts(el) {
    el.innerHTML = `<h1>Cảnh báo nguy cơ bỏ học</h1><p class="muted">Luật: vắng 2 buổi liền hoặc trễ 2 bài liền. Cảnh báo gửi cho C-level và Trợ giảng của lớp.</p>
      <div class="card"><table class="t"><tr><th>Học viên</th><th>Lớp</th><th>Lý do</th><th>Trợ giảng</th><th></th></tr>
      ${atRisk.map((l, i) => `<tr><td><b>${esc(l.name)}</b></td><td>UX Foundation K12</td><td><span class="chip crit">⚠ ${esc(l.flag)}</span></td><td>${i % 2 || store.get('nudged', []).includes(l.name) ? `<span class="chip ${i % 2 ? 'good' : 'warn'}">${i % 2 ? 'Đã liên hệ' : 'Đã nhắc'}</span>` : '<span class="chip">Chưa xử lý</span>'}</td>
        <td class="num"><button class="btn sm" data-n="${esc(l.name)}">Nhắc Trợ giảng</button></td></tr>`).join('')}</table></div>`;
    el.querySelectorAll('[data-n]').forEach((b) => (b.onclick = () => { toast('Đã nhắc Trợ giảng Thu Hà liên hệ ' + b.dataset.n); store.set('nudged', store.get('nudged', []).concat([b.dataset.n])); alerts(el); }));
  }

  function feedback(el) {
    el.innerHTML = `<h1>Phản hồi học viên</h1><p class="muted">Gom từ form Tally nhúng sau mỗi buổi · UX Foundation K12</p>
      <div class="grid g2" style="align-items:start"><div class="card"><h3>Điểm trung bình theo buổi (thang 5)</h3>${hBars({ items: D.feedback.map((f) => ({ name: f.session, value: f.score })), max: 5, fmt: (v) => v.toFixed(1).replace('.', ',') })}</div>
      <div class="card"><h3>Ý kiến nổi bật</h3><ul class="list">${D.feedback.map((f) => `<li><b>${f.session}</b> · ${f.n} phản hồi<div class="muted">"${esc(f.top)}"</div></li>`).join('')}</ul></div></div>`;
  }

  function results(el) {
    const series = [{ name: 'Tốt nghiệp', color: 'var(--s1)' }, { name: 'Chia sẻ online', color: 'var(--s2)' }];
    el.innerHTML = `<h1>Sau khóa · Kết quả cuối khóa</h1><p class="muted">Tốt nghiệp, bằng và quà đã giao, chia sẻ và giới thiệu, so giữa các khóa</p>
      <div class="card"><h3>Tỷ lệ tốt nghiệp và chia sẻ online theo khóa</h3>${legend(series)}${groupBars({ groups: D.finished.map((f) => ({ name: f.name, values: [f.grad, f.share] })), series })}</div>
      <div class="card" style="margin-top:16px"><table class="t"><tr><th>Khóa</th><th class="num">Học viên</th><th class="num">Tốt nghiệp</th><th class="num">Đã nhận bằng</th><th class="num">Đã nhận quà</th><th class="num">Chia sẻ online</th><th class="num">Học viên mới từ giới thiệu</th></tr>
      ${D.finished.map((f) => `<tr><td><b>${esc(f.name)}</b></td><td class="num">${f.students}</td><td class="num">${pct(f.grad)}</td><td class="num">${pct(f.cert)}</td><td class="num">${pct(f.gift)}</td><td class="num">${pct(f.share)}</td><td class="num">${f.referral}</td></tr>`).join('')}</table>
      <p class="tiny muted" style="margin-top:8px">"Đã nhận bằng" lấy từ nút xác nhận của học viên. "Chia sẻ online" là học viên đã dán link bài đăng để nhận mã 10%.</p></div>`;
  }

  function notifs(el) {
    const read = store.get('clRead', false);
    const list = [
      ...atRisk.map((l) => ({ t: 'Hôm nay 07:00', text: `⚠ ${l.name} (UX Foundation K12): ${l.flag}`, href: '#/canh-bao', unread: !read })),
      { t: 'Hôm qua', text: '⚠ UI Design K07 có 2 học viên mới chạm ngưỡng nguy cơ', href: '#/lop/ui07', unread: !read },
      { t: 'Thứ Hai', text: 'Báo cáo tuần: tuyển sinh K13 đạt 31/48', href: '#/tuyen-sinh', unread: false },
    ];
    el.innerHTML = `<h1>Thông báo</h1><div class="card"><ul class="list">${list.map((n) => `<li class="row spread"><div>${n.unread ? '<b>' : ''}${esc(n.text)}${n.unread ? '</b>' : ''}<div class="tiny muted">${n.t}</div></div><a class="btn sm" href="${n.href}">Xem</a></li>`).join('')}</ul>
      <div class="row spread" style="margin-top:10px"><label class="row small"><input type="checkbox" style="width:auto" checked> Gửi cảnh báo nguy cơ bỏ học qua email</label><button class="btn sm" id="rd">Đánh dấu đã đọc</button></div></div>`;
    el.querySelector('#rd').onclick = () => { store.set('clRead', true); notifs(el); };
  }
  function profile(el) {
    el.innerHTML = `<h1>Hồ sơ</h1><div class="grid g2" style="align-items:start"><div class="card"><label class="f">Họ tên</label><input value="Chu Văn An"><label class="f">Email</label><input value="an.chu@uxf.vn" disabled>
      <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn primary" onclick="U.toast('Đã lưu')">Lưu</button></div></div>
      <div class="col"><div class="card"><h3>Đổi mật khẩu</h3><label class="f">Mật khẩu mới</label><input type="password"><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" onclick="U.toast('Đã đổi mật khẩu')">Đổi</button></div></div>
      <div class="card"><div class="row spread"><span>🔐 Xác thực 2 bước</span><span class="chip good">Đang bật (bắt buộc)</span></div><p class="small muted" style="margin-top:6px">Quyền: chỉ xem báo cáo mọi khóa, không sửa dữ liệu lớp.</p></div>
      <button class="btn" onclick="Auth.logout()">Đăng xuất</button></div></div>`;
  }
  window.CLevel = { unread: () => (store.get('clRead', false) ? 0 : atRisk.length + 1),
    routes: [
      { path: '/tong-quan', render: overview },
      { path: '/tuyen-sinh', render: enrol },
      { path: '/lop', render: classes },
      { path: '/lop/:id', render: classes },
      { path: '/canh-bao', render: alerts },
      { path: '/phan-hoi', render: feedback },
      { path: '/ket-qua', render: results },
      { path: '/thong-bao', render: notifs },
      { path: '/ho-so', render: profile },
    ],
  };
})();
