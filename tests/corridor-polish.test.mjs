import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/floor-two.js';
import {educationScene} from '../js/education-scene.mjs';
test('upper corridors have distinct colors and all doors remain actionable',()=>{
 const colors=new Set();
 for(const f of globalThis.YOUpperFloors.floors){
  const scene=educationScene(f.hall,f);colors.add(scene.accent);
  assert.ok(scene.commands.some(c=>c.action==='youthlift'));
  assert.ok(scene.commands.some(c=>c.action==='youthplan'));
  for(const d of f.doors){
   assert.ok(scene.commands.some(c=>c.action==='room-enter:'+d.id));
   assert.ok(scene.commands.some(c=>c.type==='box'&&c.args[0]===d.side*8.45&&c.args[6]===f.get(d.id).accent));
  }
  for(const c of scene.commands.filter(c=>c.type==='box'))assert.ok(c.args.slice(0,6).every(Number.isFinite));
 }
 assert.equal(colors.size,5);
});
