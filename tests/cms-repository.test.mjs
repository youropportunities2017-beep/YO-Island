import assert from 'node:assert/strict';
import {test} from 'node:test';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomBytes,randomUUID} from 'node:crypto';
import {localRepository,serverRepository,LOCAL_KEY} from '../js/cms-repository.mjs';
const sample={type:'opportunity',title:'Փորձնական կրթաթոշակ',bodyText:'Local test only',locale:'hy'};
const rejects=(promise,status)=>assert.rejects(promise,e=>e.status===status);
async function contract(repo){
 const before=await repo.publicList();assert.deepEqual(before.items,[]);
 const a=await repo.create(sample);assert.equal(a.status,'draft');assert.equal(a.version,1);assert.equal(a.bodyText,sample.bodyText);
 await rejects(repo.publicGet(a.id),404);assert.deepEqual((await repo.publicList()).items,[]);
 await rejects(repo.edit(a.id,sample,9),409);await rejects(repo.create({...sample,status:'published'}),422);
 const b=await repo.edit(a.id,{...sample,title:'Edited'},1);assert.equal(b.version,2);
 const c=await repo.publish(a.id,2);assert.equal(c.status,'published');assert.equal(c.version,3);
 const p=await repo.publicGet(a.id);assert.equal(p.title,'Edited');assert.equal(p.status,undefined);assert.equal(p.version,undefined);assert.equal(p.bodyText,sample.bodyText);
 assert.equal((await repo.publicList()).items.length,1);
 await rejects(repo.edit(a.id,sample,3),409);
 const d=await repo.archive(a.id,3);assert.equal(d.status,'archived');await rejects(repo.publicGet(a.id),404);
 assert.deepEqual((await repo.revisions(a.id)).map(r=>r.action),['archive','publish','edit','create']);
 assert.equal((await repo.revisions(a.id))[0].snapshot.status,'archived');
 assert.equal((await repo.list()).items.length,1);await rejects(repo.list({limit:101}),400);
 const draft=await repo.create({...sample,title:'Հայերեն ՈՐՈՆՈՒՄ',bodyText:'Unique body',type:'event'});const second=await repo.create({...sample,title:'Search test',locale:'en'});await repo.publish(second.id,1);
 const result=await repo.list({query:'որոնում',type:'event',status:'draft',locale:'hy',limit:1});assert.equal(result.total,1);assert.equal(result.items[0].id,draft.id);assert.deepEqual(result.counts,{draft:1,published:1,archived:1,total:3});assert.equal((await repo.list({query:'unique BODY'})).total,1);
 const page=await repo.list({limit:1});assert.ok(page.nextCursor);const next=await repo.list({limit:1,after:page.nextCursor});assert.notEqual(next.items[0].id,page.items[0].id);assert.equal(next.total,3);
 assert.equal((await repo.publicList({query:'Search'})).total,1);assert.equal((await repo.publicList({query:'որոնում'})).total,0);assert.equal((await repo.publicList()).counts,undefined);await rejects(repo.publicList({status:'draft'}),400);await rejects(repo.list({type:'invalid'}),400);
 const extra=await repo.create({...sample,title:'Batch second'});const items=[{id:draft.id,expectedVersion:1},{id:extra.id,expectedVersion:1}];
 const plan=await repo.batch('publish',items,true);assert.equal(plan.count,2);assert.equal(plan.preview,true);assert.equal((await repo.get(draft.id)).status,'draft');assert.equal((await repo.revisions(draft.id)).length,1);
 await rejects(repo.batch('publish',[items[0],{...items[1],expectedVersion:99}],false),409);assert.equal((await repo.get(draft.id)).version,1);assert.equal((await repo.revisions(draft.id)).length,1);
 await rejects(repo.batch('publish',[items[0],items[0]],false),422);
 const committed=await repo.batch('publish',items,false);assert.equal(committed.count,2);assert.equal((await repo.get(extra.id)).status,'published');assert.equal((await repo.revisions(draft.id))[0].action,'publish');
 await rejects(repo.batch('publish',items,false),409);
 await repo.batch('archive',items.map(i=>({...i,expectedVersion:2})),false);assert.equal((await repo.get(draft.id)).status,'archived');assert.equal((await repo.publicList()).total,1);

}
test('local sandbox follows repository contract and leaves existing city untouched',async()=>{
 const items=new Map([['yo-island-v1-preview','original city']]),storage={getItem:k=>items.get(k)??null,setItem:(k,v)=>items.set(k,v)};
 const repo=localRepository(storage,{id:randomUUID});await contract(repo);
 assert.equal(items.get('yo-island-v1-preview'),'original city');assert.ok(items.has(LOCAL_KEY));
 assert.equal((await localRepository(storage).list()).items.length,4);
});

