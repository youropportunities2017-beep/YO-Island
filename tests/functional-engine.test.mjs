import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/functional-engine.js';
const {resolve,list}=globalThis.YOFunctional;
test('reusable services expose valid room actions',()=>{
 for(let i=0;i<=6;i++)for(const s of list(i))assert.deepEqual(resolve(i,s.view),{kind:'panel',view:s.view});
});
test('legacy interactive action coverage',()=>{
 assert.deepEqual(resolve(0,'room-enter:6'),{kind:'enter',room:6});
 assert.deepEqual(resolve(0,'center-exit'),{kind:'exit'});
 for(let i=1;i<=6;i++)assert.deepEqual(resolve(i,'room-return'),{kind:'return'});
 for(let i=1;i<=6;i++)assert.equal(resolve(1,'booth:'+i).kind,'panel');
 for(let i=0;i<=5;i++)assert.equal(resolve(2,'topic:'+i).kind,'panel');
 assert.equal(resolve(3,'mapdistrict:center',['center']).kind,'panel');
 assert.equal(resolve(4,'roomguide:4').kind,'panel');
 assert.equal(resolve(5,'roomguide:5').kind,'panel');
});
test('unknown and cross-room actions rejected',()=>{
 for(const [r,a] of [[0,'room-enter:7'],[1,'topic:0'],[2,'booth:2'],[3,'mapdistrict:fake'],[4,'roomguide:5'],[6,'center-exit'],[7,'map'],[0,{}],[2,'https://example.org']])assert.equal(resolve(r,a),null);
});
