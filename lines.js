'use strict';
function splitLines(text){return text.split(/\r\n|\r|\n/);}
function validLine(text){return typeof text==='string'&&text.length>0&&text.length<=4000&&/^[\x20-\x7e]+$/.test(text)&&text.trim().length>0;}
function lineLabel(text,i){return `${i+1}. ${text.trim()?text.slice(0,65):'(blank line)'}${text.length>65?'…':''}`;}
function documentText(text){return text.replace(/\r\n|\r/g,'\n');}
function validDocument(text){const t=documentText(text);return t.length>0&&t.length<=40000&&/^[\x20-\x7e\n]+$/.test(t)&&t.trim().length>0;}
if(typeof module!=='undefined')module.exports={splitLines,validLine,lineLabel,documentText,validDocument};
