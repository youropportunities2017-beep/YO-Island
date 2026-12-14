import assert from 'node:assert/strict';
import {test} from 'node:test';
import {STUDIO_KEY,ROOM_TYPES,defaults,validate,loadStudio,roomSpec,prefabShell,prefabChair,prefabTerminal,buildingPlan} from '../js/world-kit.mjs';
test('existing room definitions and actions are preserved',()=>{
 const d=defaults();assert.equal(d.rooms.length,6);assert.deepEqual(validate(d),d);
 d.rooms.find(r=>r.id===4).accent='#123456';
 d.rooms.find(r=>r.id===4).terminals[0]={label:'New label',action:'center-exit'};
 const safe=validate(d),r=roomSpec(4,safe);
 assert.equal(r.accent,'#123456');assert.equal(r.terminals[0].label,'New label');assert.equal(r.terminals[0].action,'transport');
 assert.deepEqual(loadStudio({getItem:()=>JSON.stringify(d)},false),defaults());
 assert.deepEqual(loadStudio({getItem:k=>{assert.equal(k,STUDIO_KEY);return JSON.stringify(d)}},true),safe);
 assert.deepEqual(loadStudio({getItem:()=>'{broken'},true),defaults());
});
test('reject invalid configurations',()=>{
 for(const mutate of [d=>d.rooms.pop(),d=>d.rooms[0].accent='red',d=>d.rooms[0].id=2,d=>d.rooms[3].terminals[0].label='',d=>d.rooms[4].terminals.push({label:'extra'})]){
  const d=defaults();mutate(d);assert.throws(()=>validate(d))
 }
});
test('prefab geometry and terminal action',()=>{
 const meshes=[],group={children:meshes},B=(...args)=>{const m={args,userData:{}};meshes.push(m);return m};
 prefabShell(B,'#123456');assert.equal(meshes.length,10);assert.equal(meshes[1].userData.ceiling,true);
 prefabChair(B,4,5);assert.equal(meshes.length,12);
 const sign=(...args)=>B(...args);
 const terminal=prefabTerminal(B,sign,group,{...ROOM_TYPES[4].terminals[0],accent:'#123456'});
 assert.equal(terminal.userData.action,'transport');
});
test('generator produces unique planned rooms',()=>{
 const p=buildingPlan(6,8,'modern');assert.equal(p.floors.length,6);const rooms=p.floors.flatMap(f=>f.rooms);assert.equal(rooms.length,48);assert.equal(new Set(rooms.map(r=>r.id)).size,48);assert.ok(rooms.every(r=>r.status==='planned'));assert.throws(()=>buildingPlan(13,8,'modern'));assert.throws(()=>buildingPlan(6,8,'bad'));
});
