import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/visual-objects.js';
const v=globalThis.YOVisualObjects;
test('visual placement validates and rounds coordinates and chooses nearest district',()=>{
 assert.deepEqual(v.point(12.345,34.567),{x:12.3,z:34.6});
 assert.equal(v.point(180,0),null);assert.equal(v.point(0,190),null);assert.equal(v.point(NaN,0),null);
 const d=[['center','','','',0,0],['coast','','','',0,140]];
 assert.equal(v.nearest(0,100,d),'coast');assert.equal(v.nearest(3,10,d),'center');
});