async function taxonomyContract(repo){
 const root=await repo.createTerm({kind:'category',title:'Կրթություն',parentId:null});
 const sub=await repo.createTerm({kind:'category',title:'Կրթաթոշակ',parentId:root.id});
 const tag=await repo.createTerm({kind:'tag',title:'ուսանողական',parentId:null});
 await rejects(repo.createTerm({kind:'tag',title:'ՈՒՍԱՆՈՂԱԿԱՆ',parentId:null}),409);
 await rejects(repo.createTerm({kind:'category',title:'Third',parentId:sub.id}),422);
 const row=await repo.create(sample);
 await rejects(repo.assignTaxonomy(row.id,tag.id,[],1),422);
 const saved=await repo.assignTaxonomy(row.id,sub.id,[tag.id],1);
 assert.equal(saved.version,2);assert.equal(saved.categoryId,sub.id);assert.deepEqual(saved.tagIds,[tag.id]);
 await rejects(repo.assignTaxonomy(row.id,null,[],1),409);
 assert.equal((await repo.assignTaxonomy(row.id,sub.id,[tag.id],2)).version,2);
 await repo.renameTerm(tag.id,'երիտասարդական',1);await rejects(repo.renameTerm(tag.id,'old',1),409);
 assert.equal((await repo.terms()).find(t=>t.id===tag.id).title,'երիտասարդական');
 assert.deepEqual((await repo.revisions(row.id))[0].snapshot.tagIds,[tag.id]);
 await repo.publish(row.id,2);assert.equal((await repo.publicGet(row.id)).tagIds,undefined);
 await rejects(repo.assignTaxonomy(row.id,null,[],3),409);
 return row.id;
}
test('local taxonomy upgrades old sandbox without touching city data',async()=>{
 const data=new Map([['yo-island-v1-preview','original'],[LOCAL_KEY,JSON.stringify({rows:[],revisions:[]})]]);
 const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const repo=localRepository(storage,{id:randomUUID});const id=await taxonomyContract(repo);
 const reopened=localRepository(storage);assert.equal((await reopened.terms()).length,3);
 assert.equal((await reopened.get(id)).tagIds.length,1);assert.equal(data.get('yo-island-v1-preview'),'original');
});


async function labelContract(repo){
 const a=await repo.createTerm({kind:'tag',title:'Bulk source',parentId:null}),b=await repo.createTerm({kind:'tag',title:'Bulk target',parentId:null});
 const first=await repo.create(sample),second=await repo.create(sample);
 const select=async()=>Promise.all([first,second].map(async r=>({id:r.id,expectedVersion:(await repo.get(r.id)).version})));
 async function operation(action,sourceId,targetId,items){const input={action,sourceId,targetId,items,preview:true,fingerprint:''};const plan=await repo.labelBatch(input);assert.equal(plan.preview,true);await rejects(repo.labelBatch({...input,preview:false,fingerprint:'0'.repeat(64)}),409);return {input,plan,apply:()=>repo.labelBatch({...input,preview:false,fingerprint:plan.fingerprint})}}
 let op=await operation('add',null,a.id,await select());assert.equal(op.plan.count,2);assert.deepEqual((await repo.get(first.id)).tagIds,[]);await op.apply();await rejects(op.apply(),409);
 op=await operation('replace',a.id,b.id,await select());await op.apply();assert.deepEqual((await repo.get(first.id)).tagIds,[b.id]);
 op=await operation('remove',b.id,null,await select());await op.apply();assert.deepEqual((await repo.get(first.id)).tagIds,[]);
 op=await operation('add',null,a.id,await select());await op.apply();
 await repo.publish(second.id,(await repo.get(second.id)).version);
 op=await operation('merge',a.id,b.id,[]);assert.equal(op.plan.count,2);await op.apply();
 const counts=await repo.labels();assert.equal(counts.find(t=>t.id===a.id).total,0);const target=counts.find(t=>t.id===b.id);assert.deepEqual([target.total,target.draft,target.published],[2,1,1]);assert.equal((await repo.get(second.id)).status,'published');assert.equal((await repo.revisions(first.id))[0].snapshot.tagIds[0],b.id);
}
test('local bulk label operations preserve city storage and revisions',async()=>{
 const data=new Map([['yo-island-v1-preview','original']]);const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 await labelContract(localRepository(storage,{id:randomUUID}));assert.equal(data.get('yo-island-v1-preview'),'original');
});


