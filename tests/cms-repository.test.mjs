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
test('server adapter matches local contract against actual Python development API',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'yo-repo-')),token=randomBytes(32).toString('hex');
 const child=spawn(process.env.PYTHON||'python',['backend/server.py','--db',join(dir,'test.sqlite3'),'--port','0'],{env:{...process.env,YO_DEV_TOKEN:token},stdio:['ignore','pipe','pipe']});
 const exited=once(child,'exit');let timer;
 try{
  const origin=await new Promise((resolve,reject)=>{let output='';timer=setTimeout(()=>reject(Error('Backend startup timeout')),10000);child.once('error',reject);child.once('exit',code=>reject(Error('Backend exited '+code)));child.stdout.on('data',chunk=>{output+=chunk;const match=output.match(/http:\/\/127\.0\.0\.1:\d+/);if(match)resolve(match[0])})});
  await contract(serverRepository({origin,token}));
 }finally{clearTimeout(timer);if(child.exitCode===null){child.kill();await exited}await rm(dir,{recursive:true,force:true})}
});
test('reject non-loopback origins and never send admin token to public reads',async()=>{
 const token='x'.repeat(32);assert.throws(()=>serverRepository({origin:'https://example.com',token}),e=>e.status===400);
 assert.throws(()=>serverRepository({token:''}),e=>e.status===401);
 let request;const repo=serverRepository({token,fetcher:async(url,options)=>{request={url,options};return {ok:true,json:async()=>({items:[],nextCursor:null})}}});
 await repo.publicList();assert.equal(request.options.headers.Authorization,undefined);assert.equal(request.options.redirect,'error');
 await repo.list();assert.equal(request.options.headers.Authorization,'Bearer '+token);
});
