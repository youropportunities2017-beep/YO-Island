import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/floor-two.js';
import '../js/navigation-engine.js';
import {educationScene} from '../js/education-scene.mjs';
test('lounge and exhibition rooms retain navigable aisles and valid service actions',()=>{
 for(const id of [21,22,24,48,49]){
  const f=globalThis.YOUpperFloors.byRoom(id),s=educationScene(id,f);
  const furniture=s.commands.filter(c=>c.type==='box'&&!c.action);
  assert.ok(furniture.length>=24);
  for(const c of furniture){
   const [x,y,z,w,h,d]=c.args;
   assert.ok([x,y,z,w,h,d].every(Number.isFinite));
   assert.ok(w>0&&h>0&&d>0);
   if(y<1.8)assert.ok(Math.abs(x)-w/2>=4.3,'Blocked aisle in room '+id);
  }
  assert.ok(s.commands.some(c=>c.action==='educationroom:'+id));
  assert.ok(s.commands.some(c=>c.action==='room-return'));
  assert.ok(globalThis.YONavigation.route(id,{x:0,z:0},globalThis.YONavigation.exitPoint(id)));
  if(id===49)assert.equal(new Set(s.commands.filter(c=>c.type==='sign'&&c.args[0].startsWith('ՏԱՂԱՎԱՐ ')).map(c=>c.args[0])).size,6);
 }
});
