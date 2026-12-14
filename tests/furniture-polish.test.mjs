import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/floor-two.js';
import '../js/navigation-engine.js';
import {educationScene} from '../js/education-scene.mjs';
test('detailed furniture keeps the central lane and service actions accessible',()=>{
 const nav=globalThis.YONavigation;
 for(const id of [8,9,10,11,12,13,14,15,36,37,38,39,42]){
  const f=globalThis.YOUpperFloors.byRoom(id),s=educationScene(id,f);
  const furniture=s.commands.filter(c=>c.type==='box'&&!c.action);
  assert.ok(furniture.length>20);
  for(const c of furniture){
   const [x,y,z,w,h,d]=c.args;
   assert.ok([x,y,z,w,h,d].every(Number.isFinite));
   assert.ok(w>0&&h>0&&d>0);
   if(y<1.8)assert.ok(Math.abs(x)-w/2>=4.3,'Furniture intersects the central lane in room '+id);
  }
  assert.ok(s.commands.some(c=>c.action==='educationroom:'+id));
  assert.ok(s.commands.some(c=>c.action==='room-return'));
  assert.ok(nav.route(id,{x:0,z:0},nav.exitPoint(id)));
 }
});
