/* Màn hình Giảng viên (dùng trong Phương án 2). */
(function () {
  const D = window.DATA, { esc, pct, fmtT, toast, store, hBars, modal } = window.U;
  const c = D.cohorts[0];

  function home(el) {
    const risk = D.learners.filter((l) => l.flag);
    el.innerHTML = `<h1>Lớp ${esc(D.course.name)} ${esc(D.course.cohort)}</h1><p class="muted">${c.students} học viên · Buổi tới: Buổi 9 "Wireframe low-fi" · T3 18/12 19:30</p>
      <div class="grid g4">${[['Chuyên cần', c.attendance], ['Xem video', c.video], ['Nộp bài', c.submit], ['Đúng ở game', c.game]].map(([l, v]) => `<div class="card kpi"><div class="l">${l}</div><div class="v">${pct(v)}</div></div>`).join('')}</div>
      <div class="grid g2" style="margin-top:16px;align-items:start">
        <div class="card"><h3>Việc của bạn</h3><ul class="list">
          <li class="row spread"><div><span class="chip warn">Chờ duyệt</span> Mốc phần chính video buổi 8 (Trợ giảng đã sửa)</div><a class="btn sm primary" href="#/gv/duyet-moc">Duyệt</a></li>
          <li class="row spread"><div><span class="chip brand">Chuẩn bị</span> Tải tài liệu buổi 9</div><a class="btn sm" href="#/gv/tai-lieu">Tải lên</a></li>
          <li class="row spread"><div><span class="chip">Chữa bài</span> 29/48 bài "Sitemap và user flow" đã nộp</div><a class="btn sm" href="#/gv/nop-bai">Xem</a></li>
          <li class="row spread"><div><span class="chip">Báo cáo</span> Buổi 8: 41% trả lời sai câu về IA</div><a class="btn sm" href="#/gv/bao-cao">Xem</a></li>
        </ul></div>
        <div class="card"><h3>Học viên cần chú ý</h3><ul class="list">${risk.map((l) => `<li><b>${esc(l.name)}</b><div class="small" style="color:var(--crit)">⚠ ${esc(l.flag)}</div></li>`).join('')}</ul></div>
      </div>`;
  }

  function review(el) {
    const ch = D.video.chapters.map((x) => ({ ...x }));
    const saved = store.get('approved8', null);
    el.innerHTML = `<h1>Duyệt mốc phần chính · Buổi 8</h1><p class="muted">Mục lục tự sinh từ bản chép lời, Trợ giảng đã sửa tên và loại. Bạn chỉ cần chọn phần chính để học viên xem nhanh.</p>
      <div class="card">${saved ? '<div class="chip good" style="margin-bottom:8px">✓ Đã duyệt</div>' : ''}<table class="t"><tr><th>Mốc</th><th>Tên chương</th><th>Loại</th><th class="num">Phần chính</th></tr>
      ${ch.map((x, i) => `<tr><td>${fmtT(x.t)}</td><td>${esc(x.title)}</td><td><span class="chip">${esc(x.type)}</span></td><td class="num"><input type="checkbox" style="width:auto" data-i="${i}" ${(saved ? saved[i] : x.main) ? 'checked' : ''}></td></tr>`).join('')}</table>
      <div class="row spread" style="margin-top:12px"><span class="small muted" id="sum"></span><button class="btn primary" id="ok">Duyệt và công bố</button></div></div>`;
    const sum = () => { const sel = [...el.querySelectorAll('[data-i]')].map((b) => b.checked); let d = 0; ch.forEach((x, i) => { if (sel[i]) d += (ch[i + 1]?.t ?? D.video.duration) - x.t; }); el.querySelector('#sum').textContent = `Phần chính: ${Math.round(d / 60)} phút / ${Math.round(D.video.duration / 60)} phút`; return sel; };
    el.querySelectorAll('[data-i]').forEach((b) => (b.onchange = sum)); sum();
    el.querySelector('#ok').onclick = () => { store.set('approved8', sum()); toast('Đã công bố. Học viên dùng được chế độ "Chỉ phần chính".'); review(el); };
  }

  function submissions(el) {
    const names = D.learners.map((l) => l.name);
    el.innerHTML = `<h1>Bảng nộp bài</h1><p class="muted">Bài "Sitemap và user flow" · hạn 21/12 · 29/48 đã nộp</p>
      <div class="card"><div class="row spread wrap" style="margin-bottom:8px"><div class="bar" style="flex:1;min-width:200px"><i style="width:${(29 / 48) * 100}%"></i></div><button class="btn primary sm" id="rm">Nhắc 19 bạn chưa nộp</button></div>
      <table class="t"><tr><th>Học viên</th><th>Trạng thái</th><th>Nộp lúc</th><th></th></tr>
      ${names.map((n, i) => { const sub = i % 3 !== 1; return `<tr><td>${esc(n)}</td><td>${sub ? '<span class="chip brand">Đã nhận</span>' : '<span class="chip">Chưa nộp</span>'}</td><td>${sub ? `${18 + i}:0${i} 1${5 + (i % 3)}/12` : '–'}</td>
        <td class="num">${sub ? '<button class="btn sm" data-fix>Chữa bài</button>' : ''}</td></tr>`; }).join('')}</table></div>`;
    el.querySelector('#rm').onclick = (e) => { e.target.disabled = true; e.target.textContent = 'Đã nhắc'; toast('Đã gửi nhắc qua trung tâm thông báo và email'); };
    el.querySelectorAll('[data-fix]').forEach((b) => (b.onclick = () => modal(`<h2>Nhận xét bài</h2><p class="small muted">Nhận xét gắn thẳng vào bài nộp, học viên thấy ngay.</p><textarea placeholder="Nhận xét…"></textarea>
      <label class="f">Kết quả</label><select><option>Tốt</option><option>Đạt</option><option>Cần sửa</option></select>
      <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-close>Hủy</button><button class="btn primary" data-close onclick="U.toast('Đã gửi nhận xét')">Gửi</button></div>`)));
  }

  function report(el) {
    el.innerHTML = `<h1>Báo cáo sau buổi 8</h1><p class="muted">Từ câu hỏi trong video, game trong buổi và phản hồi Tally</p>
      <div class="grid g2" style="align-items:start">
        <div class="card"><h3>Tỷ lệ trả lời đúng theo câu</h3>${hBars({ items: [
          { name: 'Card sorting dùng để làm gì?', value: 0.88 }, { name: 'Sitemap khác user flow ở đâu?', value: 0.59 },
          { name: 'Khi nào dùng điều hướng phẳng?', value: 0.71 }, { name: 'Nhãn điều hướng nên đặt theo ai?', value: 0.93 }], max: 1, fmt: (v) => pct(v) })}
          <p class="small" style="margin-top:10px">⚠ <b>41% sai</b> câu "Sitemap khác user flow ở đâu?". Gợi ý: ôn lại 10 phút đầu buổi 9.</p></div>
        <div class="card"><h3>Học viên còn vướng</h3><ul class="list"><li>"Chưa phân biệt được sitemap và user flow" · 9 bạn</li><li>"Không biết khi nào dừng card sorting" · 4 bạn</li><li>"Cần thêm ví dụ app thật" · 6 bạn</li></ul>
          <div class="small muted">Điểm buổi 3,8/5 · 35 phản hồi</div></div>
      </div>`;
  }

  function games(el) {
    el.innerHTML = `<h1>Kho game</h1><p class="muted">Game dùng lại được giữa các khóa. Kết quả từng học viên lưu vào LMS.</p>
      <div class="grid g2">${D.games.map((g) => `<div class="card"><div class="row spread"><h3>${esc(g.name)}</h3><span class="chip">${esc(g.kind)}</span></div><p class="small muted">Đã dùng ở ${g.used} khóa</p>
        <div class="row"><button class="btn sm primary" data-g="${esc(g.name)}">Chơi trong buổi</button><button class="btn sm" onclick="U.toast('Demo: chèn game vào video tại giây đang chọn')">Chèn vào video</button></div></div>`).join('')}</div>`;
    el.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => modal(`<h2>${esc(b.dataset.g)}</h2><p>Học viên vào bằng mã <b style="font-size:22px;letter-spacing:2px">482 913</b> hoặc từ trang buổi học.</p>
      <label class="row small"><input type="checkbox" style="width:auto"> Chế độ cả lớp (chiếu bảng xếp hạng lên Meet)</label><p class="small muted">32/45 học viên đã vào…</p>
      <div class="row" style="justify-content:flex-end"><button class="btn primary" data-close onclick="U.toast('Demo: bắt đầu game')">Bắt đầu</button></div>`)));
  }

  function upload(el) {
    el.innerHTML = `<h1>Tài liệu buổi 9 · Wireframe low-fi</h1><p class="muted">Tải tài liệu lên một lần, LMS gắn vào trang buổi học, tự thêm watermark và tắt tải về.</p>
      <div class="card" style="max-width:640px"><div class="empty" style="border:2px dashed var(--line-2);border-radius:10px" id="dz">⬆️ Kéo thả slide, PDF vào đây<br><button class="btn sm" style="margin-top:8px">Chọn file</button></div>
      <ul class="list" id="ls" style="margin-top:10px"><li class="row spread"><span>📄 Slide buổi 9 (bản nháp).pdf</span><span class="chip good">Đã tải</span></li></ul></div>`;
    el.querySelector('#dz button').onclick = () => { el.querySelector('#ls').insertAdjacentHTML('beforeend', '<li class="row spread"><span>📑 Bài tập wireframe.pdf</span><span class="chip good">Đã tải</span></li>'); toast('Đã tải lên và gắn vào buổi 9'); };
  }

  function criteria(el) {
    const v = store.get('crit', { pct: 80, final: true, extra: 'Tham gia ít nhất 1 buổi present' });
    el.innerHTML = `<h1>Tiêu chí tốt nghiệp</h1><p class="muted">Áp dụng cho ${esc(D.course.name)} ${esc(D.course.cohort)}. LMS tự lập danh sách tốt nghiệp và cấp chứng chỉ.</p>
      <div class="card" style="max-width:560px"><label class="f">Tỷ lệ bài tập tối thiểu (%)</label><input type="number" id="p" value="${v.pct}" min="0" max="100">
      <label class="row small" style="margin-top:10px"><input type="checkbox" id="f" style="width:auto" ${v.final ? 'checked' : ''}> Bắt buộc nộp bài cuối khóa</label>
      <label class="f">Điều kiện thêm của Giảng viên</label><input id="x" value="${esc(v.extra)}">
      <p class="small muted" style="margin-top:10px">Với tiêu chí này, dự kiến <b>39/48</b> học viên đủ điều kiện.</p>
      <div class="row" style="justify-content:flex-end"><button class="btn primary" id="s">Lưu</button></div></div>`;
    el.querySelector('#s').onclick = () => { store.set('crit', { pct: +el.querySelector('#p').value, final: el.querySelector('#f').checked, extra: el.querySelector('#x').value }); toast('Đã lưu tiêu chí'); };
  }

  window.Instructor = { routes: [
    { path: '/gv', render: home }, { path: '/gv/duyet-moc', render: review }, { path: '/gv/nop-bai', render: submissions },
    { path: '/gv/bao-cao', render: report }, { path: '/gv/kho-game', render: games }, { path: '/gv/tai-lieu', render: upload }, { path: '/gv/tieu-chi', render: criteria },
  ] };
})();
