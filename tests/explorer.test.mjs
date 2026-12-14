import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/passport.js';
import '../js/explorer.js';
const e=globalThis.YOExplorer,p=globalThis.YOPassport;
test('souvenirs derive only from valid opted-in passport room visits',()=>{
 assert.deepEqual(e.collection(null),[]);
 let profile={name:'Visitor',id:'YO-test',rooms:[]};
 assert.deepEqual(e.collection(profile),[]);
 for(const id of [0,2,8,17,26,35,44,44,43,99])profile=p.visit(profile,id);
 assert.deepEqual(e.collection(profile).map(t=>t.id),['welcome','community','education','culture','initiatives','youthwork','media']);
 assert.deepEqual(e.collection({...profile,rooms:[43,99]}),[]);
});
