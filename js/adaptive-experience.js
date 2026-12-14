(function(root){
'use strict';
const key='yo-visitor-graphics-v1',qualities=['auto','low','balanced','high'],modes=['3d','lite','map'];
function normalize(v){return {quality:qualities.includes(v?.quality)?v.quality:'auto',mode:modes.includes(v?.mode)?v.mode:'3d',fixed:qualities.slice(1).includes(v?.fixed)?v.fixed:'balanced'}}
function read(storage){try{return normalize(JSON.parse(storage.getItem(key)||'{}'))}catch{return normalize(null)}}
function save(storage,value){const p=normalize(value);try{storage.setItem(key,JSON.stringify(p))}catch{}return p}
function initial(storage,query=''){const p=read(storage),q=new URLSearchParams(query).get('quality');return normalize({...p,quality:qualities.includes(q)?q:p.quality})}
function toggle(p,enabled,current){p=normalize(p);return normalize({...p,quality:enabled?'auto':qualities.slice(1).includes(current)?current:p.fixed,fixed:qualities.slice(1).includes(current)?current:p.fixed})}
root.YOAdaptive=Object.freeze({key,normalize,read,save,initial,toggle});
})(globalThis);
