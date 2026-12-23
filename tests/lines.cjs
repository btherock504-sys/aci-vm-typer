const assert=require('node:assert/strict');const {splitLines,validLine,lineLabel}=require('../lines.js');
assert.deepEqual(splitLines('first\r\n  second\n\nthird\r'),['first','  second','','third','']);
assert.deepEqual(splitLines('$inv = $ad | Select-Object\n@{n=\'Hostname\';e={$_.Name}},'),['$inv = $ad | Select-Object',"@{n='Hostname';e={$_.Name}},"]);
for(const s of ['Hello','  text  ','$ @ | { } \\','a'.repeat(4000)])assert.ok(validLine(s));
for(const s of ['',' ','\n','a\nb','\t','é','a'.repeat(4001)])assert.ok(!validLine(s));
assert.equal(lineLabel('',2),'3. (blank line)');console.log('PASS: line splitting, preservation, labels and validation.');

const {documentText,validDocument}=require('../lines.js');assert.equal(documentText("a\r\n\r\nb\r"),"a\n\nb\n");assert.ok(validDocument("a\n\nb\n"));assert.ok(!validDocument("a\t b"));console.log("PASS: document normalization and validation");
