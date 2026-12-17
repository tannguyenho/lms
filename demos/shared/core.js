/* Tiện ích chung: router, lưu trạng thái, toast, modal, tooltip, biểu đồ SVG. */
(function () {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtT = (sec) => {
    sec = Math.max(0, Math.floor(sec));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
  };
  const pct = (x, d = 0) => (x == null ? '–' : (x * 100).toFixed(d) + '%');

  const KEY = 'uxf-lms-demo-' + (document.documentElement.dataset.app || 'app');
  const store = {
    get(k, def) { try { const v = JSON.parse(localStorage.getItem(KEY) || '{}')[k]; return v === undefined ? def : v; } catch { return def; } },
    set(k, v) { let o = {}; try { o = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch {} o[k] = v; localStorage.setItem(KEY, JSON.stringify(o)); },
    reset() { localStorage.removeItem(KEY); },
  };

  function toast(msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  }
  function modal(html, onMount) {
    const bg = document.createElement('div'); bg.className = 'modal-bg';
    bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
    const close = () => bg.remove();
    bg.addEventListener('click', (e) => { if (e.target === bg || e.target.closest('[data-close]')) close(); });
    document.body.appendChild(bg); onMount && onMount(bg.querySelector('.modal'), close);
    return close;
  }

  let tipEl;
  function tip(e, html) {
    if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'tip'; document.body.appendChild(tipEl); }
    if (!html) { tipEl.style.display = 'none'; return; }
    tipEl.innerHTML = html; tipEl.style.display = 'block';
    tipEl.style.left = Math.min(e.clientX + 12, innerWidth - tipEl.offsetWidth - 8) + 'px'; tipEl.style.top = e.clientY + 14 + 'px';
  }
  function bindTips(root) {
    root.querySelectorAll('[data-tip]').forEach((n) => {
      n.addEventListener('mousemove', (e) => tip(e, n.dataset.tip));
      n.addEventListener('mouseleave', () => tip(null));
    });
  }

  /* Router đơn giản theo hash. routes: [{ path:'/session/:id', render(el, params) }] */
  function router(routes, el, onChange) {
    function go() {
      const h = (location.hash.replace(/^#/, '') || routes[0].path).split('?')[0];
      for (const r of routes) {
        const keys = []; const re = new RegExp('^' + r.path.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '$');
        const m = h.match(re);
        if (m) {
          const params = {}; keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1])));
          if (window.__cleanup) { window.__cleanup(); window.__cleanup = null; }
          document.querySelectorAll('.modal-bg').forEach((n) => n.remove()); el.innerHTML = ''; r.render(el, params); bindTips(el); onChange && onChange(h); window.scrollTo(0, 0); return;
        }
      }
      location.hash = routes[0].path;
    }
    addEventListener('hashchange', go); go();
  }

  /* --- Biểu đồ SVG nhỏ gọn, có tooltip khi rê chuột --- */
  // Đường: series [{name,color,values,dash}] trên nhãn x chung, một trục y.
  function lineChart({ labels, series, height = 220, yMax, ySuffix = '' }) {
    const W = 640, H = height, L = 36, R = 64, T = 12, B = 28;
    const max = yMax || Math.ceil(Math.max(...series.flatMap((s) => s.values.filter((v) => v != null))) / 10) * 10;
    const x = (i) => L + (i * (W - L - R)) / (labels.length - 1), y = (v) => T + (1 - v / max) * (H - T - B);
    let g = '<g class="grid">';
    for (let k = 0; k <= 4; k++) { const v = (max * k) / 4; g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${Math.round(v)}${ySuffix}</text>`; }
    g += '</g>';
    labels.forEach((lb, i) => (g += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${esc(lb)}</text>`));
    series.forEach((s) => {
      const pts = s.values.map((v, i) => (v == null ? null : [x(i), y(v)])).filter(Boolean);
      g += `<polyline fill="none" stroke="${s.color}" stroke-width="2" ${s.dash ? 'stroke-dasharray="5 4"' : ''} points="${pts.map((p) => p.join(',')).join(' ')}"/>`;
      pts.forEach((p) => (g += `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${s.color}" stroke="#fff" stroke-width="2"/>`));
      const last = pts[pts.length - 1];
      g += `<text x="${last[0] + 8}" y="${last[1] + 4}" style="fill:var(--text);font-weight:600">${esc(s.name)}</text>`;
    });
    labels.forEach((lb, i) => {
      const t = `<b>${esc(lb)}</b><br>` + series.map((s) => `${esc(s.name)}: ${s.values[i] == null ? '–' : s.values[i] + ySuffix}`).join('<br>');
      const w = (W - L - R) / (labels.length - 1);
      g += `<rect x="${x(i) - w / 2}" y="${T}" width="${w}" height="${H - T - B}" fill="transparent" data-tip="${esc(t)}"/>`;
    });
    return `<svg class="viz" viewBox="0 0 ${W} ${H}" width="100%" role="img">${g}</svg>`;
  }
  // Cột ngang: items [{name,value,label}] một màu.
  function hBars({ items, color = 'var(--seq7)', max, fmt = (v) => v }) {
    max = max || Math.max(...items.map((i) => i.value));
    return `<div class="col" style="gap:8px">${items.map((i) => `
      <div data-tip="${esc(`<b>${esc(i.name)}</b><br>${fmt(i.value)}`)}">
        <div class="row spread small"><span>${esc(i.name)}</span><b style="font-variant-numeric:tabular-nums">${fmt(i.value)}</b></div>
        <div class="bar" style="height:10px"><i style="width:${(i.value / max) * 100}%;background:${color}"></i></div>
      </div>`).join('')}</div>`;
  }
  // Cột dọc nhóm: groups [{name, values:[..]}] với series [{name,color}].
  function groupBars({ groups, series, height = 220, max = 1, fmt = (v) => pct(v) }) {
    const W = 640, H = height, L = 36, R = 10, T = 10, B = 40;
    const gw = (W - L - R) / groups.length, bw = Math.min(26, (gw - 16) / series.length - 2);
    const y = (v) => T + (1 - v / max) * (H - T - B);
    let g = '<g class="grid">';
    for (let k = 0; k <= 4; k++) { const v = (max * k) / 4; g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${fmt(v)}</text>`; }
    g += '</g>';
    groups.forEach((gr, gi) => {
      const x0 = L + gi * gw + (gw - series.length * (bw + 2)) / 2;
      gr.values.forEach((v, si) => {
        if (v == null) return;
        const x = x0 + si * (bw + 2), h = H - B - y(v);
        g += `<path d="M${x},${H - B} v${-(h - 4)} q0,-4 4,-4 h${bw - 8} q4,0 4,4 v${h - 4} z" fill="${series[si].color}" data-tip="${esc(`<b>${esc(gr.name)}</b><br>${esc(series[si].name)}: ${fmt(v)}`)}"/>`;
      });
      g += `<text x="${L + gi * gw + gw / 2}" y="${H - 22}" text-anchor="middle">${esc(gr.name)}</text>`;
    });
    return `<svg class="viz" viewBox="0 0 ${W} ${H}" width="100%" role="img">${g}</svg>`;
  }
  const legend = (series) => `<div class="legend">${series.map((s) => `<span><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join('')}</div>`;

  window.U = { esc, fmtT, pct, store, toast, modal, tip, bindTips, router, lineChart, hBars, groupBars, legend };
})();
