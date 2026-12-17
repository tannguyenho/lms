/* Đăng nhập, quên mật khẩu, xác thực 2 bước, giới hạn thiết bị, thanh toán và tự ghi danh (F-32, F-44, F-43, F-01). */
(function () {
  const { esc, store, toast } = window.U;
  const CSS = `.auth{position:fixed;inset:0;z-index:100;background:linear-gradient(135deg,#eef2ff,#f6f7f9 60%);overflow:auto;display:flex;align-items:flex-start;justify-content:center;padding:6vh 16px}
  .auth .box{background:#fff;border:1px solid var(--line);border-radius:14px;box-shadow:0 10px 40px rgba(16,24,40,.08);width:100%;max-width:440px;padding:28px}
  .auth .box.wide{max-width:760px}.auth .brand{font-weight:800;font-size:20px;display:flex;gap:8px;align-items:center;margin-bottom:18px}
  .auth .brand b{background:var(--brand);color:#fff;border-radius:8px;padding:3px 8px;font-size:14px}
  .auth .full{width:100%;justify-content:center;margin-top:12px}.auth .or{text-align:center;color:var(--text-3);font-size:12px;margin:12px 0 0}
  .auth .demo{background:#f8fafc;border:1px dashed var(--line-2);border-radius:10px;padding:10px 12px;margin-top:16px;font-size:13px}
  .otp{display:flex;gap:8px;justify-content:center;margin:14px 0}.otp input{width:44px;height:52px;text-align:center;font-size:22px;font-weight:700;padding:0}
  .mail{border:1px solid var(--line);border-radius:10px;overflow:hidden;margin-top:12px}.mail .hd{background:#f2f4f7;padding:10px 14px;font-size:13px}.mail .bd{padding:16px}
  .pay{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}.pay label{border:1px solid var(--line-2);border-radius:8px;padding:10px;font-size:13px;font-weight:600;display:flex;gap:6px;align-items:center;cursor:pointer}
  .pay input{width:auto}.sumrow{display:flex;justify-content:space-between;padding:6px 0;font-size:14px}`;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  const COURSE_NEXT = { id: 'ur04', name: 'UX Research K04', start: '15/01/2027', sessions: 10, price: 6900000, instructor: 'Phạm Thanh Tâm' };
  const vnd = (n) => n.toLocaleString('vi-VN') + 'đ';

  function gate(cfg) {
    const saved = store.get('auth', null);
    if (saved) { cfg.onLogin(saved); return; }
    const wrap = document.createElement('div'); wrap.className = 'auth'; document.body.appendChild(wrap);
    const done = (acc) => { store.set('auth', acc); wrap.remove(); cfg.onLogin(acc, true); };
    const box = (html, wide) => { wrap.innerHTML = `<div class="box ${wide ? 'wide' : ''}"><div class="brand"><b>UXF</b> ${esc(cfg.brand)}</div>${html}</div>`; return wrap.querySelector('.box'); };

    function login(prefill) {
      const acc = prefill || cfg.accounts[0];
      const b = box(`<h2>Đăng nhập</h2><p class="muted small">Một tài khoản dùng cho mọi app của UXF.</p>
        <label class="f">Email</label><input id="em" value="${esc(acc.email)}">
        <label class="f">Mật khẩu</label><input id="pw" type="password" value="demo1234">
        <div class="row spread" style="margin-top:8px"><label class="row small"><input type="checkbox" style="width:auto" checked> Ghi nhớ</label><a href="#" id="fg" class="small">Quên mật khẩu?</a></div>
        <button class="btn primary full" id="go">Đăng nhập</button>
        <div class="or">hoặc</div><button class="btn full" id="gg">G  Đăng nhập với Google</button>
        ${cfg.signup ? '<p class="small" style="text-align:center;margin-top:14px">Chưa có tài khoản? <a href="#" id="su">Đăng ký và thanh toán khóa học</a></p>' : ''}
        <div class="demo"><b>Bản demo:</b> chọn tài khoản để đăng nhập nhanh<div class="row wrap" style="margin-top:6px">${cfg.accounts.map((a, i) => `<button class="btn sm" data-a="${i}">${esc(a.label)}</button>`).join('')}</div></div>`);
      const pick = () => cfg.accounts.find((a) => a.email === b.querySelector('#em').value.trim()) || acc;
      b.querySelector('#go').onclick = () => next(pick());
      b.querySelector('#gg').onclick = () => { toast('Demo: xác thực qua Google'); next(pick()); };
      b.querySelector('#fg').onclick = (e) => { e.preventDefault(); forgot(pick()); };
      b.querySelectorAll('[data-a]').forEach((x) => (x.onclick = () => login(cfg.accounts[+x.dataset.a])));
      const su = b.querySelector('#su'); if (su) su.onclick = (e) => { e.preventDefault(); checkout(wrap, { onDone: () => done(cfg.accounts[0]), onBack: () => login() }); };
    }
    function next(acc) { if (acc.twofa) twofa(acc); else if (acc.role === 'hv') device(acc); else done(acc); }
    function twofa(acc) {
      const b = box(`<h2>Xác thực 2 bước</h2><p class="muted small">Vai ${esc(acc.roleName)} thấy dữ liệu cả lớp nên cần thêm một lớp bảo vệ. Nhập mã 6 số trong ứng dụng xác thực.</p>
        <div class="otp">${[2, 4, 6, 8, 1, 0].map((n) => `<input maxlength="1" value="${n}">`).join('')}</div>
        <p class="tiny muted" style="text-align:center">Bản demo đã điền sẵn mã.</p><button class="btn primary full" id="ok">Xác nhận</button>
        <p class="small" style="text-align:center;margin-top:10px"><a href="#" id="bk">← Quay lại</a></p>`);
      b.querySelector('#ok').onclick = () => done(acc); b.querySelector('#bk').onclick = (e) => { e.preventDefault(); login(acc); };
    }
    function device(acc) {
      const b = box(`<h2>Tài khoản đang mở ở thiết bị khác</h2><p class="muted">Mỗi tài khoản học viên dùng tối đa <b>2 thiết bị</b> và xem 1 nơi một lúc.</p>
        <ul class="list"><li class="row spread"><span>💻 MacBook của Minh Anh · lần cuối hôm qua</span><span class="chip good">Thiết bị quen</span></li>
        <li class="row spread"><span>📱 iPhone của Minh Anh · đang xem video buổi 5</span><span class="chip warn">Đang mở</span></li></ul>
        <p class="small">Tiếp tục đăng nhập ở đây sẽ <b>đăng xuất phiên trên iPhone</b>.</p>
        <button class="btn primary full" id="ok">Tiếp tục ở thiết bị này</button><button class="btn full" id="bk">Hủy</button>`);
      b.querySelector('#ok').onclick = () => done(acc); b.querySelector('#bk').onclick = () => login(acc);
    }
    function forgot(acc) {
      let b = box(`<h2>Quên mật khẩu</h2><p class="muted small">Nhập email, chúng tôi gửi link đặt lại mật khẩu.</p><label class="f">Email</label><input id="em" value="${esc(acc.email)}">
        <button class="btn primary full" id="ok">Gửi link đặt lại</button><p class="small" style="text-align:center;margin-top:10px"><a href="#" id="bk">← Đăng nhập</a></p>`);
      b.querySelector('#bk').onclick = (e) => { e.preventDefault(); login(acc); };
      b.querySelector('#ok').onclick = () => {
        b = box(`<h2>Kiểm tra email</h2><p class="muted small">Bản demo hiện email ngay bên dưới.</p>
          <div class="mail"><div class="hd"><b>UXF Learn</b> &lt;no-reply@uxf.vn&gt; · Đặt lại mật khẩu</div><div class="bd">Chào bạn, bấm nút dưới để đặt mật khẩu mới. Link hết hạn sau 30 phút.<br><br><button class="btn primary" id="rsp">Đặt mật khẩu mới</button></div></div>`);
        b.querySelector('#rsp').onclick = () => {
          b = box(`<h2>Đặt mật khẩu mới</h2><label class="f">Mật khẩu mới</label><input type="password" value="matkhaumoi1"><label class="f">Nhập lại</label><input type="password" value="matkhaumoi1"><button class="btn primary full" id="sv">Lưu và đăng nhập</button>`);
          b.querySelector('#sv').onclick = () => { toast('Đã đổi mật khẩu'); login(acc); };
        };
      };
    }
    login();
  }

  /* Luồng thanh toán và tự ghi danh. container: phần tử để vẽ; dùng được cả trước đăng nhập và trong app. */
  function checkout(container, { onDone, onBack, code = '' }) {
    const c = COURSE_NEXT;
    const inAuth = container.classList.contains('auth');
    const box = (html) => { container.innerHTML = inAuth ? `<div class="box wide"><div class="brand"><b>UXF</b> Đăng ký khóa học</div>${html}</div>` : `<div class="card" style="max-width:760px">${html}</div>`; return container.firstElementChild; };
    function step1() {
      const b = box(`<div class="small muted">Bước 1/3 · Thông tin</div><h2>${esc(c.name)}</h2><p class="muted">Khai giảng ${c.start} · ${c.sessions} buổi · Giảng viên ${esc(c.instructor)}</p>
        <div class="grid g2"><div><label class="f">Họ tên</label><input id="nm" value="Nguyễn Minh Anh"></div><div><label class="f">Email</label><input id="em" value="minhanh@vidu.vn"></div>
        <div><label class="f">Số điện thoại</label><input value="0912 345 678"></div><div><label class="f">Biết UXF qua</label><select><option>Bạn bè giới thiệu</option><option>Facebook</option><option>Google</option></select></div></div>
        <div class="row spread" style="margin-top:16px">${onBack ? '<button class="btn" id="bk">← Quay lại</button>' : '<span></span>'}<button class="btn primary" id="nx">Tiếp tục thanh toán</button></div>`);
      b.querySelector('#nx').onclick = step2; const bk = b.querySelector('#bk'); if (bk) bk.onclick = onBack;
    }
    function step2() {
      let disc = 0;
      const b = box(`<div class="small muted">Bước 2/3 · Thanh toán</div><h2>Thanh toán online</h2>
        <div class="grid g2" style="align-items:start"><div>
          <label class="f">Phương thức</label><div class="pay"><label><input type="radio" name="pm" checked> QR chuyển khoản</label><label><input type="radio" name="pm"> Thẻ ATM/Visa</label><label><input type="radio" name="pm"> Ví MoMo</label></div>
          <label class="f">Mã giảm giá</label><div class="row"><input id="cp" placeholder="VD: UXF-MA10" value="${esc(code)}"><button class="btn" id="ap">Áp dụng</button></div><div id="cpm" class="small" style="margin-top:4px"></div>
        </div><div class="card flat" style="background:#fafbfc"><b>${esc(c.name)}</b><div class="sumrow"><span>Học phí</span><span>${vnd(c.price)}</span></div><div class="sumrow" id="dr"></div><hr style="border:0;border-top:1px solid var(--line)"><div class="sumrow"><b>Tổng</b><b id="tt"></b></div></div></div>
        <div class="row spread" style="margin-top:16px"><button class="btn" id="bk">← Quay lại</button><button class="btn primary" id="pay">Thanh toán</button></div>`);
      const paint = () => { b.querySelector('#dr').innerHTML = disc ? `<span>Mã giới thiệu (−10%)</span><span style="color:var(--good)">−${vnd(c.price * disc)}</span>` : ''; b.querySelector('#tt').textContent = vnd(c.price * (1 - disc)); };
      const apply = () => { const v = b.querySelector('#cp').value.trim().toUpperCase(); if (!v) return; if (/^UXF-[A-Z]+10$/.test(v)) { disc = 0.1; b.querySelector('#cpm').innerHTML = '<span style="color:var(--good)">✓ Đã áp dụng mã giảm 10% của bạn</span>'; } else { disc = 0; b.querySelector('#cpm').innerHTML = '<span style="color:var(--crit)">Mã không hợp lệ</span>'; } paint(); };
      b.querySelector('#ap').onclick = apply; if (code) apply(); paint();
      b.querySelector('#bk').onclick = step1;
      b.querySelector('#pay').onclick = () => { const p = b.querySelector('#pay'); p.disabled = true; p.textContent = 'Đang xử lý…'; setTimeout(step3, 1200); };
    }
    function step3() {
      const b = box(`<div class="small muted">Bước 3/3 · Hoàn tất</div><h2>✅ Thanh toán thành công</h2>
        <ul class="list"><li>✓ Đã nhận thanh toán</li><li>✓ LMS đã tự tạo tài khoản và <b>ghi danh vào lớp ${esc(c.name)}</b></li><li>✓ Đã gửi email đăng nhập tới minhanh@vidu.vn</li></ul>
        <div class="mail"><div class="hd"><b>UXF Learn</b> &lt;no-reply@uxf.vn&gt; · Chào mừng bạn đến ${esc(c.name)}</div><div class="bd">Bạn đã được ghi danh vào lớp <b>${esc(c.name)}</b>, khai giảng ${c.start}.<br>Trước buổi 1, hãy làm khảo sát đầu vào (3 phút) để Giảng viên hiểu bạn hơn.<br><br><button class="btn primary" id="go">Vào lớp</button></div></div>`);
      b.querySelector('#go').onclick = () => { window.S && S.addClass('ur04'); onDone && onDone(); };
    }
    step1();
  }

  function logout() { store.set('auth', null); location.hash = ''; location.reload(); }
  window.Auth = { gate, checkout, logout, COURSE_NEXT };
})();
