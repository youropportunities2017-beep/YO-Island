import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createOptimizer} from '../js/auto-optimizer.mjs';
function frames(o,n,delta,start=0){let t=start;for(let i=0;i<n;i++){t+=delta;o.sample(t)}return t}
test('manual quality is stable and capped by device ratio',()=>{
 for(const [mode,ratio,particles] of [['low',.8,180],['balanced',1.1,360],['high',1.5,600]]){
 const o=createOptimizer({mode,deviceRatio:3});frames(o,1000,50);assert.equal(o.profile().name,mode);assert.equal(o.profile().ratio,ratio);assert.equal(o.profile().particles,particles)}
 assert.equal(createOptimizer({mode:'high',deviceRatio:1}).profile().ratio,1)
});
test('auto quality reduces sustained low FPS and recovers gradually',()=>{
 const o=createOptimizer({deviceRatio:2,memory:8,cores:8});assert.equal(o.profile().name,'high');
 let t=frames(o,500,50);assert.equal(o.profile().name,'low');
 t=frames(o,1500,16,t);assert.equal(o.profile().name,'high');
});
test('weak devices start low; pauses reset timing without a downgrade',()=>{
 const o=createOptimizer({deviceRatio:2,memory:4,cores:8});assert.equal(o.profile().name,'low');
 o.sample(0);o.sample(100000);assert.equal(o.profile().fps,null);o.reset();assert.equal(o.profile().fps,null);
});
