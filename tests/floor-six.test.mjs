import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/floor-two.js';
import '../js/navigation-engine.js';
import {educationScene} from '../js/education-scene.mjs';
const catalog=globalThis.YOUpperFloors,nav=globalThis.YONavigation;
test('sixth floor completes all 45 planned spaces including reception',()=>{
 const f=catalog.byFloor(6);assert.equal(f.rooms.length,6);assert.equal(f.hall,43);
 assert.equal(catalog.floors.reduce((n,x)=>n+x.rooms.length,7),45);
 assert.equal(new Set(catalog.floors.flatMap(x=>[x.hall,...x.rooms.map(r=>r.id)])).size,43);
 const corridor=educationScene(f.hall,f);
 for(const r of f.rooms){assert.equal(catalog.byRoom(r.id),f);assert.ok(corridor.commands.some(c=>c.action==='room-enter:'+r.id));const s=educationScene(r.id,f);assert.ok(s.commands.some(c=>c.action==='room-return'));assert.ok(s.commands.some(c=>c.action==='educationroom:'+r.id));assert.ok(nav.route(r.id,{x:0,z:8},nav.exitPoint(r.id)))}
 assert.equal(catalog.byFloor(5).hall,34);assert.equal(catalog.byRoom(50),undefined);
});
