const assert=require('node:assert/strict');
const {VM_TIMING,validDelay,effectiveDelay,samePhysicalKey,interKeyDelay,pacedTime}=require('../timing.js');
assert.equal(VM_TIMING.defaultDelay,10);
assert.equal(VM_TIMING.minDelay,3);
for(const n of [3,4,9,10,80,180,250,300]){assert.ok(validDelay(n));assert.equal(effectiveDelay(n),n);}
for(const n of [0,2,301,NaN,Infinity,10.5,'10'])assert.ok(!validDelay(n));
assert.equal(effectiveDelay(1),3);assert.equal(effectiveDelay(400),300);assert.equal(effectiveDelay(NaN),180);
assert.ok(samePhysicalKey('a','A'));assert.ok(samePhysicalKey('1','!'));assert.ok(samePhysicalKey(' ',' '));assert.ok(!samePhysicalKey('a','b'));
assert.equal(interKeyDelay('a','b',10,true),10);assert.equal(interKeyDelay('a','b',10,false),10);
assert.equal(interKeyDelay(' ',' ',10,true),320);assert.equal(interKeyDelay('\n','\n',10,true),650);assert.equal(interKeyDelay('a','a',10,true),110);
assert.equal(interKeyDelay('a','a',180,true),280);assert.equal(interKeyDelay('a','b',180,true),180);
assert.equal(pacedTime('A',10,true,2),2600);
assert.equal(pacedTime('ab',10,false,0),590);
assert.equal(pacedTime('ab',10,true,0),590);
assert.ok(pacedTime('abc\ndef',10,true,0)<pacedTime('abc\ndef',180,true,0));
assert.equal(pacedTime('ab',3,false,0),583);
assert.equal(interKeyDelay(' ',' ',3,true),320);
console.log('PASS: 3–300 ms base delay, validation and clamping, retained document safeguards, duration calculation.');
