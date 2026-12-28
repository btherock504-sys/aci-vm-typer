'use strict';
function splitLines(text){return text.split(/\r\n|\r|\n/);}
function validLine(text){return typeof text==='string'&&text.length>0&&text.length<=4000&&/^[\x20-\x7e]+$/.test(text)&&text.trim().length>0;}
function lineLabel(text,i){return `${i+1}. ${text.trim()?text.slice(0,65):'(blank line)'}${text.length>65?'…':''}`;}
function documentText(text){return text.replace(/\r\n|\r/g,'\n');}
// Detect the shape of the source, not the application inside the remote VM.
function detectMode(text){return /[\r\n]/.test(text)?'document':'line';}
function resolveMode(text,preference='auto'){return preference==='line'?'line':detectMode(text);}
function validDocument(text){const t=documentText(text);return t.length>0&&t.length<=40000&&/^[\x20-\x7e\n]+$/.test(t)&&t.trim().length>0;}
// Compare exact characters, ignoring only Windows/Unix newline encoding.
function compareText(expected,actual){expected=documentText(expected);actual=documentText(actual);let i=0;while(i<expected.length&&i<actual.length&&expected[i]===actual[i])i++;if(i===expected.length&&i===actual.length)return {match:true,length:i};const before=expected.slice(0,i);return {match:false,index:i,line:before.split('\n').length,column:i-before.lastIndexOf('\n'),expected:expected[i],actual:actual[i],expectedLength:expected.length,actualLength:actual.length,expectedContext:expected.slice(Math.max(0,i-15),i+16),actualContext:actual.slice(Math.max(0,i-15),i+16)};}
function visibleText(s){return s===undefined?'(end of text)':s.replace(/ /g,'·').replace(/\n/g,'↵').replace(/\t/g,'⇥');}
if(typeof module!=='undefined')module.exports={splitLines,validLine,lineLabel,documentText,detectMode,resolveMode,validDocument,compareText,visibleText};
