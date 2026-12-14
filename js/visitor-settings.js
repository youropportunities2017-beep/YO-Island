(function(root){
'use strict';
const key='yo-visitor-settings-v1';
function normalize(v,fallback='hy'){return {language:['hy','en','ru'].includes(v?.language)?v.language:['hy','en','ru'].includes(fallback)?fallback:'hy',camera:['first','third','aerial'].includes(v?.camera)?v.camera:'first',volume:typeof v?.volume==='number'&&Number.isFinite(v.volume)?Math.max(0,Math.min(1,v.volume)):1,largeText:v?.largeText===true,contrast:v?.contrast===true}}
function read(storage,fallback){try{return normalize(JSON.parse(storage.getItem(key)||'{}'),fallback)}catch{return normalize(null,fallback)}}
function save(storage,v){const p=normalize(v);try{storage.setItem(key,JSON.stringify(p))}catch{}return p}
root.YOVisitorSettings=Object.freeze({key,normalize,read,save});
})(globalThis);
