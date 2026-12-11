(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const f4 = v => String(+Number(v).toFixed(4));
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const redraws = {};
  const LINKS = [
    ['الموقع الرئيسي', 'https://eng-amer-karim.vercel.app', 'main'],
    ['مشروع الجبر', 'https://amer-karim-algebra-project.vercel.app', 'algebra'],
    ['مشروع التفاضل', 'https://amer-karim-calculus-project.vercel.app', 'calculus'],
    ['مشروع الهندسة الفراغية', 'https://amer-karim-space-geometry-project.vercel.app', 'space']
  ];
  function links(cur) {
    const el = $('links'); if (!el) return;
    el.innerHTML = LINKS.map(l => '<a href="' + l[1] + '"' + (l[2] === cur ? ' class="on"' : '') + '>' + l[0] + '</a>').join('');
  }
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('akml-theme', t); } catch (e) { }
    document.querySelectorAll('.themes button').forEach(b => b.classList.toggle('on', b.dataset.set === t));
    Object.keys(redraws).forEach(k => redraws[k]());
  }
  function initThemes() {
    document.querySelectorAll('.themes button').forEach(b => b.onclick = () => setTheme(b.dataset.set));
    let t = 'notebook'; try { t = localStorage.getItem('akml-theme') || 'notebook'; } catch (e) { }
    setTheme(t);
  }
  // ---------- canvas helpers ----------
  function ctxOf(id) { const c = $(id); const x = c.getContext('2d'); x.direction = 'ltr'; x.textAlign = 'left'; x.clearRect(0, 0, c.width, c.height); x.fillStyle = css('--plot-bg'); x.fillRect(0, 0, c.width, c.height); return { c, x }; }
  function axes(x, W, H, X, Y, xmin, xmax, ymin, ymax) {
    x.strokeStyle = css('--grid'); x.lineWidth = 1; x.fillStyle = css('--muted'); x.font = '12px sans-serif';
    const sx = niceStep((xmax - xmin) / 10), sy = niceStep((ymax - ymin) / 6);
    for (let v = Math.ceil(xmin / sx) * sx; v <= xmax; v += sx) { x.beginPath(); x.moveTo(X(v), 0); x.lineTo(X(v), H); x.stroke(); x.fillText(f4(v), X(v) + 2, Math.min(H - 4, Math.max(12, Y(0) + 12))); }
    for (let v = Math.ceil(ymin / sy) * sy; v <= ymax; v += sy) { x.beginPath(); x.moveTo(0, Y(v)); x.lineTo(W, Y(v)); x.stroke(); x.fillText(f4(v), Math.max(2, Math.min(W - 40, X(0) + 3)), Y(v) - 2); }
    x.strokeStyle = css('--text'); x.lineWidth = 1.6;
    x.beginPath(); x.moveTo(0, Y(0)); x.lineTo(W, Y(0)); x.moveTo(X(0), 0); x.lineTo(X(0), H); x.stroke();
  }
  function niceStep(r) { const p = Math.pow(10, Math.floor(Math.log10(r))); const m = r / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
  function curve(x, f, X, Y, xmin, xmax, W, ymin, ymax, color, lw) {
    x.strokeStyle = color; x.lineWidth = lw || 3; x.beginPath(); let pen = false;
    for (let i = 0; i <= W; i++) {
      const xv = xmin + (xmax - xmin) * i / W; const yv = f(xv);
      if (!isFinite(yv) || Math.abs(yv) > 1e6 || yv < ymin - 50 * (ymax - ymin) || yv > ymax + 50 * (ymax - ymin)) { pen = false; continue; }
      if (!pen) { x.moveTo(i, Y(yv)); pen = true; } else x.lineTo(i, Y(yv));
    }
    x.stroke();
  }
  function dot(x, px, py, col, r) { x.fillStyle = col; x.beginPath(); x.arc(px, py, r || 6, 0, 7); x.fill(); }
  function text(x, s, px, py, col, size) { x.fillStyle = col || css('--text'); x.font = (size || 15) + 'px sans-serif'; x.fillText(s, px, py); }
  function autoRange(f, xmin, xmax) {
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i <= 400; i++) { const v = f(xmin + (xmax - xmin) * i / 400); if (isFinite(v) && Math.abs(v) < 1e4) { lo = Math.min(lo, v); hi = Math.max(hi, v); } }
    if (!isFinite(lo)) { lo = -5; hi = 5; } if (hi - lo < 1e-6) { lo -= 1; hi += 1; }
    const vals = []; for (let i = 0; i <= 400; i++) { const v = f(xmin + (xmax - xmin) * i / 400); if (isFinite(v) && Math.abs(v) < 1e4) vals.push(v); }
    vals.sort((a, b) => a - b); if (vals.length > 20) { const a = vals[Math.floor(vals.length * 0.04)], b = vals[Math.floor(vals.length * 0.96)]; if (b - a > 1e-6) { lo = a; hi = b; } }
    const pad = (hi - lo) * 0.15; return [lo - pad, hi + pad];
  }

  // card helper: question type with condition + method + live result
  function card(title, cond, method, body, checks) {
    const ck = (checks || []).map(c => '<li class="' + (c[1] ? 'ok' : 'no') + '">' + (c[1] ? '✔ ' : '✘ ') + esc(c[0]) + '</li>').join('');
    return '<article class="qcard"><h3>' + esc(title) + '</h3>' +
      '<p class="cond"><b>الشرط:</b> ' + esc(cond) + '</p>' +
      (ck ? '<ul class="checks">' + ck + '</ul>' : '') +
      '<p class="meth"><b>الطريقة:</b> ' + esc(method) + '</p>' +
      '<div class="res" dir="auto">' + body + '</div></article>';
  }
  window.AK = { $, css, f4, esc, redraws, links, initThemes, setTheme, card, ctxOf, axes, curve, dot, text, autoRange, niceStep };
})();
