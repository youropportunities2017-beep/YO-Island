import assert from 'node:assert/strict';
import {test} from 'node:test';
import {landscapePlan} from '../js/landscape-design.mjs';
test('landscape details stay bounded and keep the main approach clear',()=>{
 const plan=landscapePlan();
 assert.deepEqual(plan,landscapePlan());
 assert.equal(plan.boxes.length,44);
 assert.equal(plan.flowers.length,32);
 for(const [x,y,z,w,h,d] of plan.boxes){
 assert.ok([x,y,z,w,h,d].every(Number.isFinite));assert.ok(w>0&&h>0&&d>0);
 assert.ok(Math.abs(x)-w/2>5);
 }
 for(const [x,y,z,r] of plan.flowers){assert.ok([x,y,z,r].every(Number.isFinite));assert.ok(r>0&&r<.3)}
});
