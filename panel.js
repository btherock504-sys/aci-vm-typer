'use strict';
const $=id=>document.getElementById(id);
const isPopup=new URLSearchParams(location.search).has('popup');
if(isPopup)document.documentElement.classList.add('popup');
let preferredTarget='',initialized=false,opening=false,lastExpected=null;
let tabs=[],running=false,refreshing=false,polling=false,pending=false,stopRequested=false,reading=false,lines=[''],selected=0;
const resolvedMode=()=>resolveMode($('command').value,$('mode').value);
const docMode=()=>resolvedMode()==='document';
const chosenText=()=>docMode()?documentText($('command').value):(lines[selected]??'');
const locked=()=>running||pending||reading;
async function send(m){const r=await chrome.runtime.sendMessage(m);if(!r||r.error)throw Error(r?.error||'No extension response');return r.data;}
function note(text){$('notice').textContent=text;}
function rebuild(reset=false){lines=splitLines($('command').value);selected=reset?Math.max(0,lines.findIndex(validLine)):Math.min(selected,lines.length-1);$('line').replaceChildren(...lines.map((l,i)=>new Option(lineLabel(l,i),i)));$('line').value=String(selected);update();}
function update(){
 const t=tabs.find(t=>String(t.id)===$('target').value),text=chosenText(),valid=docMode()?validDocument(text):validLine(text),busy=locked();
 $('details').textContent=t?`${t.kind} · ${t.active?'Active tab':'Inactive tab'}`:'No ACI tab selected. Open the lab and refresh.'; $('details').title=t?.url||''; $('dot').classList.toggle('ready',!!t); $('linepanel').hidden=docMode()||lines.length===1; $('modepanel').hidden=lines.length===1&&$('mode').value==='auto'; $('docinfo').hidden=!docMode(); $('editorwarning').hidden=!docMode(); $('mode').disabled=busy;
 $('detected').textContent=!$('command').value?'Typing mode is detected automatically.':$('mode').value==='line'?'Mode: One line (manual override)':docMode()?'Detected: Continuous block':'Detected: Single line';
 $('count').textContent=`${$('command').value.length} characters · ${lines.length} line(s)`;
 $('linecount').textContent=`${selected+1} / ${lines.length}`;
 $('preview').textContent=text||'(empty)';
 const delay=Number($('delay').value),wait=Number($('countdown').value),speedValid=validDelay(delay);
 const effective=effectiveDelay(delay);
 $('estimate').textContent=valid&&speedValid?`Minimum paced time: ${(pacedTime(text,delay,docMode(),wait)/1000).toFixed(1)} s (plus browser overhead)` : !text.trim()?'Paste or type a command to get started.':!speedValid?'Enter a whole-number delay from 10 to 300 ms.':'Use printable ASCII (4,000 per command or 40,000 per document).';
 $('effective').textContent=docMode()?`Document base delay: ${effective} ms after key release; extra spacing for repeats, spaces and line breaks.`:'Command base delay: '+effective+' ms after key release. Key holds and Shift settling are additional.';
 $('compare').disabled=busy; $('actual').disabled=busy; $('compareclear').disabled=busy;

 $('start').disabled=busy||!t||!valid||!speedValid; $('stop').disabled=!running&&!pending;
 for(const id of ['target','command','clear','paste','refresh','delay','countdown','line'])$(id).disabled=busy||(id==='target'&&!tabs.length);
 $('prev').disabled=busy||selected<=0;$('next').disabled=busy||selected>=lines.length-1;
 document.querySelectorAll('[data-speed]').forEach(b=>b.disabled=busy);
 $('startlabel').textContent=running?'Typing…':docMode()?'Type block in editor':lines.length>1?`Type line ${selected+1}`:'Type text'; $('summaryinfo').textContent=`${effective} ms${effective!==delay?' effective':''} · ${wait}s`; $('popout').disabled=busy||opening||!initialized; document.querySelectorAll('[data-speed]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.speed)===delay))); 
}
async function refresh(){if(refreshing||locked())return;refreshing=true;try{const old=$('target').value||preferredTarget;const found=await send({type:'list'});if(locked())return;tabs=found;$('target').replaceChildren(...tabs.map(t=>new Option(`${t.kind} — ${t.title}`,t.id)));if(tabs.some(t=>String(t.id)===old))$('target').value=old;else if(tabs.length>1){$('target').prepend(new Option('Choose target VM…',''));$('target').value='';}if(!tabs.length)$('target').append(new Option('No ACI tab found',''));update();}catch(e){note(e.message);}finally{refreshing=false;}}
async function poll(){if(polling)return;polling=true;try{const s=await send({type:'status'});running=s.running;$('status').textContent=s.message+(s.total?`\n${s.done}/${s.total} keyboard sequences sent`:'');$('progress').max=s.total||1;$('progress').value=s.done||0;update();}catch(e){$('status').textContent=e.message;}finally{polling=false;}}
$('refresh').onclick=refresh;$('target').onchange=()=>{preferredTarget=$('target').value;update();};$('command').oninput=()=>{note('');$('comparison').textContent='';rebuild(true);};$('clear').onclick=()=>{$('command').value='';note('');rebuild(true);};
function choose(i){selected=i;$('line').value=String(i);update();}
$('line').onchange=()=>choose(Number($('line').value));$('prev').onclick=()=>choose(selected-1);$('next').onclick=()=>choose(selected+1);
$('mode').onchange=update;
$('delay').oninput=update;$('delay').onchange=saveSettings;$('countdown').onchange=()=>{update();saveSettings();};
document.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>{$('delay').value=b.dataset.speed;update();saveSettings();});
$('paste').onclick=async()=>{if(locked())return;reading=true;update();try{const ok=await chrome.permissions.request({permissions:['clipboardRead']});if(!ok)throw Error('Clipboard permission declined. Click the box and press Ctrl+V instead.');const text=await navigator.clipboard.readText();if(!text)throw Error('Clipboard contains no text.');if(text.length>40000)throw Error('Clipboard exceeds 40,000 characters. Paste a smaller block.');$('command').value=text;note('Clipboard loaded. Review the typing mode before starting.');rebuild(true);}catch(e){note(`${e.message} You can always paste with Ctrl+V.`);}finally{reading=false;update();}};
$('start').onclick=async()=>{if(locked())return;const expected=chosenText(),mode=resolvedMode();pending=true;stopRequested=false;update();try{
 // The explicit, editor-specific start button is the document-mode acknowledgement.
 // It does not verify the guest application. No typing is triggered by detection alone.
 const s=await send({type:'start',id:Number($('target').value),text:expected,mode,confirmed:mode==='document',delay:Number($('delay').value),countdown:Number($('countdown').value)});running=s.running;lastExpected=expected;$('comparison').textContent='';if(stopRequested){await send({type:'stop'});note('Stop requested.');}else note('Click inside the guest input now.');}catch(e){note(e.message);}finally{pending=false;update();void poll();}};
