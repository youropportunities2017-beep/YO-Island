import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {localRepository,LOCAL_KEY} from '../js/cms-repository.mjs';
import {exportBackup,inspectBackup,restoreBackup} from '../js/cms-backup.mjs';
const fixture=()=>{const data=new Map([['yo-island-v1-preview','unchanged']]);return {data,storage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}}};
test('backup round trip includes all local CMS data and preserves city store',async()=>{
 const {storage,data}=fixture(),repo=localRepository(storage,{id:randomUUID});
 const tag=await repo.createTerm({kind:'tag',title:'Local tag',parentId:null});
 const record=await repo.create({type:'event',title:'Local event',bodyText:'Test',locale:'hy'});
 await repo.assignTaxonomy(record.id,null,[tag.id],1);await repo.publish(record.id,2);
 const c=await repo.saveCollection({title:'Collection',description:'',type:'event',categoryId:null,query:'',match:'all',enabled:true,tagIds:[tag.id]});
 const p=await repo.savePage({title:'Page',intro:'',enabled:true,collectionIds:[c.id]});
 await repo.saveMenu({expectedVersion:1,groups:[{title:'Menu',visible:true,items:[{pageId:p.id,title:'',visible:true}]}]});
 const raw=exportBackup(storage),parsed=inspectBackup(raw);assert.deepEqual(parsed.counts,{records:1,published:1,drafts:0,archived:0,revisions:3,terms:1,collections:1,pages:1,groups:1});
 await repo.create({type:'notice',title:'New draft',bodyText:'',locale:'hy'});const before=storage.getItem(LOCAL_KEY);
 restoreBackup(storage,raw,before);assert.equal((await repo.list()).total,1);assert.equal((await repo.publicMenu()).groups[0].items[0].pageId,p.id);assert.equal(data.get('yo-island-v1-preview'),'unchanged');
});
test('invalid, incompatible, stale and failed quota restores preserve current sandbox',()=>{
 const {storage,data}=fixture();const raw=exportBackup(storage);const original=storage.getItem(LOCAL_KEY);
 for(const bad of ['{}','not JSON',JSON.stringify({...JSON.parse(raw),schema:2}),JSON.stringify({...JSON.parse(raw),data:{...JSON.parse(raw).data,unexpected:true}})]){assert.throws(()=>restoreBackup(storage,bad,original));assert.equal(storage.getItem(LOCAL_KEY),original)}
 storage.setItem(LOCAL_KEY,JSON.stringify({rows:[],revisions:[]}));assert.throws(()=>restoreBackup(storage,raw,original));
 const current=storage.getItem(LOCAL_KEY);assert.throws(()=>restoreBackup({...storage,setItem(){throw Error('quota')}},raw,current));assert.equal(storage.getItem(LOCAL_KEY),current);assert.equal(data.get('yo-island-v1-preview'),'unchanged');
});
test('legacy sandbox export is nonmutating and broken references are rejected',()=>{
 const {storage}=fixture();storage.setItem(LOCAL_KEY,JSON.stringify({rows:[],revisions:[]}));const before=storage.getItem(LOCAL_KEY);const raw=exportBackup(storage);assert.equal(storage.getItem(LOCAL_KEY),before);assert.equal(inspectBackup(raw).counts.groups,0);
 const b=JSON.parse(raw);b.data.menu.groups=[{title:'Bad',visible:true,items:[{pageId:'missing',title:'',visible:true}]}];assert.throws(()=>inspectBackup(JSON.stringify(b)));
});
