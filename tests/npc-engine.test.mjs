import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../js/npc-engine.js';
const npc=globalThis.YONPC,open=()=>true;
test('all seven guide profiles provide deterministic topics and valid destinations',()=>{
 for(let i=0;i<=6;i++){const p=npc.profile(i);assert.equal(p.room,i);assert.ok(npc.choices(i,open).length>0);for(const t of npc.choices(i,open)){assert.equal(npc.answer(i,t.id,open),t);assert.ok(t.answer.length>10);assert.match(t.view,/^(youthroom:[1-6]|youthdeadlines|youthplan)$/)}}
 assert.equal(npc.profile(7),null);assert.equal(npc.answer(1,'volunteer',open),null);
});
test('closed source or target room disables service',()=>{
 assert.deepEqual(npc.choices(0,i=>i!==0),[]);
 assert.equal(npc.answer(0,'opportunities',i=>i!==2),null);
 assert.equal(npc.answer(5,'deadlines',i=>i!==2),null);
 assert.equal(npc.answer(0,'unknown',open),null);
});