$('stop').onclick=async()=>{if(pending)stopRequested=true;try{await send({type:'stop'});await poll();}catch(e){note(e.message);}};
$('compare').onclick=()=>{const expected=lastExpected??chosenText();const r=compareText(expected,$('actual').value);const basis=lastExpected!==null?'Last submitted text':'Current selected source';$('comparison').textContent=r.match?`${basis}: exact match (${r.length} characters; newline encoding normalized).`:`${basis}: first difference at line ${r.line}, column ${r.column}.\nExpected: ${visibleText(r.expected)} | Received: ${visibleText(r.actual)}\nLengths: ${r.expectedLength} expected / ${r.actualLength} received\nExpected context: ${visibleText(r.expectedContext)}\nReceived context: ${visibleText(r.actualContext)}\n· = space; ↵ = line break; ⇥ = tab.`;};
$('compareclear').onclick=()=>{$('actual').value='';$('comparison').textContent='';};
$('actual').oninput=()=>{$('comparison').textContent='';};
function applyTheme(){const theme=$('theme').value;document.documentElement.dataset.theme=theme;}
async function saveSettings(){try{await chrome.storage.local.set({settings:{version:7,delay:Number($('delay').value),countdown:Number($('countdown').value),theme:$('theme').value}});}catch(e){note('Could not save settings: '+e.message);}}
$('theme').onchange=()=>{applyTheme();saveSettings();};
$('popout').onclick=async()=>{if(locked()||opening)return;opening=true;update();try{const draft={text:$('command').value,selected,target:$('target').value,mode:$('mode').value};await send({type:'popout',draft});note('Separate window opened. Use one workspace at a time.');}catch(e){note(e.message);}finally{opening=false;update();}};
async function init(){$('delay').value=String(VM_TIMING.defaultDelay);if(isPopup)$('popout').hidden=true;try{const {settings}=await chrome.storage.local.get('settings');if(settings){if(settings.version===7&&validDelay(settings.delay))$('delay').value=settings.delay;if([6,7].includes(settings.version)&&[2,3,5,8].includes(settings.countdown))$('countdown').value=settings.countdown;if(['system','light','dark'].includes(settings.theme))$('theme').value=settings.theme;if(settings.version!==7)await saveSettings();}if(isPopup){const {draft}=await chrome.storage.session.get('draft');await chrome.storage.session.remove('draft');if(draft&&typeof draft.text==='string'){$('command').value=draft.text.slice(0,40000);preferredTarget=String(draft.target||'');$('mode').value=draft.mode==='line'?'line':'auto';lines=splitLines($('command').value);selected=Math.max(0,Math.min(Number(draft.selected)||0,lines.length-1));}}}catch(e){note(e.message);}applyTheme();initialized=true;rebuild(false);await refresh();void poll();setInterval(poll,400);setInterval(refresh,2000);}
init();
