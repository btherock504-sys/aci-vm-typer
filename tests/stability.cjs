const assert=require('node:assert/strict');
const fs=require('node:fs');const vm=require('node:vm');const path=require('node:path');
const listener={addListener(){}};const tab={id:1,windowId:2,url:'https://labs.acilearning.com/lab/example',active:true};
let events=[],waits=[],focused=true,failDown=false,failUp=false,stopOnDown=false,activeJob=null,detachCount=0;
const chrome={action:{onClicked:listener},tabs:{get:async()=>tab,onRemoved:listener},windows:{get:async()=>({focused})},scripting:{executeScript:async()=>[{result:{focused,visible:true}}]},debugger:{onDetach:listener,attach:async()=>{},detach:async()=>{detachCount++},sendCommand:async(t,method,p)=>{events.push(p);if(failDown&&p.type==='keyDown')throw Error('Down failed');if(failUp&&p.type==='keyUp'&&p.key!=='Shift'){failUp=false;throw Error('Release failed once');}if(stopOnDown&&p.type==='keyDown')activeJob.cancel='Stopped by user';}},runtime:{onMessage:listener}};
const c=vm.createContext({chrome,URL,console,importScripts(){},setTimeout:(fn,ms)=>{waits.push(ms);queueMicrotask(fn)}});vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../timing.js'),'utf8'),c);vm.runInContext(fs.readFileSync(path.join(__dirname,'../background.js'),'utf8'),c);
const exec=expr=>vm.runInContext(expr,c);const run=exec('run');const status=exec('status');
const job=text=>({documentMode:text.includes('\n'),id:1,url:tab.url,cancel:null,done:0,total:text.length,message:'Starting',countdown:0});
async function test(text,delay=180,documentMode=text.includes('\n')){events=[];waits=[];activeJob=job(text);activeJob.documentMode=documentMode;await run(activeJob,text,delay);return status();}
(async()=>{
 let r=await test('A$z');assert.equal(r.done,3);assert.equal(events.map(e=>`${e.type}:${e.key}`).join(','),'rawKeyDown:Shift,keyDown:A,keyUp:A,keyUp:Shift,rawKeyDown:Shift,keyDown:$,keyUp:$,keyUp:Shift,keyDown:z,keyUp:z');assert.ok(waits.includes(40));assert.ok(waits.includes(30));assert.equal(waits.reduce((a,b)=>a+b,0),500+360+120+120);
 r=await test('a'.repeat(17));assert.equal(r.done,17);assert.equal(waits.reduce((a,b)=>a+b,0),500+16*180+17*40+300);
 failUp=true;r=await test('A');assert.equal(r.done,1);assert.equal(events.filter(e=>e.type==='keyUp'&&e.key==='A').length,2);
 failDown=true;r=await test('A');failDown=false;assert.equal(r.done,0);assert.match(r.message,/Down failed/);assert.equal(events.filter(e=>e.type==='keyDown').length,1);assert.equal(events.at(-1).key,'Shift');assert.equal(events.at(-1).type,'keyUp');
 stopOnDown=true;r=await test('AB');stopOnDown=false;assert.equal(r.done,0);assert.match(r.message,/Stopped by user/);assert.equal(events.filter(e=>e.type==='keyDown').length,1);assert.equal(events.at(-1).key,'Shift');
 r=await test('a\n\nb');assert.equal(r.done,4);assert.deepEqual(events.filter(e=>e.type==='keyDown').map(e=>e.key),['a','Enter','Enter','b']);assert.equal(events.filter(e=>e.key==='Enter'&&e.type==='keyDown').length,2);assert.equal(events.find(e=>e.key==='Enter').text,'\r');
 r=await test('A  a\n\nb',50,true);assert.equal(r.done,7);assert.equal(waits.reduce((a,b)=>a+b,0),exec('pacedTime("A  a\\n\\nb",50,true,0)'));assert.equal(events.filter(e=>e.type==='keyDown').map(e=>e.key).join('|'),'A| | |a|Enter|Enter|b');
 r=await test('ab',10);assert.equal(r.done,2);assert.ok(waits.includes(10));assert.equal(waits.reduce((a,b)=>a+b,0),590);
 r=await test('abc\n\ndef\n',10,true);assert.equal(r.done,9);assert.ok(waits.includes(10));assert.equal(waits.reduce((a,b)=>a+b,0),exec('pacedTime("abc\\n\\ndef\\n",10,true,0)'));assert.equal(events.filter(e=>e.type==='keyDown').map(e=>e.key).join('|'),'a|b|c|Enter|Enter|d|e|f|Enter');
 r=await test('ab',3);assert.equal(r.done,2);assert.ok(waits.includes(3));assert.equal(waits.reduce((a,b)=>a+b,0),583);
 focused=false;r=await test('a');assert.equal(events.length,0);assert.match(r.message,/not focused/);assert.equal(detachCount,10);
 console.log('PASS: keyboard event order, timed holds, modifier settling, burst pause, key-up retry, failed key-down cleanup, cancellation cleanup, focus guard, debugger detach.');
})().catch(e=>{console.error(e);process.exitCode=1});
