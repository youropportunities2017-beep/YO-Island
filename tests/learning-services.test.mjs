import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/learning-services.js';
const l=globalThis.YOLearning;
test('eight learning rooms have independent activities',()=>{
 for(let i=8;i<=15;i++){const a=l.get(i);assert.equal(a.id,i);assert.equal(a.steps.length,4);assert.deepEqual(l.progress(i,[true,false,true]),{completed:2,total:4});assert.deepEqual(l.progress(i,['true',1]),{completed:0,total:4});for(const r of l.resources(i))assert.equal(new URL(r.url).protocol,'https:')}
 assert.equal(l.get(16),null);assert.deepEqual(l.normalize(7,[]),[]);
});
