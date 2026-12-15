import {LOCAL_KEY} from './cms-repository.mjs';
export const FORMAT='yo-cms-local-backup',MAX_BYTES=5*1024*1024;
const fail=()=>{throw new Error('Invalid or unsupported YO CMS backup')};
const obj=(v,keys)=>{if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).sort().join(',')!==keys.split(',').sort().join(','))fail()};
const arr=(v,max)=>{if(!Array.isArray(v)||v.length>max)fail()};
const text=(v,max,required=false)=>{if(typeof v!=='string'||v.length>max||(required&&!v.trim())||/[<>\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v))fail()};
const ident=v=>{if(typeof v!=='string'||!v||v.length>100||!/^[a-zA-Z0-9_-]+$/.test(v))fail()};
const version=v=>{if(!Number.isSafeInteger(v)||v<1)fail()};
const bool=v=>{if(typeof v!=='boolean')fail()};
const date=v=>{if(typeof v!=='string'||v.length>40||!Number.isFinite(Date.parse(v)))fail()};
const types=new Set(['opportunity','event','notice','partner','program','banner','staff','game','history']);
const refs=(v,max,map)=>{arr(v,max);if(new Set(v).size!==v.length)fail();for(const k of v){ident(k);if(map&&!map.has(k))fail()}};
const index=(items,max)=>{arr(items,max);const map=new Map();for(const v of items){if(!v||typeof v!=='object')fail();ident(v.id);if(map.has(v.id))fail();map.set(v.id,v)}return map};
export function readSandbox(storage){
 const raw=storage.getItem(LOCAL_KEY);
 const d=raw===null?{rows:[],revisions:[]}:JSON.parse(raw);
 if(!d||typeof d!=='object'||Array.isArray(d)||!Array.isArray(d.rows)||!Array.isArray(d.revisions))fail();
 // Normalize legacy fields without mutating browser storage.
 return {...d,rows:d.rows.map(r=>({...r,categoryId:r.categoryId??null,tagIds:r.tagIds??[]})),terms:d.terms??[],collections:d.collections??[],pages:d.pages??[],menu:d.menu??{version:1,groups:[]}};
}
function validateData(d){
 obj(d,'rows,revisions,terms,collections,pages,menu');
 const terms=index(d.terms,10000),rows=index(d.rows,10000),collections=index(d.collections,1000),pages=index(d.pages,1000);
 const tags=new Map(),cats=new Map();
 for(const t of terms.values()){obj(t,'id,kind,parentId,title,version');version(t.version);text(t.title,80,true);if(t.kind==='tag'){if(t.parentId!==null)fail();tags.set(t.id,t)}else if(t.kind==='category')cats.set(t.id,t);else fail()}
 for(const t of cats.values())if(t.parentId!==null){ident(t.parentId);if(!cats.has(t.parentId)||cats.get(t.parentId).parentId!==null)fail()}
 function row(r,historical=false){obj(r,'id,type,title,bodyText,locale,status,version,createdAt,updatedAt,publishedAt,categoryId,tagIds');ident(r.id);version(r.version);text(r.title,240,true);text(r.bodyText,8000);if(!types.has(r.type)||!['hy','en','ru'].includes(r.locale)||!['draft','published','archived'].includes(r.status))fail();date(r.createdAt);date(r.updatedAt);if(r.publishedAt!==null)date(r.publishedAt);if(r.status!=='draft'&&r.publishedAt===null)fail();if(r.categoryId!==null){ident(r.categoryId);if(!historical&&!cats.has(r.categoryId))fail()}refs(r.tagIds,24,historical?null:tags)}
 for(const r of rows.values())row(r);
 arr(d.revisions,50000);const seen=new Set();
 for(const r of d.revisions){obj(r,'contentId,version,action,snapshot,createdAt');ident(r.contentId);version(r.version);date(r.createdAt);if(!['create','edit','publish','archive'].includes(r.action)||!rows.has(r.contentId)||r.version>rows.get(r.contentId).version)fail();const key=r.contentId+':'+r.version;if(seen.has(key))fail();seen.add(key);const snapshot={...r.snapshot,categoryId:r.snapshot?.categoryId??null,tagIds:r.snapshot?.tagIds??[]};row(snapshot,true);if(snapshot.id!==r.contentId||snapshot.version!==r.version)fail()}
 for(const c of collections.values()){obj(c,'id,title,description,type,categoryId,query,match,enabled,tagIds,version');version(c.version);text(c.title,240,true);text(c.description,1000);text(c.query,240);bool(c.enabled);if(c.type!==''&&!types.has(c.type)||!['all','any'].includes(c.match))fail();if(c.categoryId!==null){ident(c.categoryId);if(!cats.has(c.categoryId))fail()}refs(c.tagIds,24,tags)}
 for(const p of pages.values()){obj(p,'id,title,intro,enabled,collectionIds,version');version(p.version);text(p.title,240,true);text(p.intro,8000);bool(p.enabled);refs(p.collectionIds,12,collections)}
 obj(d.menu,'version,groups');version(d.menu.version);arr(d.menu.groups,12);let count=0;
 for(const g of d.menu.groups){obj(g,'title,visible,items');text(g.title,240,true);bool(g.visible);arr(g.items,50);const used=new Set();for(const i of g.items){obj(i,'pageId,title,visible');ident(i.pageId);text(i.title,240);bool(i.visible);if(!pages.has(i.pageId)||used.has(i.pageId)||++count>50)fail();used.add(i.pageId)}}
 return d;
}
export function summary(d){return {records:d.rows.length,published:d.rows.filter(r=>r.status==='published').length,drafts:d.rows.filter(r=>r.status==='draft').length,archived:d.rows.filter(r=>r.status==='archived').length,revisions:d.revisions.length,terms:d.terms.length,collections:d.collections.length,pages:d.pages.length,groups:d.menu.groups.length}}
export function exportBackup(storage,now=new Date().toISOString()){
 const data=validateData(readSandbox(storage));const raw=JSON.stringify({format:FORMAT,schema:1,exportedAt:now,data},null,2);if(new TextEncoder().encode(raw).length>MAX_BYTES)fail();return raw;
}
export function inspectBackup(raw){
 if(typeof raw!=='string'||new TextEncoder().encode(raw).length>MAX_BYTES)fail();
 let b;try{b=JSON.parse(raw)}catch{fail()}
 obj(b,'format,schema,exportedAt,data');if(b.format!==FORMAT||b.schema!==1)fail();date(b.exportedAt);validateData(b.data);
 return {exportedAt:b.exportedAt,counts:summary(b.data),data:b.data};
}
export function restoreBackup(storage,raw,expectedRaw){
 const b=inspectBackup(raw);if(storage.getItem(LOCAL_KEY)!==expectedRaw)throw new Error('Sandbox changed; export a fresh backup and inspect again');
 // Only one sandbox key is replaced; a failed quota write does not clear existing storage.
 storage.setItem(LOCAL_KEY,JSON.stringify(b.data));return b.counts;
}
