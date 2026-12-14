import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/event-planner.js';
const p=globalThis.YOEventPlanner;
test('all eight event templates normalize and export local drafts',()=>{
 for(let id=26;id<=33;id++){
 const t=p.get(id);assert.equal(t.steps.length,3);
 const d=p.normalize(id,{title:'a'.repeat(150),format:'invalid',duration:999,steps:[true,1,false]});
 assert.equal(d.title.length,100);assert.equal(d.format,'Առցանց');assert.equal(d.duration,60);assert.deepEqual(d.steps,[true,false,false]);
 const e=p.exportDraft(id,d);assert.equal(e.status,'local-draft-not-submitted');assert.equal(e.room,id);assert.equal(e.checklist.length,3);assert.equal(e.checklist[0].done,true);
 }
 assert.equal(p.exportDraft(34,{}),null);
});
