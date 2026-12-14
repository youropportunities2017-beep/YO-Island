import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/culture-services.js';
const c=globalThis.YOCulture;
test('six cultural rooms contain unique activities and independent visit progress',()=>{
 for(let id=19;id<=24;id++){
  const r=c.get(id);assert.equal(r.cards.length,3);assert.equal(new Set(r.cards.map(v=>v.title)).size,3);
  const empty=c.normalize(id,[]),visited=c.visit(id,empty,1);assert.deepEqual(empty,[false,false,false]);assert.deepEqual(visited,[false,true,false]);assert.deepEqual(c.progress(id,visited),{visited:1,total:3});assert.deepEqual(c.visit(id,visited,99),visited);
 }
 assert.equal(c.get(25),null);assert.deepEqual(c.normalize(25,[]),[]);
});
