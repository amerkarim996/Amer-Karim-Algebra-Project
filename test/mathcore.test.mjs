import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const M = require("../mathcore.js");

const near = (got, want, tol, msg) => assert.ok(Math.abs(got - want) <= tol, `${msg || ""} got ${got}, wanted ${want} ± ${tol}`);
const ev = (src, x) => M.evalAst(M.parse(src), x);

test("binomial coefficients are exact whole numbers", () => {
  assert.equal(M.choose(8, 4), 70n);
  assert.equal(M.choose(9, 3), 84n);
  assert.equal(M.choose(0, 0), 1n);
  assert.equal(M.choose(30, 15), 155117520n, "no rounding at 30 choose 15");
  for (let k = 0; k <= 12; k += 1) assert.equal(M.choose(12, k), M.choose(12, 12 - k), "symmetry");
});

test("expanding a binomial and checking the coefficient sum", () => {
  const t = M.binomial(1, 1, 1, -1, 8);
  assert.equal(t.sumCoef, 256n, "(1 + 1)^8");
  assert.equal(t.merged.get(0), 70n, "the term independent of x");
  assert.equal(t.terms.length, 9);
  assert.deepEqual(t.middle, [4]);
  const odd = M.binomial(1, 1, 1, -1, 7);
  assert.deepEqual(odd.middle, [3, 4]);
});

test("the coefficient of a chosen power of x", () => {
  assert.equal(M.termWithExponent(1, 1, 1, -1, 8, 0).coef, 70n);
  const t = M.termWithExponent(2, 1, -1, -2, 9, 0);
  assert.equal(t.r, 3);
  assert.equal(t.coef, -5376n);
  assert.equal(M.termWithExponent(1, 1, 1, -1, 8, 3), null, "parity: no such term");
  assert.equal(M.termWithExponent(1, 2, 1, 2, 5, 10), null, "the same power twice has no single term");
  assert.equal(M.termWithExponent(1, 1, 1, -1, 4, 99), null, "outside the expansion");
});

test("printing a polynomial", () => {
  assert.equal(M.fmtPoly(1, 1, 1, 0, 3), "x^3 + 3x^2 + 3x + 1");
  assert.equal(M.fmtPoly(1, 1, -1, 0, 2), "x^2 - 2x + 1");
  assert.equal(M.fmtPoly(1, 1, -1, 0, 3), "x^3 - 3x^2 + 3x - 1");
  assert.equal(M.fmtPoly(1, 1, 2, 0, 1), "x + 2", "a coefficient of 1 prints as x");
});

test("reading an expression the way a student writes it", () => {
  assert.equal(ev("x^2+3x", 2), 10);
  assert.equal(ev("2x", 3), 6, "implicit multiplication");
  assert.equal(ev("3(x+1)", 4), 15);
  assert.ok(Math.abs(ev("sin(pi/2)", 0) - 1) < 1e-12);
  assert.ok(Math.abs(ev("ln(e)", 0) - 1) < 1e-12);
  assert.equal(ev("-x^2", 3), -9);
  assert.equal(ev("x^2^2", 3), 81, "powers group to the right");
});

test("expressions it cannot read are refused", () => {
  assert.throws(() => M.parse("y+1"), /x/);
  assert.throws(() => M.parse("(x+1"));
  assert.throws(() => M.parse("x+"));
  assert.throws(() => M.parse("2 @ 3"));
});

test("the derivative agrees with the numerical one", () => {
  const cases = ["x^3-3x+2", "sin(x)*x^2", "(x^2+1)/(x-3)", "sqrt(x)+ln(x)", "exp(2x)*cos(x)", "tan(x)"];
  for (const src of cases) {
    const f = M.parse(src), d = M.derive(f);
    for (const x of [1.7, 2.3, 4.1]) {
      const h = 1e-6;
      const num = (M.evalAst(f, x + h) - M.evalAst(f, x - h)) / (2 * h);
      near(M.evalAst(d, x), num, 1e-3 * Math.max(1, Math.abs(num)), `${src} at ${x}`);
    }
  }
  assert.equal(M.toStr(M.derive(M.parse("x^3-3x+2"))), "3·x^2 - 3");
});

test("turning points", () => {
  const cp = M.critical(M.parse("x^3-3x+2"), -3, 3);
  assert.equal(cp.length, 2);
  assert.equal(cp[0].kind, "max");
  near(cp[0].x, -1, 1e-6);
  near(cp[1].y, 0, 1e-6);
  assert.equal(M.critical(M.parse("x^2"), -1, 1).length, 1, "a minimum on the edge of the window");
});

test("related rates", () => {
  near(M.relatedRates("ladder", { L: 5, x: 3, dx: 0.5 }).value, -0.375, 1e-9, "the top slides down");
  near(M.relatedRates("circle", { r: 5, dr: 2 }).value, 2 * Math.PI * 5 * 2, 1e-3, "the library rounds its answers to four decimals");
  near(M.relatedRates("sphere", { r: 10, dr: 0.1 }).value, 4 * Math.PI * 100 * 0.1, 1e-3);
  near(M.relatedRates("cars", { x: 3, y: 4, dx: 60, dy: 80 }).value, 100, 1e-9, "a 3-4-5 triangle at 100 km/h");
});

test("vectors and the plane through three points", () => {
  assert.equal(M.dot([1, 2, 3], [4, 5, 6]), 32);
  assert.deepEqual(M.cross([1, 0, 0], [0, 1, 0]), [0, 0, 1]);
  near(M.norm([3, 4, 0]), 5, 1e-12);
  assert.deepEqual(M.sub([5, 5, 5], [1, 2, 3]), [4, 3, 2]);
  near(M.angleBetween([1, 0, 0], [0, 1, 0]), 90, 1e-9);
  const pl = M.plane3([0, 0, 0], [1, 0, 0], [0, 1, 0]);
  near(M.distPointPlane([2, 3, 5], pl), 5, 1e-9, "distance to the xy-plane");
  near(M.angleLinePlane([0, 0, 1], [0, 0, 1]), 90, 1e-9);
  near(M.angleLinePlane([1, 0, 1], [0, 0, 1]), 45, 1e-9);
});

test("surds in simplest form", () => {
  assert.equal(M.sqrtForm(50), "5√2");
  assert.equal(M.sqrtForm(16), "4");
  assert.equal(M.sqrtForm(12), "2√3");
  assert.equal(M.sqrtForm(7), "√7");
});

test("optimisation: the best box and the best can", () => {
  const box = M.bestBox(30);
  near(box.x, 5, 1e-9, "a 30 cm square makes a 5 cm square base");
  near(box.V, 2000, 1e-6);
  const can = M.bestCan(1000);
  near(can.r, 5.4193, 1e-3);
  for (const r of [4, 5, 6, 7]) assert.ok(M.canArea(1000, r) >= can.A - 1e-9, `r = ${r} should not beat the best can`);
});

test("the page loads the same library the tests run", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /mathcore\.js/);
  assert.match(html, /common\.js/);
  assert.match(html, /app\.js/);
  assert.match(html, /Amer Karim/);
});
