(function () {
  'use strict';
  const { $, f4, esc, redraws, links, initThemes, card } = AK;
  links('algebra');
  const ids = ['a', 'p', 'b', 'q', 'n', 'rk', 'k', 'rate'];
  const num = id => +$(id).value;
  const C = (n, r) => MC.choose(n, r);
  function run() {
    const a = num('a'), p = num('p'), b = num('b'), q = num('q'), n = Math.round(num('n')), rk = Math.round(num('rk')), k = num('k'), i = num('rate') / 100;
    const el = $('cards');
    if (!(n >= 1 && n <= 40) || [a, p, b, q].some(v => !Number.isInteger(v)) || !a || !b) { el.innerHTML = '<p class="err">اكتب a وb أعداد صحيحة غير صفر، و n من 1 إلى 40.</p>'; return; }
    const R = MC.binomial(a, p, b, q, n); const r = rk - 1; const d = q - p;
    let h = '';
    // 1 term of rank
    const okRank = r >= 0 && r <= n;
    h += card('١) الحد رقم (r+1)', 'r عدد صحيح من 0 إلى n، يعني الرتبة من 1 إلى ' + (n + 1), 'اكتب الحد العام ثم عوّض r = رتبة − 1',
      okRank ? '<p dir="ltr">T' + rk + ' = <b>' + termS(R.terms[r].coef, R.terms[r].exp) + '</b></p>' : '<p>الرتبة خارج المفكوك.</p>', [['الرتبة بين 1 و ' + (n + 1), okRank]]);
    // 2 term with exponent k
    const t = MC.termWithExponent(a, p, b, q, n, k);
    const rr = d !== 0 ? (k - p * n) / d : NaN; const intR = Number.isInteger(rr), inR = intR && rr >= 0 && rr <= n;
    h += card('٢) الحد الذي يحتوي x^k / الحد الخالي من x', 'r لازم يطلع عدد صحيح وبين 0 و n', 'ساوي أس x في الحد العام بـ k، حل لـ r، وافحص الشرط',
      d === 0 ? '<p>الأسان متساويان: كل الحدود أسها ' + p * n + '.</p>' : (t ? '<p dir="ltr">r = ' + t.r + ' ⟹ T' + (t.r + 1) + ' = <b>' + t.coef + '·x^' + k + '</b></p>' : '<p>لا يوجد حد بهذا الأس.</p>'),
      d === 0 ? [] : [['r = ' + f4(rr) + ' عدد صحيح', intR], ['r داخل المدى 0..' + n, inR]]);
    // 3 middle
    h += card('٣) الحد الأوسط', 'n زوجي ⟹ حد واحد، n فردي ⟹ حدّان', 'حدد عدد الحدود n+1 ثم المنتصف',
      R.middle.map(m => '<p dir="ltr">T' + (m + 1) + ' = <b>' + termS(R.terms[m].coef, R.terms[m].exp) + '</b></p>').join(''), [['n ' + (n % 2 ? 'فردي: حدّان' : 'زوجي: حد واحد'), true]]);
    // 4 ratio of consecutive terms & equal coefficients
    const rr2 = Math.min(Math.max(r, 0), n - 1);
    h += card('٤) النسبة بين حدين متتاليين ومعاملات متساوية', 'T(r+2)/T(r+1) = [(n−r)/(r+1)]·(b·x^q)/(a·x^p)', 'اقسم الحد التالي على الحد الحالي وبسّط',
      '<p dir="ltr">T' + (rr2 + 2) + ' / T' + (rr2 + 1) + ' = (' + (n - rr2) + '/' + (rr2 + 1) + ')·(' + b + '/' + a + ')·x^' + d + ' = <b>' + f4((n - rr2) / (rr2 + 1) * b / a) + '·x^' + d + '</b></p>' + eqCoef(n),
      [['r داخل المدى 0..' + (n - 1), r >= 0 && r <= n - 1]]);
    // 5 sum of coefficients
    h += card('٥) مجموع المعاملات ومجموع المعاملات الزوجية والفردية', 'اجعل x = 1 للمجموع، و x = −1 للتبديل (لو المعاملات بدون x سالب في الأس)', 'عوّض بقيم x بدل الاشتقاق من الأول',
      '<p dir="ltr">(' + a + '+' + b + ')^' + n + ' = <b>' + R.sumCoef + '</b></p>', []);
    // 6 approximation
    const tms = Math.min(3, n + 1); let s = 0; for (let j = 0; j < tms; j++) s += Number(C(n, j)) * Math.pow(i, j);
    h += card('٦) التقريب (1 + x)^n بأول حدود', 'x صغيرة جداً (كلما صغرت زادت الدقة)', 'خد أول ٣ حدود من المفكوك',
      '<p>مبلغ 1000 ج بنمو ' + f4(i * 100) + '٪ لمدة ' + n + ' سنة: تقريب = <b>' + f4(1000 * s) + '</b> | حقيقي = ' + f4(1000 * Math.pow(1 + i, n)) + '</p>', [['x = ' + f4(i) + ' صغيرة (أقل من 0.1)', Math.abs(i) < 0.1]]);
    el.innerHTML = h;
    $('presets').innerHTML = 'مسائل جاهزة: ' + [['(x+1/x)^8', '1,1,1,-1,8,5,0'], ['(2x−1/x²)^9', '2,1,-1,-2,9,4,0'], ['(x²+1/x)^6', '1,2,1,-1,6,4,3'], ['(1+x)^12', '1,1,1,0,12,3,2']].map(e => '<button data-v="' + e[1] + '">' + e[0] + '</button>').join(' ');
    document.querySelectorAll('#presets [data-v]').forEach(bt => bt.onclick = () => { bt.dataset.v.split(',').forEach((v, j) => $(ids[j]).value = v); run(); });
    $('link-note').innerHTML = '<b>الربط:</b> مجموع المعاملات (٥) هو نفسه قيمة المفكوك عند x = 1، والحد الأوسط (٣) هو أكبر معامل، والنسبة (٤) هي اللي بتفسر ليه المعاملات بتكبر ثم تصغر. كمل في <a href="https://amer-karim-calculus-project.vercel.app">مشروع التفاضل</a> ← <a href="https://amer-karim-space-geometry-project.vercel.app">مشروع الفراغية</a>.';
  }
  function termS(c, e) { return c + (e === 0 ? '' : '·x^' + e); }
  function eqCoef(n) { let best = []; for (let r = 0; r <= n; r++) { const r2 = n - r; if (r < r2) best.push(r + ',' + r2); } return '<p dir="ltr">معاملات متساوية في (1+x)^' + n + ': C(' + n + ',r) = C(' + n + ',' + n + '−r) ⟹ r + r′ = ' + n + '</p>'; }
  ids.forEach(id => $(id).oninput = run);
  redraws.alg = run; initThemes(); run();
})();
