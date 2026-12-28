'use strict';
// Mocked background-worker test: no browser window or real VM is opened.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
let handler, stored, created, failCreate = false;
const listener = {addListener() {}};
const chrome = {
  action: {onClicked: listener}, tabs: {onRemoved: listener}, debugger: {onDetach: listener},
  storage: {session: {
    set: async data => { stored = data; },
    remove: async key => { assert.equal(key, 'draft'); stored = undefined; }
  }},
  windows: {create: async options => {
    created = options;
    if (failCreate) throw Error('Window creation failed');
    return {id: 12};
  }},
  runtime: {id: 'test', getURL: file => `chrome-extension://test/${file}`,
    onMessage: {addListener: fn => { handler = fn; }}}
};
const context = vm.createContext({chrome, URL, console, importScripts() {}, setTimeout});
for (const file of ['timing.js', 'background.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context);
}
function message(request, url = 'chrome-extension://test/panel.html') {
  return new Promise(resolve => handler(request, {id:'test', url}, resolve));
}
(async () => {
  const draft = {text: 'first\n\n  last\n', selected: 2, target: '21', mode: 'line'};
  assert.equal((await message({type:'popout', draft})).data.id, 12);
  assert.deepEqual(JSON.parse(JSON.stringify(stored.draft)), draft);
  assert.deepEqual(JSON.parse(JSON.stringify(created)), {
    url: 'chrome-extension://test/panel.html?popup=1', type:'popup', width:360, height:340, focused:true
  });
  assert.match((await message({type:'popout', draft:{text:'a'.repeat(40001)}})).error, /Invalid draft/);
  assert.match((await message({type:'popout', draft}, 'https://example.org')).error, /Invalid sender/);
  vm.runInContext('job={id:1}', context);
  assert.match((await message({type:'popout', draft})).error, /Stop the current typing session/);
  vm.runInContext('job=null', context);
  failCreate = true;
  assert.match((await message({type:'popout', draft})).error, /Window creation failed/);
  assert.equal(stored, undefined);
  console.log('PASS: 360×340 pop-out request, exact draft transfer, invalid draft/sender rejection, active-job guard and failure cleanup.');
})().catch(error => { console.error(error); process.exitCode = 1; });
