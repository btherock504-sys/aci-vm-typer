const assert=require('node:assert/strict');const {splitLines,validLine,lineLabel}=require('../lines.js');
assert.deepEqual(splitLines('first\r\n  second\n\nthird\r'),['first','  second','','third','']);
assert.deepEqual(splitLines('$inv = $ad | Select-Object\n@{n=\'Hostname\';e={$_.Name}},'),['$inv = $ad | Select-Object',"@{n='Hostname';e={$_.Name}},"]);
for(const s of ['Hello','  text  ','$ @ | { } \\','a'.repeat(4000)])assert.ok(validLine(s));
for(const s of ['',' ','\n','a\nb','\t','é','a'.repeat(4001)])assert.ok(!validLine(s));
assert.equal(lineLabel('',2),'3. (blank line)');console.log('PASS: line splitting, preservation, labels and validation.');

const {documentText,validDocument}=require('../lines.js');assert.equal(documentText("a\r\n\r\nb\r"),"a\n\nb\n");assert.ok(validDocument("a\n\nb\n"));assert.ok(!validDocument("a\t b"));console.log("PASS: document normalization and validation");
const {compareText,visibleText}=require('../lines.js');
assert.deepEqual(compareText('a  b\r\n\r\n','a  b\n\n'),{match:true,length:6});
let d=compareText('a\n  b','a\n b');assert.equal(d.line,2);assert.equal(d.column,2);assert.equal(d.expected,' ');assert.equal(d.actual,'b');assert.equal(compareText('a\n','a').actual,undefined);assert.equal(visibleText(' \n\t'),'·↵⇥');
console.log('PASS: exact text comparison, missing spaces, trailing newline, visible whitespace.');

const {detectMode,resolveMode}=require('../lines.js');
for(const text of ['', 'one line', '  command  ', 'a'.repeat(4000)])assert.equal(detectMode(text),'line');
for(const text of ['one\ntwo','one\r\ntwo','one\rtwo','one\n','\none','one\n\n  two\n']){
  assert.equal(detectMode(text),'document');
  assert.equal(resolveMode(text),'document');
  assert.equal(resolveMode(text,'line'),'line');
}
assert.equal(resolveMode('one','auto'),'line');
console.log('PASS: automatic line/continuous detection, CRLF, CR, blank and trailing line breaks, manual one-line override.');
