import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/sector-services.js';
const s=globalThis.YOSector;
test('sector worksheets and bounded grant budget',()=>{
 for(let id=35;id<=42;id++){const t=s.get(id);assert.equal(t.labels.length,3);const d=s.normalize(id,{fields:['a'.repeat(500),3,'goal'],budget:[1000,2000,-3,Infinity]});assert.deepEqual(d.fields,['a'.repeat(400),'','goal']);const e=s.exportDraft(id,d);assert.equal(e.status,'local-draft-not-submitted');assert.equal(e.room,id);assert.equal(e.fields.length,3);if(id===38){assert.equal(e.currency,'AMD');assert.equal(e.total,3000)}else assert.equal(e.total,undefined)}
 assert.equal(s.exportDraft(43,{}),null);
});
