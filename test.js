const M=require('./mathcore.js');const assert=require('assert');
assert.equal(M.termWithExponent(2,1,-1,-2,9,0).coef,-5376n);
assert.equal(M.binomial(1,1,1,-1,8,0).middle.length,1);
console.log('ALGEBRA OK');
