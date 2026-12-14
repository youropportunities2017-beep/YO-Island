import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/discovery.js';
const d=globalThis.YODiscovery;
test('discovery only records recognized actions and deduplicates progress',()=>{
 assert.equal(d.tasks.length,6);
 let done=d.record([],'room:0');assert.deepEqual(done,['reception']);
 done=d.record(done,'room:0');assert.deepEqual(done,['reception']);
 done=d.record(done,'panel:map');assert.deepEqual(done,['reception','map']);
 assert.deepEqual(d.record(done,'floor:99'),done);
 assert.deepEqual(d.normalize(['bad','map','map']),['map']);
 const mem=new Map(),storage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};
 d.save(storage,done);assert.deepEqual(d.read(storage),done);
 d.save(storage,[]);assert.deepEqual(d.read(storage),[]);
 assert.deepEqual(d.read({getItem(){throw Error('blocked')}}),[]);
});