async function collectionContract(repo){
 const root=await repo.createTerm({kind:'category',title:'Collection root',parentId:null});
 const a=await repo.createTerm({kind:'tag',title:'Collection A',parentId:null}),b=await repo.createTerm({kind:'tag',title:'Collection B',parentId:null});
 const first=await repo.create({...sample,title:'COLLECTION test first'}),second=await repo.create({...sample,title:'Collection test second'}),draft=await repo.create({...sample,title:'Collection test draft'});
 for(const [r,tags] of [[first,[a.id,b.id]],[second,[a.id]],[draft,[a.id,b.id]]])await repo.assignTaxonomy(r.id,root.id,tags,1);
 await repo.publish(first.id,2);await repo.publish(second.id,2);
 const data={title:'Collection parity',description:'Demo',type:'opportunity',categoryId:root.id,query:'collection test',match:'all',enabled:false,tagIds:[a.id,b.id]};
 await rejects(repo.saveCollection({...data,tagIds:[root.id]}),422);
 const c=await repo.saveCollection(data);assert.equal(c.version,1);assert.equal((await repo.collections()).find(x=>x.id===c.id).enabled,false);
 let results=await repo.collectionResults(c.id);assert.equal(results.total,1);assert.equal(results.items[0].id,first.id);assert.equal(results.items[0].version,undefined);
 const updated=await repo.saveCollection({...data,match:'any',enabled:true,expectedVersion:1},c.id);assert.equal(updated.version,2);
 await rejects(repo.saveCollection({...data,expectedVersion:1},c.id),409);
 results=await repo.collectionResults(c.id,{limit:1});assert.equal(results.total,2);assert.ok(results.nextCursor);assert.equal((await repo.collectionResults(c.id,{limit:1,after:results.nextCursor})).items.length,1);
 await repo.publish(draft.id,2);assert.equal((await repo.collectionResults(c.id)).total,3);
 await repo.archive(second.id,3);assert.equal((await repo.collectionResults(c.id)).total,2);
 return c.id;
}
test('local collections persist without changing city data',async()=>{
 const data=new Map([['yo-island-v1-preview','original'],[LOCAL_KEY,JSON.stringify({rows:[],revisions:[],terms:[]})]]);
 const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const id=await collectionContract(localRepository(storage,{id:randomUUID}));
 assert.equal((await localRepository(storage).collectionResults(id)).total,2);assert.equal(data.get('yo-island-v1-preview'),'original');
});


async function pageContract(repo){
 const input={title:'Page section',description:'',type:'event',categoryId:null,query:'Page live item',match:'all',enabled:true,tagIds:[]};
 const a=await repo.saveCollection(input),b=await repo.saveCollection({...input,title:'Second section'}),hidden=await repo.saveCollection({...input,title:'Hidden section',enabled:false});
 const draft=await repo.create({...sample,type:'event',title:'Page live item'});
 const data={title:'Dynamic page',intro:'Welcome',enabled:false,collectionIds:[b.id,hidden.id,a.id]};
 await rejects(repo.savePage({...data,collectionIds:[a.id,a.id]}),422);
 const p=await repo.savePage(data);assert.equal(p.version,1);
 let result=await repo.pageResults(p.id);assert.deepEqual(result.sections.map(s=>s.collection.id),[b.id,a.id]);assert.equal(result.sections[0].total,0);
 await repo.publish(draft.id,1);result=await repo.pageResults(p.id);assert.deepEqual(result.sections.map(s=>s.total),[1,1]);assert.equal(result.sections[0].items[0].version,undefined);
 await repo.savePage({...data,enabled:true,collectionIds:[a.id,b.id],expectedVersion:1},p.id);await rejects(repo.savePage({...data,expectedVersion:1},p.id),409);
 assert.deepEqual((await repo.pageResults(p.id)).sections.map(s=>s.collection.id),[a.id,b.id]);
 await repo.archive(draft.id,2);assert.equal((await repo.pageResults(p.id)).sections[0].total,0);
 return p.id;
}
test('local dynamic pages persist ordered sections without changing city store',async()=>{
 const data=new Map([['yo-island-v1-preview','original']]);const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const id=await pageContract(localRepository(storage,{id:randomUUID}));assert.equal((await localRepository(storage).pages()).find(p=>p.id===id).version,2);assert.equal(data.get('yo-island-v1-preview'),'original');
});


