/* Local CMS; content is plain text and HTTP(S) links, not executable HTML. */
(function(root){
 const KEY='yo-center-cms-v1',ids=Object.freeze(Array.from({length:50},(_,i)=>i).filter(i=>![7,16,25,34,43].includes(i)));
 const str=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
 function url(v){try{const u=new URL(str(v,2000));return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return ''}}
 function normalize(raw){const rooms={};if(raw?.version!==1||!raw.rooms||typeof raw.rooms!=='object'||Array.isArray(raw.rooms))return {version:1,rooms};for(const id of ids){const r=raw.rooms[id];if(!r||typeof r!=='object'||Array.isArray(r))continue;const cards=Array.isArray(r.cards)?r.cards.slice(0,20).map(c=>({title:str(c?.title,120),body:str(c?.body,2000),url:url(c?.url)})).filter(c=>c.title):[];const intro=str(r.intro,1500);if(intro||cards.length)rooms[id]={intro,cards}}return {version:1,rooms}}
 function read(){try{return normalize(JSON.parse(localStorage.getItem(KEY)||'null'))}catch{return normalize(null)}}
 function save(raw){const d=normalize(raw);localStorage.setItem(KEY,JSON.stringify(d));return d}
 function parse(text){if(typeof text!=='string'||text.length>500000)throw Error('Invalid file size');const d=JSON.parse(text);if(d?.version!==1||!d.rooms||typeof d.rooms!=='object'||Array.isArray(d.rooms))throw Error('Invalid CMS format');return normalize(d)}
 let published=null;
 async function fetchPublished(){const r=await fetch('/api/center-cms',{cache:'no-store',signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error('CMS '+r.status);const v=await r.json();if(!Number.isSafeInteger(v.revision)||v.revision<0||v.data?.version!==1)throw Error('Invalid server response');return {revision:v.revision,data:normalize(v.data)}}
 async function refreshPublished(){try{published=(await fetchPublished()).data;return true}catch{return false}}
 function readPublic(){return published??read()}
 async function publish(revision,data,token){const r=await fetch('/api/center-cms',{method:'PUT',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({revision,data:normalize(data)}),signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error('CMS '+r.status);const v=await r.json();if(!Number.isSafeInteger(v.revision)||v.revision<0||v.data?.version!==1)throw Error('Invalid server response');return {revision:v.revision,data:normalize(v.data)}}
 root.YOCMS=Object.freeze({KEY,ids,normalize,read,save,parse,fetchPublished,refreshPublished,readPublic,publish});
})(globalThis);
