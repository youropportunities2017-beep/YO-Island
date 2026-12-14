import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/floor-two.js';
import '../js/navigation-engine.js';
import {educationScene} from '../js/education-scene.mjs';
const catalog=globalThis.YOFloorTwo,nav=globalThis.YONavigation;
test('second floor catalog, scene actions and routes',()=>{
 assert.equal(catalog.rooms.length,8);
 assert.equal(new Set(catalog.rooms.map(r=>r.id)).size,8);
 const hall=educationScene(7,catalog);
 for(const r of catalog.rooms){
  assert.equal(catalog.floor(r.id),2);
  assert.ok(hall.commands.some(c=>c.action==='room-enter:'+r.id));
  const room=educationScene(r.id,catalog);
  assert.ok(room.commands.some(c=>c.action==='room-return'));
  assert.ok(room.commands.some(c=>c.action==='educationroom:'+r.id));
  assert.ok(nav.route(r.id,{x:0,z:8},nav.exitPoint(r.id)));
 }
 assert.ok(hall.commands.some(c=>c.action==='youthlift'));
 assert.throws(()=>educationScene(16,catalog));
});
