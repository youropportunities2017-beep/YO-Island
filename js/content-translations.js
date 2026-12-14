(function(root){
'use strict';
const storageKey='yo-city-content-translations-v1',maxBytes=1024*1024,limit=600;
const types=Object.freeze({interactiveObjects:'Ցուցանակներ և օբյեկտներ',buildings:'Շինություններ',partners:'Գործընկերներ',events:'Միջոցառումներ',opportunities:'Հնարավորություններ',notices:'Ծանուցումներ',programs:'YO ծրագրեր',banners:'Բաններներ',staff:'Աշխատակազմ',games:'Խաղեր',history:'Պատմություն'});
const allowed=Object.freeze({interactiveObjects:['title','description'],buildings:['label'],partners:['title','description','focus','region','resources'],events:['title','description'],opportunities:['title','description'],notices:['title','description'],programs:['title','description'],banners:['title','description'],staff:['title','description'],games:['title','description'],history:['title','description']});
const fieldLimit=(type,k)=>type==='interactiveObjects'?(k==='title'?80:500):k==='title'||k==='label'?120:4000;
function sourceKey(type,row){if(!Object.hasOwn(types,type)||!row||typeof row!=='object')return null;const identity=['id','district','url','date','endDate','deadline','booth','start','end','kind',...allowed[type]];return JSON.stringify([type,...identity.map(k=>row[k]??null)])}
function fields(type){return allowed[type]||[]}
function normalize(input){if(!Array.isArray(input)||input.length>limit)throw Error('Սխալ բովանդակության բառարան։');const seen=new Set();return input.map(r=>{if(!r||!Object.hasOwn(types,r.type)||typeof r.key!=='string'||r.key.length>24000||typeof r.lang!=='string'||! /^[a-z]{2,3}(?:-[A-Z]{2})?$/.test(r.lang)||r.lang==='hy'||!r.values||typeof r.values!=='object'||Array.isArray(r.values))throw Error('Սխալ թարգմանության գրառում։');let parts;try{parts=JSON.parse(r.key)}catch{}if(!Array.isArray(parts)||parts[0]!==r.type)throw Error('Սխալ աղբյուրի կապ։');const id=JSON.stringify([r.key,r.lang]);if(seen.has(id))throw Error('Կրկնվող գրառում։');seen.add(id);const values={};for(const [k,v] of Object.entries(r.values)){if(!fields(r.type).includes(k)||typeof v!=='string'||v.length>fieldLimit(r.type,k)||/[<>\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v))throw Error('Անվավեր թարգմանություն՝ '+k);if(v.trim())values[k]=v.trim()}return {type:r.type,key:r.key,lang:r.lang,values}}).filter(r=>Object.keys(r.values).length)}
let entries=[],index=new Map(),cache=new WeakMap();
function install(next){entries=next;index=new Map(entries.map(r=>[JSON.stringify([r.key,r.lang]),r.values]));cache=new WeakMap()}
function current(){return structuredClone(entries)}
function load(storage){try{install(normalize(JSON.parse(storage.getItem(storageKey)||'[]')))}catch{install([])}return current()}
function save(storage,input){const next=normalize(input),raw=JSON.stringify(next);if(new TextEncoder().encode(encode(next)).length>maxBytes)throw Error('Բառարանը գերազանցում է 1 ՄԲ սահմանը։');storage.setItem(storageKey,raw);install(next);return current()}
function values(type,row,lang){if(!lang||lang==='hy')return {};return {...(index.get(JSON.stringify([sourceKey(type,row),lang]))||{})}}
function set(input,type,row,lang,patch){const key=sourceKey(type,row),next=normalize(input).filter(r=>r.key!==key||r.lang!==lang);return normalize([...next,{type,key,lang,values:patch}])}
function project(type,row,lang){const patch=values(type,row,lang);return Object.keys(patch).length?{...row,...patch}:row}
function projectRows(type,rows,lang){if(!Array.isArray(rows))return [];if(lang==='hy'||!entries.length)return rows;let bucket=cache.get(rows);if(!bucket||bucket.length!==rows.length){bucket={length:rows.length,views:new Map()};cache.set(rows,bucket)}const key=type+':'+lang;if(!bucket.views.has(key))bucket.views.set(key,rows.map(r=>project(type,r,lang)));return bucket.views.get(key)}
function encode(input=entries){return JSON.stringify({format:'yo-content-translations',version:1,entries:normalize(input)})}
function decode(raw){if(typeof raw!=='string'||new TextEncoder().encode(raw).length>maxBytes)throw Error('Ֆայլը չափազանց մեծ է։');const p=JSON.parse(raw);if(p?.format!=='yo-content-translations'||p.version!==1)throw Error('Չաջակցվող ձևաչափ։');return normalize(p.entries)}
try{if(root.localStorage)load(root.localStorage)}catch{}
root.YOContentTranslations=Object.freeze({storageKey,maxBytes,limit,types,fields,fieldLimit,sourceKey,normalize,current,load,save,values,set,project,projectRows,encode,decode});
})(globalThis);
