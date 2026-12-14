import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/floor-two.js';
import '../js/navigation-engine.js';
import {educationScene} from '../js/education-scene.mjs';
const catalog=globalThis.YOUpperFloors,nav=globalThis.YONavigation;
test('third floor has eight distinct accessible themed layouts',()=>{
 const f=catalog.byFloor(3);assert.equal(f.rooms.length,8);assert.equal(f.hall,16);
 assert.equal(new Set(f.rooms.map(r=>r.id)).size,8);
 const corridor=educationScene(f.hall,f);
 for(const r of f.rooms){assert.equal(catalog.byRoom(r.id),f);assert.ok(corridor.commands.some(c=>c.action==='room-enter:'+r.id));const s=educationScene(r.id,f);assert.ok(s.commands.some(c=>c.action==='room-return'));assert.ok(s.commands.some(c=>c.action==='educationroom:'+r.id));assert.ok(nav.route(r.id,{x:0,z:8},nav.exitPoint(r.id)))}
 assert.equal(catalog.byFloor(2).hall,7);assert.equal(catalog.byRoom(43),undefined);
});
