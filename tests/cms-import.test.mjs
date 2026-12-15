import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {parseImport} from '../js/cms-import.mjs';
import {localRepository,LOCAL_KEY} from '../js/cms-repository.mjs';
const fixture=()=>{const data=new Map([['yo-island-v1-preview','original']]);return {data,storage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}}};
test('CSV quoted fields, multiline text, escaped quotes and BOM',()=>{
 const rows=parseImport('\uFEFFtitle,bodyText\r\n"Title, 1","Line 1\nLine ""2"""\r\nSecond,Body','csv');
 assert.deepEqual(rows[0],{title:'Title, 1',bodyText:'Line 1\nLine "2"',type:'opportunity',locale:'hy'});
 assert.equal(rows.length,2);assert.throws(()=>parseImport('title,bodyText\n"unfinished','csv'));
 assert.throws(()=>parseImport('title,title\nA,B','csv'));
});
test('JSON import previews invalid and duplicate rows; creates drafts only',async()=>{
 const {storage,data}=fixture(),repo=localRepository(storage,{id:randomUUID});
 const rows=parseImport(JSON.stringify([{title:'New',bodyText:'Body'},{title:'New',bodyText:'Body'},{title:'',bodyText:'Bad'}]),'json');
 const p=await repo.previewImport(rows);assert.deepEqual([p.ready,p.duplicates,p.invalid],[1,1,1]);assert.equal(storage.getItem(LOCAL_KEY),null);
 assert.equal((await repo.applyImport(rows,p.baseline)).created,1);assert.equal((await repo.list()).total,1);assert.equal((await repo.publicList()).total,0);
 assert.equal((await repo.previewImport(rows)).duplicates,2);assert.equal(data.get('yo-island-v1-preview'),'original');
 await assert.rejects(repo.applyImport(rows,p.baseline),e=>e.status===409);
});
test('unsafe XML declarations and oversized JSON batches rejected',()=>{
 assert.throws(()=>parseImport('<!DOCTYPE feed><feed/>','blogger'));
 assert.throws(()=>parseImport(JSON.stringify(Array(501).fill({title:'T',bodyText:''})),'json'));
 assert.throws(()=>parseImport('{}','json'));
});
