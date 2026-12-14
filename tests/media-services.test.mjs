import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/media-services.js';
const m=globalThis.YOMedia;
test('all six media workbench templates export local drafts',()=>{
 for(let id=44;id<=49;id++){
 const t=m.get(id);assert.equal(t.labels.length,3);
 const d=m.normalize(id,{fields:['a'.repeat(700),7,'goal'],segments:[5,25,300]});
 assert.deepEqual(d.fields,['a'.repeat(600),'','goal']);
 const e=m.exportDraft(id,d);assert.equal(e.room,id);assert.equal(e.status,'local-draft-not-published');
 assert.equal(e.fields.length,3);
 if(id===44||id===45){assert.deepEqual(d.segments,[5,25,180]);assert.equal(e.totalMinutes,210)}else{assert.deepEqual(d.segments,[]);assert.equal(e.totalMinutes,undefined)}
 }
 assert.equal(m.exportDraft(50,{}),null);
});
