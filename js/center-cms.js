/* Local CMS; content is plain text and HTTP(S) links, not executable HTML. */
(function(root){
 const KEY='yo-center-cms-v1',ids=Object.freeze(Array.from({length:50},(_,i)=>i).filter(i=>![7,16,25,34,43].includes(i)));
 const str=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
 function url(v){try{const u=new URL(str(v,2000));return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return ''}}
 function normalize(raw){const rooms={};if(raw?.version!==1||!raw.rooms||typeof raw.rooms!=='object'||Array.isArray(raw.rooms))return {version:1,rooms};for(const id of ids){const r=raw.rooms[id];if(!r||typeof r!=='object'||Array.isArray(r))continue;const cards=Array.isArray(r.cards)?r.cards.slice(0,20).map(c=>({title:str(c?.title,120),body:str(c?.body,2000),url:url(c?.url)})).filter(c=>c.title):[];const intro=str(r.intro,1500);if(intro||cards.length)rooms[id]={intro,cards}}return {version:1,rooms}}
 function read(){try{return normalize(JSON.parse(localStorage.getItem(KEY)||'null'))}catch{return normalize(null)}}
 function save(raw){const d=normalize(raw);localStorage.setItem(KEY,JSON.stringify(d));return d}
 function parse(text){if(typeof text!=='string'||text.length>500000)throw Error('Invalid file size');const d=JSON.parse(text);if(d?.version!==1||!d.rooms||typeof d.rooms!=='object'||Array.isArray(d.rooms))throw Error('Invalid CMS format');return normalize(d)}
 root.YOCMS=Object.freeze({KEY,ids,normalize,read,save,parse});
})(globalThis);
