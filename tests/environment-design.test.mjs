import assert from 'node:assert/strict';
import {test} from 'node:test';
import {towerExterior,plazaInlays} from '../js/environment-design.mjs';
test('facade and paving are bounded and deterministic',()=>{
 const b={x:0,z:0,w:18,d:14,h:40},parts=towerExterior(b);
 assert.ok(parts.length>12&&parts.length<32);
 assert.deepEqual(parts,towerExterior(b));
 assert.deepEqual(towerExterior({w:0}),[]);
 for(const [x,y,z,w,h,d] of [...parts,...plazaInlays()]){
  assert.ok([x,y,z,w,h,d].every(Number.isFinite));assert.ok(w>0&&h>0&&d>0);
  if(y<1)assert.ok(h<=.035);
 }
 assert.equal(plazaInlays().length,20);
});
