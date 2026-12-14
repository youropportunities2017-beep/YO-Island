import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/navigation-engine.js';
import {roomBlueprint,assembleScene} from '../js/scene-builder.mjs';
import {roomSpec} from '../js/world-kit.mjs';
const nav=globalThis.YONavigation;
test('room navigation avoids central obstacles and walls',()=>{
 for(const [room,a,b] of [[2,{x:0,z:-7},{x:0,z:9.5}],[3,{x:0,z:-9},{x:0,z:9.5}],[0,{x:0,z:-11},{x:0,z:12}]]){
 assert.equal(nav.segment(room,a,b),false);
 const route=nav.route(room,a,b);assert.ok(route?.length>1);
 let previous=a;for(const p of route){assert.ok(nav.segment(room,previous,p));previous=p}assert.deepEqual(previous,b)
 }
 assert.equal(nav.route(2,{x:0,z:-1},{x:0,z:9.5}),null);
 assert.equal(nav.walkable(4,6,0),false);
 assert.equal(nav.walkable(50,0,0),false);
});
test('all six room exits are reachable from arrival points',()=>{
 for(let i=0;i<=49;i++)assert.ok(nav.route(i,{x:0,z:i?8:11},nav.exitPoint(i))?.length)
});
test('scene assembler preserves existing terminal actions and dynamic screen handles',()=>{
 for(const id of [4,5,6]){
 const spec=roomSpec(id),bp=roomBlueprint(spec),calls=[],actions=[],screens=[];
 assembleScene(bp,{box:(...a)=>calls.push(a),chair:(...a)=>calls.push(a),sign:(...a)=>a,terminal:t=>actions.push(t.action),action:a=>actions.push(a),screen:(i,v)=>screens.push([i,v])});
 assert.ok(calls.length>0);
 if(id===6){assert.equal(screens.length,6);assert.equal(new Set(screens.map(s=>s[0])).size,6);assert.equal(actions.filter(a=>a==='youthupdates').length,6)}
 else assert.deepEqual(actions,spec.terminals.map(t=>t.action));
 }
 assert.equal(roomBlueprint(roomSpec(1)),null)
});
