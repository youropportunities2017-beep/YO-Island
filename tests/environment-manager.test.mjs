import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/smart-boards.js';
import '../js/environment-manager.js';
const e=globalThis.YOEnvironment;
test('environment honors seasonal override and legacy defaults',()=>{
 assert.equal(e.season('auto',12),'winter');assert.equal(e.season('auto',6),'summer');assert.equal(e.season('spring',12),'spring');
 assert.deepEqual(e.options({}),{season:'auto',decorMode:'auto'});
});
test('event theme supersedes festival, disabled and closed modes suppress decor',()=>{
 const settings={festival:true,events:[{title:'Expo',date:'2026-12-14',kind:'exhibition',district:'center'}]};
 assert.equal(e.theme(settings,'2026-12-14').preset,'exhibition');
 assert.equal(e.theme(settings,'2026-12-15').preset,'festival');
 for(const override of [{mourning:true},{cityClosed:true},{decorMode:'off'}])assert.equal(e.theme({...settings,...override},'2026-12-14'),null);
 assert.equal(e.theme(settings,'2026-12-14',['center']),null);
 assert.equal(e.theme({events:[]},'2026-12-14'),null);
});
