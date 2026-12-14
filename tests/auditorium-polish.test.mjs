import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/floor-two.js';
import '../js/navigation-engine.js';
import {educationScene} from '../js/education-scene.mjs';
test('auditorium and studio furnishings preserve the aisle and room actions',()=>{
 for(const id of [17,19,20,28,31,32,44,45,46]){
  const f=globalThis.YOUpperFloors.byRoom(id),s=educationScene(id,f);
  const furniture=s.commands.filter(c=>c.type==='box'&&!c.action);
  assert.ok(furniture.length>40);
  for(const c of furniture){
   const [x,y,z,w,h,d]=c.args;
   assert.ok([x,y,z,w,h,d].every(Number.isFinite));
   assert.ok(w>0&&h>0&&d>0);
   if(y<1.8&&z+d/2>-6.1&&y+h>.1)assert.ok(Math.abs(x)-w/2>=4.3,'Blocked aisle in room '+id);
  }
  assert.ok(s.commands.some(c=>c.action==='educationroom:'+id));
  assert.ok(s.commands.some(c=>c.action==='room-return'));
  assert.ok(globalThis.YONavigation.route(id,{x:0,z:0},globalThis.YONavigation.exitPoint(id)));
 }
});