async function menuContract(repo){
 const a=await repo.savePage({title:'Menu first',intro:'',enabled:true,collectionIds:[]});
 const b=await repo.savePage({title:'Menu second',intro:'',enabled:true,collectionIds:[]});
 const c=await repo.savePage({title:'Menu disabled',intro:'',enabled:false,collectionIds:[]});
 const item=(p,title='',visible=true)=>({pageId:p.id,title,visible});
 const prior=await repo.menu();
 const groups=[{title:'Group one',visible:true,items:[item(b,'Custom title'),item(a,'',false),item(c)]},{title:'Hidden group',visible:false,items:[item(a)]},{title:'Group two',visible:true,items:[item(a)]}];
 const data={expectedVersion:prior.version,groups};
 const saved=await repo.saveMenu(data);assert.equal(saved.version,prior.version+1);assert.deepEqual(saved.groups,groups);await rejects(repo.saveMenu(data),409);
 const expected={groups:[{title:'Group one',items:[{pageId:b.id,title:'Custom title'}]},{title:'Group two',items:[{pageId:a.id,title:'Menu first'}]}]};
 assert.deepEqual(await repo.publicMenu(),expected);
 await repo.savePage({title:'Menu renamed',intro:'',enabled:true,collectionIds:[],expectedVersion:1},a.id);assert.equal((await repo.publicMenu()).groups[1].items[0].title,'Menu renamed');
 await repo.savePage({title:'Menu second',intro:'',enabled:false,collectionIds:[],expectedVersion:1},b.id);assert.deepEqual((await repo.publicMenu()).groups.map(g=>g.title),['Group two']);
 await rejects(repo.saveMenu({expectedVersion:saved.version,groups:[{title:'Duplicate',visible:true,items:[item(a),item(a)]}]}),422);
 assert.deepEqual(await repo.menu(),saved);
 return saved.version;
}
test('local menu preserves versions and city storage',async()=>{
 const data=new Map([['yo-island-v1-preview','original']]);const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const v=await menuContract(localRepository(storage,{id:randomUUID}));assert.equal((await localRepository(storage).menu()).version,v);assert.equal(data.get('yo-island-v1-preview'),'original');
});

test('server adapter matches local contract against actual Python development API',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'yo-repo-')),token=randomBytes(32).toString('hex');
 const child=spawn(process.env.PYTHON||'python',['backend/server.py','--db',join(dir,'test.sqlite3'),'--port','0'],{env:{...process.env,YO_DEV_TOKEN:token},stdio:['ignore','pipe','pipe']});
 const exited=once(child,'exit');let timer;
 try{
  const origin=await new Promise((resolve,reject)=>{let output='';timer=setTimeout(()=>reject(Error('Backend startup timeout')),10000);child.once('error',reject);child.once('exit',code=>reject(Error('Backend exited '+code)));child.stdout.on('data',chunk=>{output+=chunk;const match=output.match(/http:\/\/127\.0\.0\.1:\d+/);if(match)resolve(match[0])})});
  const repo=serverRepository({origin,token});await contract(repo);await taxonomyContract(repo);await labelContract(repo);await collectionContract(repo);await pageContract(repo);await menuContract(repo);
 }finally{clearTimeout(timer);if(child.exitCode===null){child.kill();await exited}await rm(dir,{recursive:true,force:true})}
});
test('reject non-loopback origins and never send admin token to public reads',async()=>{
 const token='x'.repeat(32);assert.throws(()=>serverRepository({origin:'https://example.com',token}),e=>e.status===400);
 assert.throws(()=>serverRepository({token:''}),e=>e.status===401);
 let request;const repo=serverRepository({token,fetcher:async(url,options)=>{request={url,options};return {ok:true,json:async()=>({items:[],nextCursor:null})}}});
 await repo.publicList();assert.equal(request.options.headers.Authorization,undefined);assert.equal(request.options.redirect,'error');
 await repo.list();assert.equal(request.options.headers.Authorization,'Bearer '+token);
});


test('local visitor projections hide disabled pages and collections and omit internal metadata',async()=>{
 const data=new Map();const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const repo=localRepository(storage,{id:randomUUID});
 const base={title:'Public collection',description:'',type:'opportunity',categoryId:null,query:'',match:'all',enabled:true,tagIds:[]};
 const a=await repo.saveCollection(base),b=await repo.saveCollection({...base,title:'Hidden',enabled:false});
 const p=await repo.savePage({title:'Public page',intro:'Hello',enabled:true,collectionIds:[a.id,b.id]});
 const hidden=await repo.savePage({title:'Hidden page',intro:'',enabled:false,collectionIds:[a.id]});
 const draft=await repo.create(sample),live=await repo.create({...sample,title:'Live'});await repo.publish(live.id,1);
 const result=await repo.publicPageResults(p.id);assert.deepEqual(Object.keys(result.page).sort(),['id','intro','title']);assert.equal(result.sections.length,1);assert.equal(result.sections[0].total,1);assert.equal(result.sections[0].items[0].id,live.id);assert.equal(result.sections[0].items[0].version,undefined);
 await rejects(repo.publicPageResults(hidden.id),404);await rejects(repo.publicCollectionResults(b.id),404);await rejects(repo.publicGet(draft.id),404);
 const before=data.get(LOCAL_KEY);const col=await repo.publicCollectionResults(a.id);assert.deepEqual(Object.keys(col.collection).sort(),['description','id','title']);assert.equal(col.total,1);assert.equal(data.get(LOCAL_KEY),before);
});
