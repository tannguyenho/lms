/* Màn hình học viên dùng chung cho cả 2 phương án. */
(function () {
  const D = window.DATA, { esc, fmtT, pct, store, toast, modal } = window.U;
  const ses = (id) => D.sessions.find((s) => s.id === id);
  const V = D.video;

  /* ---------- Trạng thái học viên (lưu trong trình duyệt) ---------- */
  const st = {
    notes() { return store.get('notes', [
      { t: 2105, text: 'Case bảo hiểm: chia bước khai sức khỏe thành 3 màn → +18% hoàn thành. Dùng cho bài cuối.' },
      { t: 5400, text: 'Vẽ đường cảm xúc theo dữ liệu, không vẽ cho đẹp.' },
    ]); },
    setNotes(n) { store.set('notes', n); },
    subs() { return store.get('subs', {}); },
    setSub(id, v) { const s = st.subs(); s[id] = v; store.set('subs', s); },
    answered() { return store.get('answered', {}); },
    setAnswered(t, ok) { const a = st.answered(); a[t] = ok; store.set('answered', a); },
    absent() { return store.get('absent', {}); },
  };
  function asgStatus(a) {
    const s = st.subs()[a.id];
    if (s) return { key: 'received', at: s.at, file: s.file };
    return { key: a.status };
  }
  const STATUS = {
    graded: ['good', 'Đã chấm'], received: ['brand', 'Đã nhận'], late: ['crit', 'Quá hạn'], todo: ['', 'Chưa nộp'],
  };
  const chipFor = (a) => { const s = asgStatus(a); const [c, l] = STATUS[s.key]; return `<span class="chip ${c}">${l}</span>`; };

  function gradState() {
    const ex = D.assignments.filter((a) => !a.final);
    const done = ex.filter((a) => ['graded', 'received'].includes(asgStatus(a).key)).length;
    const finalA = D.assignments.find((a) => a.final);
    const finalDone = asgStatus(finalA).key !== 'todo';
    const sim = store.get('simGrad', false);
    return { done, total: ex.length, ratio: done / ex.length, finalDone, sim,
      ok: sim || (done / ex.length >= D.course.gradRule.exercisePct / 100 && finalDone) };
  }

  /* ---------- Trang chủ học viên ---------- */
  function home(el, opts = {}) {
    const next = D.sessions.find((s) => s.next);
    const late = D.assignments.filter((a) => asgStatus(a).key === 'late');
    const todo = D.assignments.filter((a) => asgStatus(a).key === 'todo' && !a.final);
    const makeup = D.sessions.filter((s) => s.makeup);
    const cont = D.sessions.find((s) => s.id === 's5');
    const unread = D.notifications.filter((n) => n.unread).length;
    el.innerHTML = `
      <div class="row spread wrap" style="margin-bottom:16px">
        <div><h1>Chào ${esc(D.me.name.split(' ').pop())} 👋</h1><div class="muted">${esc(D.course.name)} ${esc(D.course.cohort)} · Giảng viên ${esc(D.course.instructor)}</div></div>
        <a class="btn" href="#/thong-bao">🔔 Thông báo ${unread ? `<span class="chip crit">${unread}</span>` : ''}</a>
      </div>
      <div class="grid g3">
        <div class="card" style="grid-column:span 2;border-color:#c9d7ff;background:linear-gradient(135deg,#fff,#f3f6ff)">
          <div class="chip brand">Buổi tới</div>
          <h2 style="margin-top:8px">Buổi ${next.no}: ${esc(next.title)}</h2>
          <p class="muted">${next.date} · ${next.time} · Google Meet</p>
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
      <h2 style="margin:22px 0 10px">Việc cần làm</h2>
      <div class="card"><ul class="list">
        ${late.map((a) => `<li class="row spread wrap"><div><span class="chip crit">Quá hạn ${a.due}</span> <b>${esc(a.title)}</b><div class="small muted">Buổi ${ses(a.session).no}</div></div><a class="btn sm primary" href="#/bai-tap/${a.id}">Nộp bài</a></li>`).join('')}
        ${makeup.map((s) => `<li class="row spread wrap"><div><span class="chip warn">Học bù</span> <b>Buổi ${s.no}: ${esc(s.title)}</b><div class="small muted">Bạn đã nghỉ buổi này. Còn 2 phần chính cần xem (38 phút).</div></div><a class="btn sm" href="#/buoi/${s.id}?bu=1">Xem phần cần bù</a></li>`).join('')}
        <li class="row spread wrap"><div><span class="chip brand">Xem tiếp</span> <b>Buổi ${cont.no}: ${esc(cont.title)}</b><div class="small muted">Đã xem ${pct(cont.watched)} · dừng ở 1:17:40</div></div><a class="btn sm" href="#/buoi/${cont.id}/4660">Xem tiếp</a></li>
        ${todo.map((a) => `<li class="row spread wrap"><div><span class="chip">Hạn ${a.due}</span> <b>${esc(a.title)}</b></div><a class="btn sm" href="#/bai-tap/${a.id}">Xem đề</a></li>`).join('')}
      </ul></div>
      ${opts.extra || ''}`;
    el.querySelector('[data-act=meet]').onclick = () => toast('Demo: mở Google Meet của lớp. LMS tự ghi nhận bạn đã vào lớp.');
    el.querySelector('[data-act=absent]').onclick = () => absentForm(next);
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
    const asg = D.assignments.find((a) => a.session === s.id);
    const upcoming = s.attended === null;
    el.innerHTML = `
      <div class="small muted"><a href="#/lo-trinh">Lộ trình</a> › ${esc(D.modules.find((m) => m.id === s.module).name)}</div>
      <div class="row spread wrap" style="margin:6px 0 12px">
        <div><h1>Buổi ${s.no}: ${esc(s.title)}</h1><div class="muted small">${s.date}${s.time ? ' · ' + s.time : ''} · Giảng viên ${esc(D.course.instructor)} · Trợ giảng ${esc(D.course.ta)}</div></div>
        <div class="row">${s.attended === true ? '<span class="chip good">✓ Đã điểm danh</span>' : s.attended === false ? '<span class="chip warn">Vắng · cần học bù</span>' : '<span class="chip brand">Sắp diễn ra</span>'}</div>
      </div>
      <div class="tabs" role="tablist">
        <button data-tab="video" class="on">Video buổi học</button><button data-tab="docs">Slide và tài liệu</button>
        <button data-tab="hw">Bài tập${asg ? ' (1)' : ''}</button><button data-tab="form">Phản hồi buổi</button>
      </div>
      <div id="tab"></div>`;
    const tab = el.querySelector('#tab');
    const tabs = {
      video: () => upcoming ? (tab.innerHTML = `<div class="card empty">Video sẽ có sau buổi học khoảng 2 giờ, kèm mục lục tự động.<br><br>
        <button class="btn" id="ab">Báo nghỉ buổi này</button></div>`, tab.querySelector('#ab').onclick = () => absentForm(s)) : videoTab(tab, s, startT, q.get('bu')),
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
  }

  function videoTab(root, s, startT, makeup) {
    const ch = V.chapters, mainDur = ch.reduce((acc, c, i) => acc + (c.main ? (ch[i + 1]?.t ?? V.duration) - c.t : 0), 0);
    let t = startT, playing = false, speed = 1, mainOnly = !!makeup, timer, lastT = t, side = 'toc', query = '';
    root.innerHTML = `
      ${makeup ? `<div class="card flat" style="background:var(--warn-soft);border-color:#f3d48a;margin-bottom:12px"><b>Bạn đã nghỉ buổi này.</b> Chế độ "Chỉ phần chính" đã bật để bạn bù nhanh: ${Math.round(mainDur / 60)} phút thay vì ${Math.round(V.duration / 60)} phút.</div>` : ''}
      <div class="grid" style="grid-template-columns:minmax(0,1.7fr) minmax(280px,1fr);align-items:start" id="vg">
        <div>
          <div class="player">
            <div class="screen"><div class="ch" id="chT"></div><div class="ty" id="chY"></div><div class="wm" id="wm" style="left:6%;top:8%">${esc(D.me.name)} · ${esc(D.me.email)}</div><div id="ov"></div></div>
            <div style="background:#151b2b;padding:6px 14px 0"><div class="timeline" id="tl"><div class="track"></div>
                ${ch.map((c, i) => { const e = ch[i + 1]?.t ?? V.duration; return `<div class="seg ${c.main ? 'main' : ''}" style="left:${(c.t / V.duration) * 100}%;width:${((e - c.t) / V.duration) * 100}%"></div>`; }).join('')}
                <div class="played" id="pl"></div>
                ${V.questions.map((q) => `<div class="qdot" style="left:${(q.t / V.duration) * 100}%" title="Câu hỏi tương tác"></div>`).join('')}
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
          <div class="tabs" style="margin-bottom:8px"><button data-s="toc" class="on">Mục lục</button><button data-s="search">Tìm trong video</button><button data-s="notes">Ghi chú</button></div>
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
        const ok = +b.dataset.i === q.answer; st.setAnswered(q.t, ok);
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
      const q = V.questions.find((q) => q.t > lastT && q.t <= t && st.answered()[q.t] === undefined);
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
    const s = asgStatus(a), se = ses(a.session);
    const div = document.createElement('div'); div.className = 'card'; div.style.maxWidth = '720px';
    div.innerHTML = `<div class="row spread wrap"><div><div class="small muted">Buổi ${se.no} · Hạn ${a.due}</div><h2>${esc(a.title)}</h2></div>${chipFor(a)}</div>
      ${a.final ? `<p>Hoàn thiện case study từ nghiên cứu tới prototype. Chấm theo rubric công bố trước:</p>
        <table class="t"><tr><th>Tiêu chí</th><th class="num">Trọng số</th></tr><tr><td>Nghiên cứu có bằng chứng</td><td class="num">25%</td></tr><tr><td>Định nghĩa vấn đề rõ</td><td class="num">20%</td></tr><tr><td>Giải pháp và prototype</td><td class="num">35%</td></tr><tr><td>Trình bày</td><td class="num">20%</td></tr></table>`
      : '<p>Làm theo hướng dẫn trong slide buổi học. Nộp link Figma hoặc file PDF.</p>'}
      <div id="sub"></div>`;
    root.appendChild(div);
    const sub = div.querySelector('#sub');
    if (s.key === 'graded') sub.innerHTML = `<div class="card flat" style="background:var(--good-soft);border-color:#b7e4c0"><b>Kết quả: ${esc(a.score)}</b><p style="margin:4px 0 0">Nhận xét của Giảng viên: ${esc(a.feedback)}</p></div>`;
    else if (s.key === 'received') sub.innerHTML = `<div class="card flat" style="background:var(--brand-soft);border-color:#c9d7ff">✅ <b>Đã nhận bài</b>${s.at ? ' lúc ' + esc(s.at) : ''}${s.file ? ` · <span class="small">${esc(s.file)}</span>` : ''}<div class="small muted">Bài đã tới Trợ giảng và Giảng viên. Bạn sẽ nhận thông báo khi có nhận xét.</div></div>`;
    else {
      sub.innerHTML = `<label class="f">Link bài làm (Figma, Google Drive, PDF…)</label><input id="lk" placeholder="https://www.figma.com/file/…">
        <label class="f">Lời nhắn cho người chấm</label><textarea id="ms" placeholder="Không bắt buộc"></textarea>
        <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn primary" id="sb">Nộp bài</button></div>`;
      sub.querySelector('#sb').onclick = () => {
        const lk = sub.querySelector('#lk').value.trim() || 'https://www.figma.com/file/demo-bai-lam';
        const d = new Date(); const at = d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' ' + d.toLocaleDateString('vi-VN');
        st.setSub(a.id, { at, file: lk }); toast('Đã nộp. Biên nhận đã gửi vào email của bạn.');
        root.innerHTML = ''; assignmentCard(root, a);
      };
    }
  }
  function assignments(el, params) {
    if (params.id) { const a = D.assignments.find((x) => x.id === params.id); el.innerHTML = '<div class="small muted" style="margin-bottom:8px"><a href="#/bai-tap">← Tất cả bài tập</a></div>'; assignmentCard(el, a); return; }
    const g = gradState();
    el.innerHTML = `<h1>Bài tập</h1><p class="muted">Đã hoàn thành ${g.done}/${g.total} bài tập theo buổi (${pct(g.ratio)}). Cần ${D.course.gradRule.exercisePct}% để tốt nghiệp.</p>
      <div class="card"><table class="t"><tr><th>Bài</th><th>Buổi</th><th>Hạn</th><th>Trạng thái</th><th></th></tr>
      ${D.assignments.map((a) => `<tr><td><b>${esc(a.title)}</b>${a.final ? ' <span class="chip brand">Bài cuối</span>' : ''}</td><td>${ses(a.session).no}</td><td>${a.due}</td><td>${chipFor(a)}</td><td class="num"><a class="btn sm" href="#/bai-tap/${a.id}">Mở</a></td></tr>`).join('')}</table></div>`;
  }

  /* ---------- Tốt nghiệp, nhận bằng và chia sẻ (F-24, F-25) ---------- */
  function certificate(el) {
    const g = gradState(), r = D.course.gradRule;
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
      <div class="col" style="margin-top:14px">
        <div class="row spread wrap"><b>1. Xác nhận đã nhận bằng và quà</b>${got ? '<span class="chip good">✓ Đã xác nhận</span>' : '<button class="btn sm primary" id="gt">Tôi đã nhận</button>'}</div>
        <div><b>2. Chia sẻ thành quả</b><p class="small muted" style="margin:2px 0 6px">Bài chia sẻ kèm link giới thiệu của bạn. Bạn bè đăng ký qua link được giảm giá.</p>
          <div class="row wrap"><button class="btn sm" data-sh="LinkedIn">in LinkedIn</button><button class="btn sm" data-sh="Facebook">f Facebook</button><button class="btn sm" id="cp">Sao chép link ${refLink}</button></div></div>
        <div><b>3. Nhận mã giảm 10% cho khóa tiếp theo</b><p class="small muted" style="margin:2px 0 6px">Dán link bài bạn đã đăng.</p>
          ${shared ? `<div class="card flat" style="background:var(--good-soft);border-color:#b7e4c0">🎁 Mã của bạn: <b style="font-size:18px;letter-spacing:1px">UXF-MA10</b><div class="small">Giảm 10% cho khóa tiếp theo của bạn. Đã gửi vào email.</div></div>`
          : `<div class="row"><input id="pl" placeholder="https://www.linkedin.com/posts/…"><button class="btn primary" id="cl">Nhận mã</button></div>`}</div>
      </div>`;
    const gt = cc.querySelector('#gt'); if (gt) gt.onclick = () => { store.set('certGot', true); toast('Đã xác nhận. Trợ giảng không cần hỏi lại bạn.'); certificate(el); };
    cc.querySelectorAll('[data-sh]').forEach((b) => (b.onclick = () => toast(`Demo: mở ${b.dataset.sh} với bài viết soạn sẵn và link ${refLink}`)));
    cc.querySelector('#cp').onclick = () => toast('Đã sao chép ' + refLink);
    const cl = cc.querySelector('#cl'); if (cl) cl.onclick = () => { const v = cc.querySelector('#pl').value.trim(); if (!/^https?:\/\//.test(v)) { toast('Hãy dán link bài đăng (bắt đầu bằng https://)'); return; } store.set('shared', v); toast('Đã nhận link. Mã giảm giá đã được cấp.'); certificate(el); };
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

  function notifications(el) {
    el.innerHTML = `<h1>Thông báo</h1><div class="card"><ul class="list">${D.notifications.map((n) => `<li class="row spread"><div>${n.unread ? '<b>' : ''}${esc(n.text)}${n.unread ? '</b>' : ''}<div class="tiny muted">${n.t}</div></div><span class="chip">${n.kind}</span></li>`).join('')}</ul>
      <p class="small muted" style="margin-top:10px">Mọi thông báo của lớp gom ở đây. Bạn có thể bật nhận thêm qua email.</p></div>`;
  }

  window.Learner = { home, roadmap, session, assignments, certificate, search, notifications, absentForm, gradState,
    routes: (homeFn) => [
      { path: '/trang-chu', render: homeFn || home },
      { path: '/lo-trinh', render: roadmap },
      { path: '/buoi/:id', render: session },
      { path: '/buoi/:id/:t', render: session },
      { path: '/tim-kiem', render: search },
      { path: '/bai-tap', render: assignments },
      { path: '/bai-tap/:id', render: assignments },
      { path: '/chung-chi', render: certificate },
      { path: '/thong-bao', render: notifications },
    ] };
})();
