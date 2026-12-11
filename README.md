# Amer Karim — Algebra Project: the binomial theorem / مشروع الجبر: ذات الحدين

One page for the binomial theorem as the Thanawiya algebra sheet treats it:
expand (axᵖ + bx^q)ⁿ, read off a single coefficient, and see the expansion used
on a compound-interest question. The page is in Arabic, like the book.

Live page: <https://amerkarim114-hab.github.io/Amer-Karim-Algebra-Project/>

## What it does

- **Expansion** — type a, p, b, q and n, and the page expands the binomial with
  exact whole-number coefficients (no floating point anywhere in the
  coefficients, they are BigInt).
- **One coefficient** — ask for the coefficient of a particular power of x and
  the page shows which term r gives it, or says that no term does.
- **Middle term** — the middle term, or the two middle terms when n is odd.
- **Check** — the coefficients are added up and compared with (a + b)ⁿ, so a
  mistake in the expansion cannot pass unnoticed.
- **Compound interest** — the same expansion used as an approximation, with the
  exact answer beside it.

## Why the numbers can be trusted

`mathcore.js` holds the maths and is loaded by the page and by both test files.
`test.js` is the original smoke test and still runs unchanged.
`test/mathcore.test.mjs` adds 14 groups: exact binomial coefficients as BigInt
(30 choose 15 has no rounding), the coefficient sum, the middle term, the terms
that do not exist, the expression parser, the symbolic derivative checked
against a numerical one, turning points, related rates, vectors and planes,
surds, and the two optimisation answers.

Both suites run in CI on Node 18, 20 and 22.

## Run it

```sh
git clone https://github.com/amerkarim114-hab/Amer-Karim-Algebra-Project.git
cd Amer-Karim-Algebra-Project
node test.js       # the original smoke test
node --test        # 14 test groups
```

Open `index.html` in a browser. No build step, no dependencies, no network
calls.

## Files

- `mathcore.js` — the shared maths core (binomial theorem, parser, derivative,
  related rates, vectors, surds, optimisation).
- `common.js` — the shared page furniture: navigation, themes, canvas helpers.
- `app.js` — this page's logic.
- `index.html`, `style.css` — the page.
- `test.js` — the original smoke test, kept as it was.
- `test/mathcore.test.mjs` — the fuller suite.
- `.github/workflows/ci.yml` — runs both suites on Node 18, 20 and 22.

## Licence

MIT. See `LICENSE`.

Built by Amer Karim.
