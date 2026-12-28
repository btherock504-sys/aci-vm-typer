importScripts('timing.js');
const ORIGIN = 'https://labs.acilearning.com';
function kind(url) {
  try {
    const u = new URL(url);
    if (u.origin !== ORIGIN) return null;
    if (/^\/console(?:\/|$)/.test(u.pathname)) return 'Pop-out VM';
    if (/^\/lab(?:\/|$)/.test(u.pathname)) return 'Embedded lab';
  } catch {}
  return null;
}
async function list() {
  const tabs = await chrome.tabs.query({url: `${ORIGIN}/*`});
  return tabs.filter(t => kind(t.url)).map(t => ({id:t.id, windowId:t.windowId, title:t.title || 'ACI Learning', url:t.url, kind:kind(t.url), active:t.active}));
}
chrome.action.onClicked.addListener(tab => chrome.sidePanel.open({windowId:tab.windowId}).catch(console.error));
let job = null, last = {message:'Ready', done:0, total:0};
const sleep = ms => new Promise(r => setTimeout(r,ms));
const status = () => job ? {running:true,message:job.message,done:job.done,total:job.total} : {running:false,...last};
function ensure(j) { if (j.cancel) throw Error(j.cancel); }
async function check(j) {
  ensure(j);
  const t = await chrome.tabs.get(j.id);
  if (!kind(t.url) || t.url !== j.url || !t.active) throw Error('Target tab changed or is not active');
  const w = await chrome.windows.get(t.windowId);
  if (!w.focused) throw Error('Target window is not focused');
  const [probe] = await chrome.scripting.executeScript({target:{tabId:j.id},func:() => ({focused:document.hasFocus(),visible:document.visibilityState === 'visible'})});
  if (!probe?.result?.focused || !probe.result.visible) throw Error('Click inside the VM display, not the side panel or browser toolbar');
  ensure(j);
}
const shifted='~!@#$%^&*()_+{}|:"<>?';
const base='`1234567890-=[]\\;\',./';
const codes=['Backquote','Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0','Minus','Equal','BracketLeft','BracketRight','Backslash','Semicolon','Quote','Comma','Period','Slash'];
const virtual=[192,49,50,51,52,53,54,55,56,57,48,189,187,219,221,220,186,222,188,190,191];
function mapping(c) {
  if(c==='\n') return {key:'Enter',code:'Enter',windowsVirtualKeyCode:13,modifiers:0,unmodifiedText:'\r'};
  let i=shifted.indexOf(c), shift=i>=0;
  if (!shift) i=base.indexOf(c);
  const unmodifiedText=i>=0?base[i]:c.toLowerCase();
  const code=i>=0?codes[i]:c===' '?'Space':'Key'+c.toUpperCase();
  const vk=i>=0?virtual[i]:c===' '?32:c.toUpperCase().charCodeAt(0);
  return {key:c,code,windowsVirtualKeyCode:vk,modifiers:shift||/[A-Z]/.test(c)?8:0,unmodifiedText};
}
// Conservative timings: key holds and modifier settling are separate from the user delay.
const {hold:KEY_HOLD,shift:SHIFT_SETTLE,attach:ATTACH_SETTLE,burstSize:BURST_SIZE,burstPause:BURST_PAUSE}=VM_TIMING;
async function pause(j,ms) {
  for(let left=ms;left>0;left-=Math.min(left,50)){ensure(j);await sleep(Math.min(left,50));}
  ensure(j);
}
async function sendCharacter(j,c,dispatch) {
  const {unmodifiedText,...k}=mapping(c);
  const shift={key:'Shift',code:'ShiftLeft',windowsVirtualKeyCode:16,location:1};
  let shiftAttempted=false,keyAttempted=false, failure=null;
  // Mark attempts before dispatch: a rejected response does not establish that a key was never delivered.
  // Never retry key-down, which could duplicate input. Release attempted keys in reverse order.
  async function release(params) {
    try {await dispatch({...params,type:'keyUp'});}
    catch(first) {try {await dispatch({...params,type:'keyUp'});}catch(second){throw Error('Key release could not be confirmed: '+second.message);}}
  }
  try {
    if(k.modifiers){shiftAttempted=true;await dispatch({...shift,type:'rawKeyDown',modifiers:8});await pause(j,SHIFT_SETTLE);}
    ensure(j);
    keyAttempted=true;
    await dispatch({...k,type:'keyDown',text:c==='\n'?'\r':c,unmodifiedText});
    await pause(j,KEY_HOLD);
  } catch(e){failure=e;}
  finally {
    try {if(keyAttempted)await release(k);}catch(e){failure=e;}
    try {if(shiftAttempted){await sleep(SHIFT_SETTLE);await release({...shift,modifiers:0});}}catch(e){failure=e;}
  }
  if(failure)throw failure;
}
async function run(j,text,delay) {
  delay=effectiveDelay(delay);
  const target={tabId:j.id}; let attached=false;
  const dispatch = params => chrome.debugger.sendCommand(target,'Input.dispatchKeyEvent',params);
  try {
    for(let n=j.countdown;n>0;n--){ensure(j);j.message=`Click inside VM Notepad — ${n}s`;await pause(j,1000);}
    await check(j); j.message='Connecting debugger…';
    await chrome.debugger.attach(target,'1.3'); attached=true;
    j.message='Connection settling…';await pause(j,ATTACH_SETTLE);await check(j);
    for(let i=0;i<text.length;i++) {
      const c=text[i];
      await check(j); j.message='Sending keyboard events…';
      await sendCharacter(j,c,dispatch);
      j.done++;
      if(j.done<j.total){await pause(j,interKeyDelay(c,text[i+1],delay,!!j.documentMode));if(j.done%BURST_SIZE===0){j.message='Brief typing pause…';await pause(j,BURST_PAUSE);}}
    }
    last={message:`Sent ${j.done} keyboard sequences. Guest receipt unverified; compare VM text.`,done:j.done,total:j.total};
  } catch(e) {last={message:`Stopped: ${e.message}. Check VM text before retrying; an interrupted character may have been sent.`,done:j.done,total:j.total};}
  finally {
    if(attached){j.message='Disconnecting debugger…';try{await chrome.debugger.detach(target);}catch(e){if(!j.cancel?.startsWith('Debugger detached:'))last.message+=' Debugger detach was not confirmed: '+e.message;}}
    job=null;
  }
}
chrome.debugger.onDetach.addListener((source,reason)=>{if(job?.id===source.tabId) job.cancel=`Debugger detached: ${reason}`;});
chrome.tabs.onRemoved.addListener(id=>{if(job?.id===id)job.cancel='Target closed';});
chrome.runtime.onMessage.addListener((m,s,reply)=>{
  (async()=>{
    if(s.id!==chrome.runtime.id || ![chrome.runtime.getURL('panel.html'),chrome.runtime.getURL('panel.html')+'?popup=1'].includes(s.url))throw Error('Invalid sender');
    if(m.type==='list')return list();
    if(m.type==='popout'){
      if(job)throw Error('Stop the current typing session first');
      const draft=m.draft||{};
      if(typeof draft.text!=='string'||draft.text.length>40000)throw Error('Invalid draft');
      await chrome.storage.session.set({draft:{text:draft.text,selected:Number(draft.selected)||0,target:String(draft.target||''),mode:draft.mode==='line'?'line':'auto'}});
      try {const w=await chrome.windows.create({url:chrome.runtime.getURL('panel.html')+'?popup=1',type:'popup',width:360,height:340,focused:true});return {id:w.id};}
      catch(e){await chrome.storage.session.remove('draft');throw e;}
    }
    if(m.type==='status')return status();
    if(m.type==='stop'){if(job)job.cancel='Stopped by user';return status();}
    if(m.type==='start'){
      if(job)throw Error('Already running');
      const block=m.mode==='document'&&m.confirmed===true;
      if(typeof m.text!=='string'||!m.text.length||m.text.length>(block?40000:4000)||(block?/[^\x20-\x7e\n]/.test(m.text):/[^\x20-\x7e]/.test(m.text)))throw Error('Use printable ASCII; line breaks require confirmed document mode.');
      if(!Number.isInteger(m.id))throw Error('Select an ACI tab');
      const t=await chrome.tabs.get(m.id);if(!kind(t.url))throw Error('Select an ACI lab or console tab');
      if(job)throw Error('Already running');
      job={id:t.id,url:t.url,cancel:null,done:0,total:m.text.length,documentMode:block,message:'Starting',countdown:[2,3,5,8].includes(m.countdown)?m.countdown:5};
      void run(job,m.text,effectiveDelay(m.delay));return status();
    }
    throw Error('Unknown request');
  })().then(data=>reply({data}),e=>reply({error:e.message}));return true;
});
