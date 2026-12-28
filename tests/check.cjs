const assert=require('node:assert/strict');
const fs=require('node:fs');const vm=require('node:vm');
const listener={addListener(){}};
const fixtures=[{id:1,windowId:10,url:'https://labs.acilearning.com/lab/example',title:'Lab',active:true},{id:2,windowId:11,url:'https://labs.acilearning.com/console/123/456',title:'VM',active:true},{id:3,windowId:10,url:'https://labs.acilearning.com/help',title:'Help'},{id:4,windowId:12,url:'https://example.org/lab/foo',title:'Wrong'}];
let handler;
const chrome={action:{onClicked:listener},sidePanel:{},tabs:{query:async()=>fixtures,onRemoved:listener,get:async id=>fixtures.find(t=>t.id===id)},debugger:{onDetach:listener},runtime:{id:'test',getURL:p=>'chrome-extension://test/'+p,onMessage:{addListener:f=>handler=f}}};
const c=vm.createContext({chrome,URL,console,importScripts(){},setTimeout});vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../timing.js'),'utf8'),c);vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../background.js'),'utf8'),c);
const run=(expression)=>vm.runInContext(expression,c);
const message=m=>new Promise(resolve=>handler(m,{id:'test',url:'chrome-extension://test/panel.html'},resolve));
(async()=>{
assert.equal(run('kind("https://labs.acilearning.com/lab/example")'),'Embedded lab');
assert.equal(run('kind("https://labs.acilearning.com/console/1/2")'),'Pop-out VM');
for(const url of ['https://evil.test/lab/foo','https://labs.acilearning.com.evil.test/console/foo','https://labs.acilearning.com/laboratory','http://labs.acilearning.com/lab/foo','https://labs.acilearning.com/help']) assert.equal(run(`kind(${JSON.stringify(url)})`),null);
const r=await message({type:'list'});assert.deepEqual(Array.from(r.data,x=>x.id),[1,2]);
for(let n=32;n<=126;n++){const ch=String.fromCharCode(n);const k=run(`mapping(${JSON.stringify(ch)})`);assert.equal(k.key,ch);assert.ok(k.windowsVirtualKeyCode>0);assert.ok(/^(Key[A-Z]|Digit[0-9]|Space|Backquote|Minus|Equal|BracketLeft|BracketRight|Backslash|Semicolon|Quote|Comma|Period|Slash)$/.test(k.code),ch);}
assert.equal(run('mapping("$").code'),'Digit4');assert.equal(run('mapping("$").unmodifiedText'),'4');assert.equal(run('mapping("$").modifiers'),8);assert.equal(run('mapping("a").modifiers'),0);assert.equal(run('mapping("A").modifiers'),8);
for(const text of ['', 'abc\nabc','é','a'.repeat(4001)])assert.match((await message({type:'start',id:1,text})).error,/printable ASCII/);
assert.match((await message({type:'start',id:3,text:'abc'})).error,/Select an ACI/);
assert.match((await message({type:'start',id:1,text:'abc\ndef',mode:'document',confirmed:false,delay:10})).error,/confirmed document mode/);
assert.match((await message({type:'start',id:1,text:'abc\ndef',mode:'line',confirmed:true,delay:10})).error,/confirmed document mode/);
console.log('PASS: URL recognition and origin restriction, mocked target listing, all 95 printable ASCII key mappings, representative modifiers, invalid text and target rejection.');
})().catch(e=>{console.error(e);process.exitCode=1;});
