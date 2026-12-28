'use strict';
// One timing policy for the panel estimate and the background dispatcher.
const VM_TIMING = Object.freeze({hold:40,shift:30,attach:500,burstSize:12,burstPause:300,minDelay:10,maxDelay:300,defaultDelay:10,stableDelay:180,newline:550,space:220,repeatExtra:100});
function validDelay(n){return Number.isInteger(n)&&n>=VM_TIMING.minDelay&&n<=VM_TIMING.maxDelay;}
function effectiveDelay(value){const n=Number(value);return Math.max(VM_TIMING.minDelay,Math.min(VM_TIMING.maxDelay,Number.isFinite(n)?Math.round(n):VM_TIMING.stableDelay));}
function usesShift(c){return /[A-Z~!@#$%^&*()_+{}|:"<>?]/.test(c);}
function samePhysicalKey(a,b){if(!a||!b)return false;const shifted='~!@#$%^&*()_+{}|:"<>?',base='`1234567890-=[]\\;\',./';const physical=c=>{const i=shifted.indexOf(c);return i<0?c.toLowerCase():base[i];};return physical(a)===physical(b);}
function interKeyDelay(c,next,delay,documentMode){let ms=delay;if(documentMode){if(c==='\n')ms=Math.max(ms,VM_TIMING.newline);else if(c===' '||next===' ')ms=Math.max(ms,VM_TIMING.space);if(samePhysicalKey(c,next))ms+=VM_TIMING.repeatExtra;}return ms;}
function pacedTime(text,delay,documentMode,countdown){const t=VM_TIMING;delay=effectiveDelay(delay);let ms=countdown*1000+t.attach;for(let i=0;i<text.length;i++){ms+=t.hold+(usesShift(text[i])?2*t.shift:0);if(i+1<text.length){ms+=interKeyDelay(text[i],text[i+1],delay,documentMode);if((i+1)%t.burstSize===0)ms+=t.burstPause;}}return ms;}
if(typeof module!=='undefined')module.exports={VM_TIMING,validDelay,effectiveDelay,usesShift,samePhysicalKey,interKeyDelay,pacedTime};
